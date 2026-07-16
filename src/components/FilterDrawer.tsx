import { useEffect } from 'react';
import { ExerciseFiltersPanel } from './ExerciseFilters';
import type { ExerciseFilters } from '../data/types';

interface FilterDrawerProps {
  open: boolean;
  onClose: () => void;
  filters: ExerciseFilters;
  categories: Array<{ value: string; label: string }>;
  equipment: Array<{ value: string; label: string }>;
  muscles: Array<{ value: string; label: string }>;
  resultCount: number;
  onChange: (next: Partial<ExerciseFilters>) => void;
  onReset: () => void;
}

export function FilterDrawer({
  open,
  onClose,
  filters,
  categories,
  equipment,
  muscles,
  resultCount,
  onChange,
  onReset,
}: FilterDrawerProps) {
  useEffect(() => {
    if (!open) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [open, onClose]);

  return (
    <div className={`filter-drawer ${open ? 'is-open' : ''}`} aria-hidden={!open}>
      <button
        type="button"
        className="filter-drawer__backdrop"
        aria-label="Đóng bộ lọc"
        onClick={onClose}
        tabIndex={open ? 0 : -1}
      />
      <aside
        className="filter-drawer__panel"
        role="dialog"
        aria-modal="true"
        aria-labelledby="filter-drawer-title"
      >
        <div className="filter-drawer__header">
          <div>
            <p className="eyebrow">Bộ lọc</p>
            <h2 id="filter-drawer-title">Lọc bài tập</h2>
          </div>
          <button type="button" className="btn btn--ghost filter-drawer__close" onClick={onClose}>
            Đóng
          </button>
        </div>
        <div className="filter-drawer__body">
          <ExerciseFiltersPanel
            filters={filters}
            categories={categories}
            equipment={equipment}
            muscles={muscles}
            resultCount={resultCount}
            onChange={onChange}
            onReset={onReset}
            embedded
          />
        </div>
      </aside>
    </div>
  );
}
