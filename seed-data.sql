-- Seed data for LiftingDiaryCourse database
-- User: user_38PvB4eRdkojYd6vnggSBud89Uh

-- 1. Insert Exercises
INSERT INTO exercises (name, description, type, primary_muscle_group, secondary_muscle_group, is_custom, created_by) VALUES
('Bench Press', 'Barbell bench press on flat bench', 'strength', 'chest', 'triceps', false, NULL),
('Squat', 'Barbell back squat', 'strength', 'legs', 'core', false, NULL),
('Deadlift', 'Conventional barbell deadlift', 'strength', 'back', 'legs', false, NULL),
('Pull-up', 'Bodyweight pull-up', 'bodyweight', 'back', 'biceps', false, NULL),
('Overhead Press', 'Standing barbell press', 'strength', 'shoulders', 'triceps', false, NULL),
('Barbell Row', 'Bent-over barbell row', 'strength', 'back', 'biceps', false, NULL),
('Romanian Deadlift', 'Stiff-leg deadlift variation', 'strength', 'legs', 'back', true, 'user_38PvB4eRdkojYd6vnggSBud89Uh');

-- 2. Insert Workouts
INSERT INTO workouts (user_id, name, notes, started_at, completed_at) VALUES
('user_38PvB4eRdkojYd6vnggSBud89Uh', 'Push Day', 'Felt strong today', '2026-01-15 09:00:00', '2026-01-15 10:15:00'),
('user_38PvB4eRdkojYd6vnggSBud89Uh', 'Pull Day', 'Back was a bit tight', '2026-01-17 08:30:00', '2026-01-17 09:45:00'),
('user_38PvB4eRdkojYd6vnggSBud89Uh', 'Leg Day', NULL, '2026-01-18 10:00:00', NULL);

-- 3. Insert Workout Exercises
-- Note: This assumes exercises start at id=1 and workouts start at id=1
-- Adjust IDs if your tables already have data
INSERT INTO workout_exercises (workout_id, exercise_id, order_index, notes) VALUES
(1, 1, 0, 'Focus on chest squeeze'),  -- Push Day: Bench Press
(1, 5, 1, NULL),                       -- Push Day: Overhead Press
(2, 4, 0, NULL),                       -- Pull Day: Pull-up
(2, 6, 1, 'Keep back flat'),           -- Pull Day: Barbell Row
(3, 2, 0, 'Work on depth'),            -- Leg Day: Squat
(3, 7, 1, NULL);                       -- Leg Day: Romanian Deadlift

-- 4. Insert Sets
-- Note: This assumes workout_exercises start at id=1
-- Adjust IDs if your tables already have data
INSERT INTO sets (workout_exercise_id, order_index, weight, reps, duration_seconds, is_warmup, rpe, notes, completed_at) VALUES
-- Bench Press sets (workout_exercise_id = 1)
(1, 0, 60, 10, NULL, true, 5, 'Warmup set', '2026-01-15 09:05:00'),
(1, 1, 100, 8, NULL, false, 7, NULL, '2026-01-15 09:10:00'),
(1, 2, 100, 8, NULL, false, 8, NULL, '2026-01-15 09:15:00'),
(1, 3, 100, 6, NULL, false, 9, 'Last rep was tough', '2026-01-15 09:20:00'),
-- Overhead Press sets (workout_exercise_id = 2)
(2, 0, 40, 10, NULL, true, 5, NULL, '2026-01-15 09:30:00'),
(2, 1, 60, 8, NULL, false, 7, NULL, '2026-01-15 09:35:00'),
(2, 2, 60, 8, NULL, false, 8, NULL, '2026-01-15 09:40:00'),
-- Pull-up sets (workout_exercise_id = 3)
(3, 0, NULL, 8, NULL, true, 5, 'Bodyweight warmup', '2026-01-17 08:35:00'),
(3, 1, NULL, 10, NULL, false, 7, NULL, '2026-01-17 08:40:00'),
(3, 2, NULL, 8, NULL, false, 8, NULL, '2026-01-17 08:45:00'),
-- Barbell Row sets (workout_exercise_id = 4)
(4, 0, 60, 10, NULL, true, 5, NULL, '2026-01-17 09:00:00'),
(4, 1, 80, 8, NULL, false, 7, NULL, '2026-01-17 09:05:00'),
(4, 2, 80, 8, NULL, false, 8, 'Good form', '2026-01-17 09:10:00'),
-- Squat sets (workout_exercise_id = 5)
(5, 0, 60, 10, NULL, true, 5, NULL, '2026-01-18 10:05:00'),
(5, 1, 100, 8, NULL, false, 7, NULL, '2026-01-18 10:12:00'),
-- Romanian Deadlift sets (workout_exercise_id = 6)
(6, 0, 60, 10, NULL, false, 6, NULL, '2026-01-18 10:25:00');
