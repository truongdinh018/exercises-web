import { useCallback, useEffect, useMemo, useState } from 'react';
import type { LearningProgress } from '../data/types';

const STORAGE_KEY = 'baitap-learning-progress-v1';

const defaultProgress = (): LearningProgress => ({
  learned: [],
  favorites: [],
  updatedAt: new Date().toISOString(),
});

function readProgress(): LearningProgress {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaultProgress();
    return { ...defaultProgress(), ...JSON.parse(raw) };
  } catch {
    return defaultProgress();
  }
}

export function useLearningProgress() {
  const [progress, setProgress] = useState<LearningProgress>(defaultProgress);

  useEffect(() => {
    setProgress(readProgress());
  }, []);

  const persist = useCallback((next: LearningProgress) => {
    const payload = { ...next, updatedAt: new Date().toISOString() };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    setProgress(payload);
  }, []);

  const toggleLearned = useCallback(
    (id: string) => {
      const learned = progress.learned.includes(id)
        ? progress.learned.filter((item) => item !== id)
        : [...progress.learned, id];
      persist({ ...progress, learned });
    },
    [persist, progress],
  );

  const toggleFavorite = useCallback(
    (id: string) => {
      const favorites = progress.favorites.includes(id)
        ? progress.favorites.filter((item) => item !== id)
        : [...progress.favorites, id];
      persist({ ...progress, favorites });
    },
    [persist, progress],
  );

  const isLearned = useCallback((id: string) => progress.learned.includes(id), [progress.learned]);
  const isFavorite = useCallback((id: string) => progress.favorites.includes(id), [progress.favorites]);

  const exportProgress = useCallback(() => {
    const blob = new Blob([JSON.stringify(progress, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = 'baitap-tien-do.json';
    anchor.click();
    URL.revokeObjectURL(url);
  }, [progress]);

  const importProgress = useCallback(
    async (file: File) => {
      const text = await file.text();
      const parsed = JSON.parse(text) as LearningProgress;
      persist({
        learned: Array.isArray(parsed.learned) ? parsed.learned : [],
        favorites: Array.isArray(parsed.favorites) ? parsed.favorites : [],
        updatedAt: new Date().toISOString(),
      });
    },
    [persist],
  );

  const stats = useMemo(
    () => ({
      learnedCount: progress.learned.length,
      favoriteCount: progress.favorites.length,
    }),
    [progress.favorites.length, progress.learned.length],
  );

  return {
    progress,
    stats,
    toggleLearned,
    toggleFavorite,
    isLearned,
    isFavorite,
    exportProgress,
    importProgress,
  };
}
