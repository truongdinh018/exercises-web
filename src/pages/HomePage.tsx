import { Link } from 'react-router-dom';
import { ProgressBar } from '../components/ProgressBar';
import { QUICK_CATEGORIES } from '../data/metadata-vi';
import { useExercises } from '../hooks/useExercises';
import { useLearningProgress } from '../hooks/useLearningProgress';

export function HomePage() {
  const { exercises, loading, total } = useExercises();
  const { stats } = useLearningProgress();

  const equipmentCount = new Set(exercises.map((item) => item.equipment)).size;
  const categoryCount = new Set(exercises.map((item) => item.category)).size;

  return (
    <div className="home-page">
      <section className="hero">
        <div className="container hero__inner">
          <div className="hero__copy">
            <p className="eyebrow">Thư viện bài tập gym tiếng Việt</p>
            <h1>Học đúng kỹ thuật từng động tác, từng nhóm cơ.</h1>
            <p>
              BaiTap.vn giúp bạn duyệt, lọc và học {total.toLocaleString('vi-VN')} bài tập với GIF minh họa và hướng dẫn
              từng bước bằng tiếng Việt.
            </p>
            <div className="hero__actions">
              <Link className="btn btn--primary" to="/bai-tap">
                Bắt đầu học
              </Link>
              <Link className="btn btn--ghost" to="/tien-do">
                Xem tiến độ ({stats.learnedCount})
              </Link>
            </div>
          </div>
          <div className="hero__stats">
            <article>
              <strong>{loading ? '...' : total.toLocaleString('vi-VN')}</strong>
              <span>Bài tập</span>
            </article>
            <article>
              <strong>{loading ? '...' : categoryCount}</strong>
              <span>Nhóm cơ</span>
            </article>
            <article>
              <strong>{loading ? '...' : equipmentCount}</strong>
              <span>Loại dụng cụ</span>
            </article>
          </div>
        </div>
      </section>

      <section className="container section">
        <div className="section__header">
          <h2>Tiến độ học của bạn</h2>
          <p>Theo dõi số bài đã hoàn thành trên trình duyệt.</p>
        </div>
        <ProgressBar value={stats.learnedCount} max={total || 1324} label="Tổng tiến độ" />
      </section>

      <section className="container section">
        <div className="section__header">
          <h2>Khám phá theo nhóm cơ</h2>
          <p>Chọn nhanh nhóm cơ bạn muốn tập hôm nay.</p>
        </div>
        <div className="quick-grid">
          {QUICK_CATEGORIES.map((item) => (
            <Link key={item.key} className="quick-card" to={`/bai-tap?category=${encodeURIComponent(item.key)}`}>
              <span>{item.label}</span>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
