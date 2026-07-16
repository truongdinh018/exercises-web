import type { ExerciseFilters } from '../data/types';

export const DEFAULT_FILTERS: ExerciseFilters = {
  search: '',
  category: '',
  equipment: '',
  muscle: '',
  sort: 'name-asc',
};

export function parseFiltersFromSearchParams(params: URLSearchParams): ExerciseFilters {
  const sort = params.get('sort');
  return {
    search: params.get('q') || '',
    category: params.get('category') || '',
    equipment: params.get('equipment') || '',
    muscle: params.get('muscle') || params.get('target') || '',
    sort: sort === 'name-desc' ? 'name-desc' : 'name-asc',
  };
}

export function filtersToSearchParams(filters: ExerciseFilters): URLSearchParams {
  const params = new URLSearchParams();
  if (filters.search.trim()) params.set('q', filters.search.trim());
  if (filters.category) params.set('category', filters.category);
  if (filters.equipment) params.set('equipment', filters.equipment);
  if (filters.muscle) params.set('muscle', filters.muscle);
  if (filters.sort === 'name-desc') params.set('sort', 'name-desc');
  return params;
}

export function countActiveFilters(filters: ExerciseFilters): number {
  let count = 0;
  if (filters.search.trim()) count += 1;
  if (filters.category) count += 1;
  if (filters.equipment) count += 1;
  if (filters.muscle) count += 1;
  return count;
}
