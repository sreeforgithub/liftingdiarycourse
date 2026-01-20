"use server"

import { db } from "@/src/db"
import { workouts, workoutExercises, exercises, sets } from "@/src/db/schema"
import { auth } from "@clerk/nextjs/server"
import { and, eq, gte, lt } from "drizzle-orm"
import { z } from "zod"
import { createWorkout, getWorkoutById, updateWorkout } from "@/src/data/workouts"

export type WorkoutWithDetails = {
  id: number
  name: string | null
  notes: string | null
  startedAt: Date
  completedAt: Date | null
  exercises: {
    id: number
    orderIndex: number
    notes: string | null
    exercise: {
      id: number
      name: string
      type: string
      primaryMuscleGroup: string
    }
    sets: {
      id: number
      orderIndex: number
      weight: number | null
      reps: number | null
      durationSeconds: number | null
      isWarmup: boolean
      rpe: number | null
      notes: string | null
      completedAt: Date | null
    }[]
  }[]
}

export async function getWorkoutsByDate(date: Date): Promise<WorkoutWithDetails[]> {
  const { userId } = await auth()

  if (!userId) {
    return []
  }

  // Get start and end of the day in UTC
  const startOfDay = new Date(date)
  startOfDay.setHours(0, 0, 0, 0)

  const endOfDay = new Date(date)
  endOfDay.setHours(23, 59, 59, 999)

  // Fetch workouts for the user on the given date
  const userWorkouts = await db
    .select()
    .from(workouts)
    .where(
      and(
        eq(workouts.userId, userId),
        gte(workouts.startedAt, startOfDay),
        lt(workouts.startedAt, endOfDay)
      )
    )

  if (userWorkouts.length === 0) {
    return []
  }

  // Fetch workout exercises with their exercises and sets
  const workoutsWithDetails: WorkoutWithDetails[] = await Promise.all(
    userWorkouts.map(async (workout) => {
      const workoutExercisesList = await db
        .select({
          id: workoutExercises.id,
          orderIndex: workoutExercises.orderIndex,
          notes: workoutExercises.notes,
          exercise: {
            id: exercises.id,
            name: exercises.name,
            type: exercises.type,
            primaryMuscleGroup: exercises.primaryMuscleGroup,
          },
        })
        .from(workoutExercises)
        .innerJoin(exercises, eq(workoutExercises.exerciseId, exercises.id))
        .where(eq(workoutExercises.workoutId, workout.id))
        .orderBy(workoutExercises.orderIndex)

      const exercisesWithSets = await Promise.all(
        workoutExercisesList.map(async (we) => {
          const exerciseSets = await db
            .select({
              id: sets.id,
              orderIndex: sets.orderIndex,
              weight: sets.weight,
              reps: sets.reps,
              durationSeconds: sets.durationSeconds,
              isWarmup: sets.isWarmup,
              rpe: sets.rpe,
              notes: sets.notes,
              completedAt: sets.completedAt,
            })
            .from(sets)
            .where(eq(sets.workoutExerciseId, we.id))
            .orderBy(sets.orderIndex)

          return {
            ...we,
            sets: exerciseSets,
          }
        })
      )

      return {
        id: workout.id,
        name: workout.name,
        notes: workout.notes,
        startedAt: workout.startedAt,
        completedAt: workout.completedAt,
        exercises: exercisesWithSets,
      }
    })
  )

  return workoutsWithDetails
}

// Zod schema for creating a workout
const CreateWorkoutSchema = z.object({
  name: z.string().min(1).max(100).nullable(),
  notes: z.string().max(500).nullable(),
  startedAt: z.coerce.date(),
})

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

export async function getWorkoutByIdAction(workoutId: number) {
  // 1. Authenticate
  const { userId } = await auth()
  if (!userId) {
    return null
  }

  // 2. Call data helper
  const workout = await getWorkoutById(workoutId, userId)

  return workout
}

// Zod schema for updating a workout
const UpdateWorkoutSchema = z.object({
  workoutId: z.number(),
  name: z.string().min(1).max(100).nullable(),
  notes: z.string().max(500).nullable(),
  startedAt: z.coerce.date(),
})

export async function updateWorkoutAction(input: z.infer<typeof UpdateWorkoutSchema>) {
  // 1. Validate input
  const validated = UpdateWorkoutSchema.parse(input)

  // 2. Authenticate
  const { userId } = await auth()
  if (!userId) {
    throw new Error("Unauthorized")
  }

  // 3. Call data helper
  const workout = await updateWorkout(validated.workoutId, userId, {
    name: validated.name,
    notes: validated.notes,
    startedAt: validated.startedAt,
  })

  if (!workout) {
    throw new Error("Workout not found")
  }

  // 4. Return typed result
  return workout
}
