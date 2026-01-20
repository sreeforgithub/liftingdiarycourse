# Data Mutations Coding Standards

This document outlines the coding standards for all data mutations in the Lifting Diary application.

## Architecture Overview

```
┌─────────────────────────────────────────────────────────────────┐
│                        Client Component                          │
│                    (calls server action)                         │
└─────────────────────────────┬───────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                  Server Action (src/app/dashboard/actions.ts)    │
│                                                                  │
│  1. Validate input with Zod                                      │
│  2. Authenticate user                                            │
│  3. Call data helper function                                    │
│  4. Return typed result                                          │
└─────────────────────────────┬───────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                  Data Helper (src/data/*.ts)                     │
│                                                                  │
│  - Wraps Drizzle ORM calls                                       │
│  - Contains database logic only                                  │
│  - No authentication logic                                       │
└─────────────────────────────┬───────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                  Drizzle ORM (src/db/index.ts)                   │
│                                                                  │
│  - Database connection                                           │
│  - Schema definitions                                            │
└─────────────────────────────────────────────────────────────────┘
```

## Rules

### 1. Data Helper Functions (`src/data/`)

All database operations MUST be performed through helper functions located in the `src/data/` directory.

**File organization:**
- `src/data/workouts.ts` - Workout-related database operations
- `src/data/exercises.ts` - Exercise-related database operations
- `src/data/sets.ts` - Set-related database operations

**Example:**

```typescript
// src/data/workouts.ts
import { db } from "@/src/db"
import { workouts, workoutExercises } from "@/src/db/schema"
import { eq, and } from "drizzle-orm"

export async function createWorkout(data: {
  userId: string
  name: string | null
  notes: string | null
  startedAt: Date
}) {
  const [workout] = await db
    .insert(workouts)
    .values(data)
    .returning()

  return workout
}

export async function deleteWorkout(workoutId: number, userId: string) {
  const [deleted] = await db
    .delete(workouts)
    .where(and(eq(workouts.id, workoutId), eq(workouts.userId, userId)))
    .returning()

  return deleted
}
```

**Requirements:**
- Functions must be pure database operations
- No authentication logic in data helpers
- Accept `userId` as a parameter (do not call `auth()` inside helpers)
- Return the result of the database operation
- Use TypeScript types for all parameters and return values

---

### 2. Server Actions (`src/app/dashboard/actions.ts`)

All data mutations exposed to the client MUST be server actions defined in `src/app/dashboard/actions.ts`.

**Requirements:**
- Must use `"use server"` directive
- Must validate all input using Zod schemas
- Must authenticate the user via Clerk's `auth()`
- Must call data helper functions (not raw db calls)
- Must return typed results

**Example:**

```typescript
// src/app/dashboard/actions.ts
"use server"

import { auth } from "@clerk/nextjs/server"
import { z } from "zod"
import { createWorkout, deleteWorkout } from "@/src/data/workouts"

// Define Zod schemas for validation
const CreateWorkoutSchema = z.object({
  name: z.string().min(1).max(100).nullable(),
  notes: z.string().max(500).nullable(),
  startedAt: z.coerce.date(),
})

const DeleteWorkoutSchema = z.object({
  workoutId: z.number().int().positive(),
})

// Server action with validation
export async function createWorkoutAction(input: z.infer<typeof CreateWorkoutSchema>) {
  // 1. Validate input
  const validated = CreateWorkoutSchema.parse(input)

  // 2. Authenticate
  const { userId } = await auth()
  if (!userId) {
    throw new Error("Unauthorized")
  }

  // 3. Call data helper
  const workout = await createWorkout({
    userId,
    name: validated.name,
    notes: validated.notes,
    startedAt: validated.startedAt,
  })

  // 4. Return typed result
  return workout
}

export async function deleteWorkoutAction(input: z.infer<typeof DeleteWorkoutSchema>) {
  const validated = DeleteWorkoutSchema.parse(input)

  const { userId } = await auth()
  if (!userId) {
    throw new Error("Unauthorized")
  }

  const deleted = await deleteWorkout(validated.workoutId, userId)

  if (!deleted) {
    throw new Error("Workout not found or not authorized")
  }

  return deleted
}
```

---

### 3. Parameter Typing Rules

**DO NOT use `FormData`:**

```typescript
// ❌ WRONG - Do not use FormData
export async function createWorkoutAction(formData: FormData) {
  const name = formData.get("name")
  // ...
}

// ✅ CORRECT - Use typed object parameters
export async function createWorkoutAction(input: {
  name: string | null
  notes: string | null
  startedAt: Date
}) {
  // ...
}
```

**Always use Zod schema inference for types:**

```typescript
// ✅ CORRECT - Infer types from Zod schema
const CreateWorkoutSchema = z.object({
  name: z.string().min(1).max(100).nullable(),
  notes: z.string().max(500).nullable(),
  startedAt: z.coerce.date(),
})

export async function createWorkoutAction(
  input: z.infer<typeof CreateWorkoutSchema>
) {
  const validated = CreateWorkoutSchema.parse(input)
  // ...
}
```

---

### 4. Zod Validation Requirements

Every server action MUST validate its input using Zod before processing.

**Validation pattern:**

```typescript
export async function someAction(input: z.infer<typeof SomeSchema>) {
  // Validate first - throws ZodError if invalid
  const validated = SomeSchema.parse(input)

  // Use validated data for the rest of the function
  // ...
}
```

**Safe parsing alternative (for custom error handling):**

```typescript
export async function someAction(input: z.infer<typeof SomeSchema>) {
  const result = SomeSchema.safeParse(input)

  if (!result.success) {
    return { error: result.error.flatten() }
  }

  const validated = result.data
  // ...
}
```

**Common Zod patterns for this app:**

```typescript
// IDs
z.number().int().positive()

// Optional strings with limits
z.string().max(500).nullable()

// Required strings
z.string().min(1).max(100)

// Dates (coerce from string/Date)
z.coerce.date()

// Enums (matching database enums)
z.enum(["strength", "cardio", "bodyweight", "flexibility"])

// Arrays of objects
z.array(z.object({
  exerciseId: z.number().int().positive(),
  sets: z.array(z.object({
    weight: z.number().nullable(),
    reps: z.number().int().positive().nullable(),
  }))
}))
```

---

### 5. Error Handling

Server actions should handle errors appropriately:

```typescript
export async function updateWorkoutAction(input: z.infer<typeof UpdateWorkoutSchema>) {
  try {
    const validated = UpdateWorkoutSchema.parse(input)

    const { userId } = await auth()
    if (!userId) {
      return { error: "Unauthorized" }
    }

    const workout = await updateWorkout(validated.workoutId, userId, {
      name: validated.name,
      notes: validated.notes,
    })

    if (!workout) {
      return { error: "Workout not found" }
    }

    return { data: workout }
  } catch (error) {
    if (error instanceof z.ZodError) {
      return { error: "Invalid input", details: error.flatten() }
    }
    throw error // Re-throw unexpected errors
  }
}
```

---

## Summary Checklist

When creating a new data mutation:

- [ ] Create/update data helper function in `src/data/*.ts`
- [ ] Data helper accepts `userId` as parameter (no auth inside)
- [ ] Create server action in `src/app/dashboard/actions.ts`
- [ ] Define Zod schema for input validation
- [ ] Server action parameter uses `z.infer<typeof Schema>` type
- [ ] Server action validates input with `.parse()` or `.safeParse()`
- [ ] Server action authenticates user via `auth()`
- [ ] Server action calls data helper (not raw db)
- [ ] No `FormData` types used anywhere
- [ ] Return value is properly typed
