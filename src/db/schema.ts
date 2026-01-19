import { pgTable, serial, text, integer, timestamp, boolean, pgEnum, index, uniqueIndex } from 'drizzle-orm/pg-core';
import { relations } from 'drizzle-orm';

// ============================================================================
// ENUMS
// ============================================================================

export const exerciseTypeEnum = pgEnum('exercise_type', [
  'strength',
  'cardio',
  'bodyweight',
  'flexibility',
]);

export const muscleGroupEnum = pgEnum('muscle_group', [
  'chest',
  'back',
  'shoulders',
  'biceps',
  'triceps',
  'legs',
  'core',
  'full_body',
  'cardio',
]);

// ============================================================================
// TABLES
// ============================================================================

export const exercises = pgTable('exercises', {
  id: serial('id').primaryKey(),
  name: text('name').notNull(),
  description: text('description'),
  type: exerciseTypeEnum('type').notNull(),
  primaryMuscleGroup: muscleGroupEnum('primary_muscle_group').notNull(),
  secondaryMuscleGroup: muscleGroupEnum('secondary_muscle_group'),
  isCustom: boolean('is_custom').default(false).notNull(),
  createdBy: text('created_by'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
}, (table) => ({
  nameIdx: index('exercises_name_idx').on(table.name),
  typeIdx: index('exercises_type_idx').on(table.type),
  muscleGroupIdx: index('exercises_muscle_group_idx').on(table.primaryMuscleGroup),
  createdByIdx: index('exercises_created_by_idx').on(table.createdBy),
}));

export const workouts = pgTable('workouts', {
  id: serial('id').primaryKey(),
  userId: text('user_id').notNull(),
  name: text('name'),
  notes: text('notes'),
  startedAt: timestamp('started_at').notNull(),
  completedAt: timestamp('completed_at'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
}, (table) => ({
  userIdIdx: index('workouts_user_id_idx').on(table.userId),
  startedAtIdx: index('workouts_started_at_idx').on(table.startedAt),
  userDateIdx: index('workouts_user_date_idx').on(table.userId, table.startedAt),
}));

export const workoutExercises = pgTable('workout_exercises', {
  id: serial('id').primaryKey(),
  workoutId: integer('workout_id').notNull().references(() => workouts.id, { onDelete: 'cascade' }),
  exerciseId: integer('exercise_id').notNull().references(() => exercises.id, { onDelete: 'restrict' }),
  orderIndex: integer('order_index').notNull(),
  notes: text('notes'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
}, (table) => ({
  workoutIdIdx: index('workout_exercises_workout_id_idx').on(table.workoutId),
  exerciseIdIdx: index('workout_exercises_exercise_id_idx').on(table.exerciseId),
  workoutOrderUnique: uniqueIndex('workout_exercises_workout_order_unique').on(table.workoutId, table.orderIndex),
}));

export const sets = pgTable('sets', {
  id: serial('id').primaryKey(),
  workoutExerciseId: integer('workout_exercise_id').notNull().references(() => workoutExercises.id, { onDelete: 'cascade' }),
  orderIndex: integer('order_index').notNull(),
  weight: integer('weight'),
  reps: integer('reps'),
  durationSeconds: integer('duration_seconds'),
  isWarmup: boolean('is_warmup').default(false).notNull(),
  rpe: integer('rpe'),
  notes: text('notes'),
  completedAt: timestamp('completed_at'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
}, (table) => ({
  workoutExerciseIdIdx: index('sets_workout_exercise_id_idx').on(table.workoutExerciseId),
  exerciseOrderUnique: uniqueIndex('sets_exercise_order_unique').on(table.workoutExerciseId, table.orderIndex),
}));

// ============================================================================
// RELATIONS
// ============================================================================

export const exercisesRelations = relations(exercises, ({ many }) => ({
  workoutExercises: many(workoutExercises),
}));

export const workoutsRelations = relations(workouts, ({ many }) => ({
  workoutExercises: many(workoutExercises),
}));

export const workoutExercisesRelations = relations(workoutExercises, ({ one, many }) => ({
  workout: one(workouts, {
    fields: [workoutExercises.workoutId],
    references: [workouts.id],
  }),
  exercise: one(exercises, {
    fields: [workoutExercises.exerciseId],
    references: [exercises.id],
  }),
  sets: many(sets),
}));

export const setsRelations = relations(sets, ({ one }) => ({
  workoutExercise: one(workoutExercises, {
    fields: [sets.workoutExerciseId],
    references: [workoutExercises.id],
  }),
}));

// ============================================================================
// TYPE EXPORTS
// ============================================================================

export type Exercise = typeof exercises.$inferSelect;
export type NewExercise = typeof exercises.$inferInsert;

export type Workout = typeof workouts.$inferSelect;
export type NewWorkout = typeof workouts.$inferInsert;

export type WorkoutExercise = typeof workoutExercises.$inferSelect;
export type NewWorkoutExercise = typeof workoutExercises.$inferInsert;

export type Set = typeof sets.$inferSelect;
export type NewSet = typeof sets.$inferInsert;
