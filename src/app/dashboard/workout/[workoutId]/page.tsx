import { notFound } from "next/navigation"
import { getWorkoutByIdAction } from "../../actions"
import { EditWorkoutForm } from "./edit-workout-form"

type PageProps = {
  params: Promise<{ workoutId: string }>
}

export default async function EditWorkoutPage({ params }: PageProps) {
  const { workoutId } = await params
  const workoutIdNum = parseInt(workoutId, 10)

  if (isNaN(workoutIdNum)) {
    notFound()
  }

  const workout = await getWorkoutByIdAction(workoutIdNum)

  if (!workout) {
    notFound()
  }

  return (
    <main className="container mx-auto py-8 px-4 max-w-2xl">
      <EditWorkoutForm workout={workout} />
    </main>
  )
}
