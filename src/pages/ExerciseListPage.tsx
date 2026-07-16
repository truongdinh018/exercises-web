import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ExerciseFiltersPanel } from '../components/ExerciseFilters';
import { FilterDrawer } from '../components/FilterDrawer';
import { VirtualGrid } from '../components/VirtualGrid';
import {
  getCategoryOptions,
  getEquipmentOptions,
  getMuscleFilterOptions,
} from '../data/metadata-vi';
import { filterExercises, useExercises } from '../hooks/useExercises';
import { useLearningProgress } from '../hooks/useLearningProgress';
import {
  filtersToSearchParams,
  parseFiltersFromSearchParams,
} from '../utils/exerciseFilters';

function countActiveFilters(filters: ReturnType<typeof parseFiltersFromSearchParams>) {
  let count = 0;
  if (filters.search.trim()) count += 1;
  if (filters.category) count += 1;
  if (filters.equipment) count += 1;
  if (filters.muscle) count += 1;
  return count;
}

export function ExerciseListPage() {
  const { exercises, loading, error } = useExercises();
  const { isLearned } = useLearningProgress();
  const [searchParams, setSearchParams] = useSearchParams();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [showFilterFab, setShowFilterFab] = useState(false);

  const filters = useMemo(() => parseFiltersFromSearchParams(searchParams), [searchParams]);

  const updateFilters = useCallback(
    (next: Partial<typeof filters>) => {
      const merged = { ...filters, ...next };
      setSearchParams(filtersToSearchParams(merged), { replace: true });
    },
    [filters, setSearchParams],
  );

  const resetFilters = useCallback(() => {
    setSearchParams({}, { replace: true });
  }, [setSearchParams]);

  const categories = useMemo(() => getCategoryOptions(exercises), [exercises]);
  const equipment = useMemo(() => getEquipmentOptions(exercises), [exercises]);
  const muscles = useMemo(() => getMuscleFilterOptions(exercises), [exercises]);
  const filtered = useMemo(() => filterExercises(exercises, filters), [exercises, filters]);
  const activeFilterCount = useMemo(() => countActiveFilters(filters), [filters]);

  useEffect(() => {
    const onScroll = () => {
      setShowFilterFab(window.scrollY > 280);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  if (loading) return <div className="state-box">Đang tải danh sách bài tập...</div>;
  if (error) return <div className="state-box state-box--error">{error}</div>;

  return (
    <div className="container page">
      <div className="page-header">
        <div>
          <p className="eyebrow">Thư viện bài tập</p>
          <h1>Danh sách bài tập</h1>
          <p className="page-header__lead">Tìm kiếm, lọc và học từng động tác với hướng dẫn tiếng Việt.</p>
        </div>
        <Link className="btn btn--ghost" to="/tien-do">
          Xem tiến độ học
        </Link>
      </div>

      <ExerciseFiltersPanel
        filters={filters}
        categories={categories}
        equipment={equipment}
        muscles={muscles}
        resultCount={filtered.length}
        onChange={updateFilters}
        onReset={resetFilters}
      />

      {filtered.length === 0 ? (
        <div className="state-box">Không tìm thấy bài tập phù hợp.</div>
      ) : (
        <VirtualGrid exercises={filtered} isLearned={isLearned} />
      )}

      <button
        type="button"
        className={`filter-fab${showFilterFab && !drawerOpen ? ' is-visible' : ''}`}
        onClick={() => setDrawerOpen(true)}
        aria-label="Mở bộ lọc"
      >
        <span className="filter-fab__icon" aria-hidden>
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
            <path
              d="M4 6h16M7 12h10M10 18h4"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
            />
          </svg>
        </span>
        <span className="filter-fab__label">Bộ lọc</span>
        {activeFilterCount > 0 && (
          <span className="filter-fab__badge">{activeFilterCount}</span>
        )}
      </button>

      <FilterDrawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        filters={filters}
        categories={categories}
        equipment={equipment}
        muscles={muscles}
        resultCount={filtered.length}
        onChange={updateFilters}
        onReset={resetFilters}
      />
    </div>
  );
}
