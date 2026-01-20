"use client"

import { useState, useTransition } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { DatePicker } from "@/components/ui/date-picker"
import { updateWorkoutAction } from "../../actions"
import type { Workout } from "@/src/db/schema"

type EditWorkoutFormProps = {
  workout: Workout
}

export function EditWorkoutForm({ workout }: EditWorkoutFormProps) {
  const router = useRouter()
  const [isPending, startTransition] = useTransition()
  const [name, setName] = useState(workout.name ?? "")
  const [notes, setNotes] = useState(workout.notes ?? "")
  const [startedAt, setStartedAt] = useState<Date | undefined>(workout.startedAt)
  const [error, setError] = useState<string | null>(null)

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)

    if (!startedAt) {
      setError("Please select a date")
      return
    }

    startTransition(async () => {
      try {
        await updateWorkoutAction({
          workoutId: workout.id,
          name: name.trim() || null,
          notes: notes.trim() || null,
          startedAt,
        })
        router.push("/dashboard")
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to update workout")
      }
    })
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Edit Workout</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <label htmlFor="name" className="text-sm font-medium">
              Workout Name
            </label>
            <input
              id="name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g., Morning Workout, Leg Day"
              className="w-full rounded-md border bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-ring"
              maxLength={100}
            />
          </div>

          <div className="space-y-2">
            <label htmlFor="notes" className="text-sm font-medium">
              Notes
            </label>
            <textarea
              id="notes"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Any notes about this workout..."
              className="w-full rounded-md border bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-ring min-h-[100px] resize-y"
              maxLength={500}
            />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium">Date</label>
            <div>
              <DatePicker date={startedAt} onDateChange={setStartedAt} />
            </div>
          </div>

          {error && (
            <p className="text-sm text-destructive">{error}</p>
          )}

          <div className="flex gap-2 pt-4">
            <Button type="submit" disabled={isPending}>
              {isPending ? "Saving..." : "Save Changes"}
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={() => router.push("/dashboard")}
              disabled={isPending}
            >
              Cancel
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  )
}
