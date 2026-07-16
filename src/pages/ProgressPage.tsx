import { useMemo, useRef } from 'react';
import { Link } from 'react-router-dom';
import { ProgressBar } from '../components/ProgressBar';
import { translateCategory } from '../data/metadata-vi';
import { useExercises } from '../hooks/useExercises';
import { useLearningProgress } from '../hooks/useLearningProgress';

export function ProgressPage() {
  const { exercises, loading } = useExercises();
  const { progress, stats, exportProgress, importProgress } = useLearningProgress();
  const fileRef = useRef<HTMLInputElement>(null);

  const byCategory = useMemo(() => {
    const map = new Map<string, { total: number; learned: number }>();
    for (const exercise of exercises) {
      const current = map.get(exercise.category) || { total: 0, learned: 0 };
      current.total += 1;
      if (progress.learned.includes(exercise.id)) current.learned += 1;
      map.set(exercise.category, current);
    }
    return [...map.entries()].sort((a, b) => a[0].localeCompare(b[0]));
  }, [exercises, progress.learned]);

  const favoriteExercises = useMemo(
    () => exercises.filter((exercise) => progress.favorites.includes(exercise.id)),
    [exercises, progress.favorites],
  );

  return (
    <div className="container page">
      <div className="page-header">
        <div>
          <p className="eyebrow">Theo dõi học tập</p>
          <h1>Tiến độ học</h1>
          <p className="page-header__lead">Dữ liệu được lưu trên trình duyệt của bạn.</p>
        </div>
        <div className="page-header__actions">
          <button type="button" className="btn btn--ghost" onClick={exportProgress}>
            Xuất JSON
          </button>
          <button type="button" className="btn btn--ghost" onClick={() => fileRef.current?.click()}>
            Nhập JSON
          </button>
          <input
            ref={fileRef}
            type="file"
            accept="application/json"
            hidden
            onChange={async (event) => {
              const file = event.target.files?.[0];
              if (file) await importProgress(file);
              event.target.value = '';
            }}
          />
        </div>
      </div>

      <section className="section">
        <ProgressBar value={stats.learnedCount} max={exercises.length || 1324} label="Tổng tiến độ" />
        <p className="muted">Yêu thích: {stats.favoriteCount} bài</p>
      </section>

      <section className="section">
        <h2>Tiến độ theo nhóm cơ</h2>
        {loading ? (
          <p>Đang tải...</p>
        ) : (
          <div className="progress-stack">
            {byCategory.map(([category, data]) => (
              <ProgressBar
                key={category}
                label={translateCategory(category)}
                value={data.learned}
                max={data.total}
              />
            ))}
          </div>
        )}
      </section>

      <section className="section">
        <h2>Bài tập yêu thích</h2>
        {favoriteExercises.length === 0 ? (
          <p className="muted">Chưa có bài yêu thích.</p>
        ) : (
          <div className="favorite-list">
            {favoriteExercises.map((exercise) => (
              <Link key={exercise.id} to={`/bai-tap/${exercise.id}`} className="favorite-item">
                <strong>{exercise.name_vi || exercise.name}</strong>
                <span>{translateCategory(exercise.category)}</span>
              </Link>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
