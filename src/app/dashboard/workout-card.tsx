import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { format } from "date-fns"
import { WorkoutWithDetails } from "./actions"

interface WorkoutCardProps {
  workout: WorkoutWithDetails
}

export function WorkoutCard({ workout }: WorkoutCardProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <span>{workout.name || "Untitled Workout"}</span>
          <span className="text-sm font-normal text-muted-foreground">
            {format(new Date(workout.startedAt), "h:mm a")}
            {workout.completedAt && ` - ${format(new Date(workout.completedAt), "h:mm a")}`}
          </span>
        </CardTitle>
        {workout.notes && (
          <p className="text-sm text-muted-foreground">{workout.notes}</p>
        )}
      </CardHeader>
      <CardContent className="space-y-4">
        {workout.exercises.map((workoutExercise) => (
          <div key={workoutExercise.id} className="space-y-2">
            <div className="flex items-center gap-2">
              <h4 className="font-medium">{workoutExercise.exercise.name}</h4>
              <span className="text-xs text-muted-foreground capitalize px-2 py-0.5 bg-muted rounded">
                {workoutExercise.exercise.primaryMuscleGroup.replace("_", " ")}
              </span>
            </div>
            {workoutExercise.notes && (
              <p className="text-xs text-muted-foreground">{workoutExercise.notes}</p>
            )}
            <div className="grid gap-1">
              {workoutExercise.sets.map((set, index) => (
                <div
                  key={set.id}
                  className={`flex items-center gap-4 text-sm py-1 px-2 rounded ${
                    set.isWarmup ? "bg-yellow-500/10" : "bg-muted/50"
                  }`}
                >
                  <span className="w-8 text-muted-foreground">
                    {set.isWarmup ? "W" : index + 1}
                  </span>
                  {set.weight !== null && set.reps !== null && (
                    <span className="font-mono">
                      {set.weight} lbs × {set.reps} reps
                    </span>
                  )}
                  {set.durationSeconds !== null && (
                    <span className="font-mono">{set.durationSeconds}s</span>
                  )}
                  {set.rpe !== null && (
                    <span className="text-muted-foreground text-xs">
                      RPE {set.rpe}
                    </span>
                  )}
                  {set.notes && (
                    <span className="text-xs text-muted-foreground ml-auto">
                      {set.notes}
                    </span>
                  )}
                </div>
              ))}
            </div>
          </div>
        ))}
        {workout.exercises.length === 0 && (
          <p className="text-sm text-muted-foreground">No exercises logged</p>
        )}
      </CardContent>
    </Card>
  )
}
