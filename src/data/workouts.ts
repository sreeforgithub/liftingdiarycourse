import { db } from "@/src/db"
import { workouts } from "@/src/db/schema"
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

export async function getWorkoutById(workoutId: number, userId: string) {
  const [workout] = await db
    .select()
    .from(workouts)
    .where(and(eq(workouts.id, workoutId), eq(workouts.userId, userId)))

  return workout ?? null
}

export async function updateWorkout(
  workoutId: number,
  userId: string,
  data: {
    name: string | null
    notes: string | null
    startedAt: Date
  }
) {
  const [updated] = await db
    .update(workouts)
    .set({
      name: data.name,
      notes: data.notes,
      startedAt: data.startedAt,
      updatedAt: new Date(),
    })
    .where(and(eq(workouts.id, workoutId), eq(workouts.userId, userId)))
    .returning()

  return updated ?? null
}
