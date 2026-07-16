import { useEffect, useState } from 'react';
import type { ExerciseFilters } from '../data/types';
import {
  translateCategory,
  translateEquipment,
  translateMuscle,
} from '../data/metadata-vi';

interface ExerciseFiltersProps {
  filters: ExerciseFilters;
  categories: Array<{ value: string; label: string }>;
  equipment: Array<{ value: string; label: string }>;
  muscles: Array<{ value: string; label: string }>;
  onChange: (next: Partial<ExerciseFilters>) => void;
  onReset: () => void;
  resultCount: number;
  /** Compact layout for drawer (no outer card chrome). */
  embedded?: boolean;
}

function ActiveFilterChips({
  filters,
  onChange,
}: {
  filters: ExerciseFilters;
  onChange: (next: Partial<ExerciseFilters>) => void;
}) {
  const chips: Array<{ key: string; label: string; clear: Partial<ExerciseFilters> }> = [];

  if (filters.search.trim()) {
    chips.push({
      key: 'search',
      label: `Tìm: "${filters.search.trim()}"`,
      clear: { search: '' },
    });
  }
  if (filters.category) {
    chips.push({
      key: 'category',
      label: translateCategory(filters.category),
      clear: { category: '' },
    });
  }
  if (filters.equipment) {
    chips.push({
      key: 'equipment',
      label: translateEquipment(filters.equipment),
      clear: { equipment: '' },
    });
  }
  if (filters.muscle) {
    chips.push({
      key: 'muscle',
      label: translateMuscle(filters.muscle),
      clear: { muscle: '' },
    });
  }

  if (chips.length === 0) return null;

  return (
    <div className="filter-chips-wrap">
      <span className="filter-chips__label">Đang lọc</span>
      <div className="filter-chips">
        {chips.map((chip) => (
          <button
            key={chip.key}
            type="button"
            className="filter-chip"
            onClick={() => onChange(chip.clear)}
            title="Bỏ bộ lọc này"
          >
            {chip.label}
            <span aria-hidden>×</span>
          </button>
        ))}
      </div>
    </div>
  );
}

export function ExerciseFiltersPanel({
  filters,
  categories,
  equipment,
  muscles,
  onChange,
  onReset,
  resultCount,
  embedded = false,
}: ExerciseFiltersProps) {
  const [searchDraft, setSearchDraft] = useState(filters.search);

  useEffect(() => {
    setSearchDraft(filters.search);
  }, [filters.search]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      if (searchDraft !== filters.search) {
        onChange({ search: searchDraft });
      }
    }, 300);
    return () => window.clearTimeout(timer);
  }, [searchDraft, filters.search, onChange]);

  return (
    <section className={`filters-panel${embedded ? ' filters-panel--embedded' : ''}`}>
      <div className="filters-panel__grid">
        <label className="field field--search">
          <span>Tìm kiếm</span>
          <input
            type="search"
            placeholder="Tên bài tập tiếng Việt hoặc tiếng Anh..."
            value={searchDraft}
            onChange={(event) => setSearchDraft(event.target.value)}
          />
        </label>
        <label className="field">
          <span>Nhóm cơ</span>
          <select value={filters.category} onChange={(event) => onChange({ category: event.target.value })}>
            <option value="">Tất cả</option>
            {categories.map((item) => (
              <option key={item.value} value={item.value}>
                {item.label}
              </option>
            ))}
          </select>
        </label>
        <label className="field">
          <span>Dụng cụ</span>
          <select value={filters.equipment} onChange={(event) => onChange({ equipment: event.target.value })}>
            <option value="">Tất cả</option>
            {equipment.map((item) => (
              <option key={item.value} value={item.value}>
                {item.label}
              </option>
            ))}
          </select>
        </label>
        <label className="field">
          <span>Cơ / nhóm cơ</span>
          <select value={filters.muscle} onChange={(event) => onChange({ muscle: event.target.value })}>
            <option value="">Tất cả</option>
            {muscles.map((item) => (
              <option key={item.value} value={item.value}>
                {item.label}
              </option>
            ))}
          </select>
        </label>
        <label className="field field--sort">
          <span>Sắp xếp</span>
          <select
            value={filters.sort}
            onChange={(event) => onChange({ sort: event.target.value as ExerciseFilters['sort'] })}
          >
            <option value="name-asc">Tên A → Z</option>
            <option value="name-desc">Tên Z → A</option>
          </select>
        </label>
      </div>

      <ActiveFilterChips filters={filters} onChange={onChange} />

      <div className="filters-panel__footer">
        <p>{resultCount.toLocaleString('vi-VN')} bài tập</p>
        <button type="button" className="btn btn--ghost" onClick={onReset}>
          Xóa bộ lọc
        </button>
      </div>
    </section>
  );
}
