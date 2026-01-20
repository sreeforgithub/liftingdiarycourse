"use client"

import { useEffect, useState, useTransition } from "react"
import { DatePicker } from "@/components/ui/date-picker"
import { WorkoutCard } from "./workout-card"
import { getWorkoutsByDate, WorkoutWithDetails } from "./actions"

export function DashboardContent() {
  const [date, setDate] = useState<Date | undefined>(new Date())
  const [workouts, setWorkouts] = useState<WorkoutWithDetails[]>([])
  const [isPending, startTransition] = useTransition()

  useEffect(() => {
    if (!date) return

    startTransition(async () => {
      const data = await getWorkoutsByDate(date)
      setWorkouts(data)
    })
  }, [date])

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Dashboard</h1>
        <DatePicker date={date} onDateChange={setDate} />
      </div>

      {isPending ? (
        <div className="flex items-center justify-center py-12">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
        </div>
      ) : workouts.length > 0 ? (
        <div className="space-y-4">
          <h2 className="text-lg font-semibold text-muted-foreground">
            {workouts.length} workout{workouts.length !== 1 ? "s" : ""} logged
          </h2>
          {workouts.map((workout) => (
            <WorkoutCard key={workout.id} workout={workout} />
          ))}
        </div>
      ) : (
        <div className="text-center py-12">
          <p className="text-muted-foreground">No workouts logged for this date</p>
        </div>
      )}
    </div>
  )
}
