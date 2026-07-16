import { ExerciseCard } from '../components/ExerciseCard';
import type { Exercise } from '../data/types';

interface VirtualGridProps {
  exercises: Exercise[];
  isLearned: (id: string) => boolean;
}

export function VirtualGrid({ exercises, isLearned }: VirtualGridProps) {
  return (
    <div className="exercise-grid">
      {exercises.map((exercise) => (
        <ExerciseCard key={exercise.id} exercise={exercise} learned={isLearned(exercise.id)} />
      ))}
    </div>
  );
}
