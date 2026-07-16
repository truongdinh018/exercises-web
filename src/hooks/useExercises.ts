import { useEffect, useMemo, useState } from 'react';
import type { Exercise, ExerciseFilters } from '../data/types';

let cachedExercises: Exercise[] | null = null;

async function loadExercises(): Promise<Exercise[]> {
  if (cachedExercises) return cachedExercises;
  const response = await fetch(`${import.meta.env.BASE_URL}generated/exercises.slim.json`);
  if (!response.ok) {
    throw new Error('Không thể tải dữ liệu bài tập');
  }
  const data = (await response.json()) as Exercise[];
  cachedExercises = data;
  return data;
}

export function useExercises() {
  const [exercises, setExercises] = useState<Exercise[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadExercises()
      .then(setExercises)
      .catch((err: Error) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  return { exercises, loading, error, total: exercises.length };
}

export function useExercise(id: string | undefined) {
  const { exercises, loading, error } = useExercises();
  const exercise = useMemo(
    () => exercises.find((item) => item.id === id) ?? null,
    [exercises, id],
  );
  return { exercise, loading, error };
}

export function filterExercises(exercises: Exercise[], filters: ExerciseFilters): Exercise[] {
  const search = filters.search.trim().toLowerCase();

  const filtered = exercises.filter((exercise) => {
    if (filters.category && exercise.category !== filters.category) return false;
    if (filters.equipment && exercise.equipment !== filters.equipment) return false;
    if (filters.muscle) {
      const muscle = filters.muscle;
      const matchesMuscle =
        exercise.target === muscle ||
        exercise.muscle_group === muscle ||
        exercise.secondary_muscles?.includes(muscle);
      if (!matchesMuscle) return false;
    }
    if (!search) return true;

    const nameVi = (exercise.name_vi || '').toLowerCase();
    const nameEn = exercise.name.toLowerCase();
    return nameVi.includes(search) || nameEn.includes(search);
  });

  return filtered.sort((a, b) => {
    const aName = (a.name_vi || a.name).toLowerCase();
    const bName = (b.name_vi || b.name).toLowerCase();
    if (filters.sort === 'name-desc') return bName.localeCompare(aName, 'vi');
    return aName.localeCompare(bName, 'vi');
  });
}

const DATASET_CDN = 'https://cdn.jsdelivr.net/gh/truongdinh018/exercises-dataset@main/';

export function getMediaUrl(relativePath: string | null): string | null {
  if (!relativePath) return null;
  const clean = relativePath.replace(/^\//, '');
  // Production (GitHub Pages): load GIFs/images from dataset CDN
  if (import.meta.env.PROD) {
    return `${DATASET_CDN}${clean}`;
  }
  return `${import.meta.env.BASE_URL}dataset/${clean}`;
}
