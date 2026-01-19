import 'dotenv/config';
import { drizzle } from 'drizzle-orm/neon-http';
import { exercises, workouts, workoutExercises, sets } from './schema';

const db = drizzle(process.env.DATABASE_URL!);

const USER_ID = 'user_38PvB4eRdkojYd6vnggSBud89Uh';

async function seed() {
  console.log('🌱 Seeding database...');

  // 1. Insert Exercises
  console.log('Inserting exercises...');
  const insertedExercises = await db.insert(exercises).values([
    { name: 'Bench Press', description: 'Barbell bench press on flat bench', type: 'strength', primaryMuscleGroup: 'chest', secondaryMuscleGroup: 'triceps', isCustom: false },
    { name: 'Squat', description: 'Barbell back squat', type: 'strength', primaryMuscleGroup: 'legs', secondaryMuscleGroup: 'core', isCustom: false },
    { name: 'Deadlift', description: 'Conventional barbell deadlift', type: 'strength', primaryMuscleGroup: 'back', secondaryMuscleGroup: 'legs', isCustom: false },
    { name: 'Pull-up', description: 'Bodyweight pull-up', type: 'bodyweight', primaryMuscleGroup: 'back', secondaryMuscleGroup: 'biceps', isCustom: false },
    { name: 'Overhead Press', description: 'Standing barbell press', type: 'strength', primaryMuscleGroup: 'shoulders', secondaryMuscleGroup: 'triceps', isCustom: false },
    { name: 'Barbell Row', description: 'Bent-over barbell row', type: 'strength', primaryMuscleGroup: 'back', secondaryMuscleGroup: 'biceps', isCustom: false },
    { name: 'Romanian Deadlift', description: 'Stiff-leg deadlift variation', type: 'strength', primaryMuscleGroup: 'legs', secondaryMuscleGroup: 'back', isCustom: true, createdBy: USER_ID },
  ]).returning();
  console.log(`✅ Inserted ${insertedExercises.length} exercises`);

  // Create a map for easy lookup
  const exerciseMap = new Map(insertedExercises.map(e => [e.name, e.id]));

  // 2. Insert Workouts
  console.log('Inserting workouts...');
  const insertedWorkouts = await db.insert(workouts).values([
    { userId: USER_ID, name: 'Push Day', notes: 'Felt strong today', startedAt: new Date('2026-01-15T09:00:00'), completedAt: new Date('2026-01-15T10:15:00') },
    { userId: USER_ID, name: 'Pull Day', notes: 'Back was a bit tight', startedAt: new Date('2026-01-17T08:30:00'), completedAt: new Date('2026-01-17T09:45:00') },
    { userId: USER_ID, name: 'Leg Day', notes: null, startedAt: new Date('2026-01-18T10:00:00'), completedAt: null },
  ]).returning();
  console.log(`✅ Inserted ${insertedWorkouts.length} workouts`);

  // Create a map for easy lookup
  const workoutMap = new Map(insertedWorkouts.map(w => [w.name!, w.id]));

  // 3. Insert Workout Exercises
  console.log('Inserting workout exercises...');
  const insertedWorkoutExercises = await db.insert(workoutExercises).values([
    { workoutId: workoutMap.get('Push Day')!, exerciseId: exerciseMap.get('Bench Press')!, orderIndex: 0, notes: 'Focus on chest squeeze' },
    { workoutId: workoutMap.get('Push Day')!, exerciseId: exerciseMap.get('Overhead Press')!, orderIndex: 1, notes: null },
    { workoutId: workoutMap.get('Pull Day')!, exerciseId: exerciseMap.get('Pull-up')!, orderIndex: 0, notes: null },
    { workoutId: workoutMap.get('Pull Day')!, exerciseId: exerciseMap.get('Barbell Row')!, orderIndex: 1, notes: 'Keep back flat' },
    { workoutId: workoutMap.get('Leg Day')!, exerciseId: exerciseMap.get('Squat')!, orderIndex: 0, notes: 'Work on depth' },
    { workoutId: workoutMap.get('Leg Day')!, exerciseId: exerciseMap.get('Romanian Deadlift')!, orderIndex: 1, notes: null },
  ]).returning();
  console.log(`✅ Inserted ${insertedWorkoutExercises.length} workout exercises`);

  // Create a map for easy lookup (by workout name + exercise name)
  const weMap = new Map<string, number>();
  for (const we of insertedWorkoutExercises) {
    const workout = insertedWorkouts.find(w => w.id === we.workoutId);
    const exercise = insertedExercises.find(e => e.id === we.exerciseId);
    if (workout && exercise) {
      weMap.set(`${workout.name}-${exercise.name}`, we.id);
    }
  }

  // 4. Insert Sets
  console.log('Inserting sets...');
  const insertedSets = await db.insert(sets).values([
    // Bench Press sets
    { workoutExerciseId: weMap.get('Push Day-Bench Press')!, orderIndex: 0, weight: 60, reps: 10, isWarmup: true, rpe: 5, notes: 'Warmup set', completedAt: new Date('2026-01-15T09:05:00') },
    { workoutExerciseId: weMap.get('Push Day-Bench Press')!, orderIndex: 1, weight: 100, reps: 8, isWarmup: false, rpe: 7, completedAt: new Date('2026-01-15T09:10:00') },
    { workoutExerciseId: weMap.get('Push Day-Bench Press')!, orderIndex: 2, weight: 100, reps: 8, isWarmup: false, rpe: 8, completedAt: new Date('2026-01-15T09:15:00') },
    { workoutExerciseId: weMap.get('Push Day-Bench Press')!, orderIndex: 3, weight: 100, reps: 6, isWarmup: false, rpe: 9, notes: 'Last rep was tough', completedAt: new Date('2026-01-15T09:20:00') },
    // Overhead Press sets
    { workoutExerciseId: weMap.get('Push Day-Overhead Press')!, orderIndex: 0, weight: 40, reps: 10, isWarmup: true, rpe: 5, completedAt: new Date('2026-01-15T09:30:00') },
    { workoutExerciseId: weMap.get('Push Day-Overhead Press')!, orderIndex: 1, weight: 60, reps: 8, isWarmup: false, rpe: 7, completedAt: new Date('2026-01-15T09:35:00') },
    { workoutExerciseId: weMap.get('Push Day-Overhead Press')!, orderIndex: 2, weight: 60, reps: 8, isWarmup: false, rpe: 8, completedAt: new Date('2026-01-15T09:40:00') },
    // Pull-up sets
    { workoutExerciseId: weMap.get('Pull Day-Pull-up')!, orderIndex: 0, weight: null, reps: 8, isWarmup: true, rpe: 5, notes: 'Bodyweight warmup', completedAt: new Date('2026-01-17T08:35:00') },
    { workoutExerciseId: weMap.get('Pull Day-Pull-up')!, orderIndex: 1, weight: null, reps: 10, isWarmup: false, rpe: 7, completedAt: new Date('2026-01-17T08:40:00') },
    { workoutExerciseId: weMap.get('Pull Day-Pull-up')!, orderIndex: 2, weight: null, reps: 8, isWarmup: false, rpe: 8, completedAt: new Date('2026-01-17T08:45:00') },
    // Barbell Row sets
    { workoutExerciseId: weMap.get('Pull Day-Barbell Row')!, orderIndex: 0, weight: 60, reps: 10, isWarmup: true, rpe: 5, completedAt: new Date('2026-01-17T09:00:00') },
    { workoutExerciseId: weMap.get('Pull Day-Barbell Row')!, orderIndex: 1, weight: 80, reps: 8, isWarmup: false, rpe: 7, completedAt: new Date('2026-01-17T09:05:00') },
    { workoutExerciseId: weMap.get('Pull Day-Barbell Row')!, orderIndex: 2, weight: 80, reps: 8, isWarmup: false, rpe: 8, notes: 'Good form', completedAt: new Date('2026-01-17T09:10:00') },
    // Squat sets
    { workoutExerciseId: weMap.get('Leg Day-Squat')!, orderIndex: 0, weight: 60, reps: 10, isWarmup: true, rpe: 5, completedAt: new Date('2026-01-18T10:05:00') },
    { workoutExerciseId: weMap.get('Leg Day-Squat')!, orderIndex: 1, weight: 100, reps: 8, isWarmup: false, rpe: 7, completedAt: new Date('2026-01-18T10:12:00') },
    // Romanian Deadlift sets
    { workoutExerciseId: weMap.get('Leg Day-Romanian Deadlift')!, orderIndex: 0, weight: 60, reps: 10, isWarmup: false, rpe: 6, completedAt: new Date('2026-01-18T10:25:00') },
  ]).returning();
  console.log(`✅ Inserted ${insertedSets.length} sets`);

  console.log('\n🎉 Seeding complete!');
  console.log(`Summary:
  - ${insertedExercises.length} exercises
  - ${insertedWorkouts.length} workouts
  - ${insertedWorkoutExercises.length} workout exercises
  - ${insertedSets.length} sets`);
}

seed()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error('❌ Seeding failed:', error);
    process.exit(1);
  });
