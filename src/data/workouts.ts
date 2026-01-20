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
