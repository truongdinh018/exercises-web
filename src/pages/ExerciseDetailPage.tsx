import { Link, useParams } from 'react-router-dom';
import { StepList } from '../components/StepList';
import {
  translateCategory,
  translateEquipment,
  translateMuscle,
  translateTarget,
} from '../data/metadata-vi';
import { getMediaUrl, useExercise } from '../hooks/useExercises';
import { useLearningProgress } from '../hooks/useLearningProgress';

export function ExerciseDetailPage() {
  const { id } = useParams();
  const { exercise, loading, error } = useExercise(id);
  const { isLearned, isFavorite, toggleLearned, toggleFavorite } = useLearningProgress();

  if (loading) return <div className="state-box">Đang tải bài tập...</div>;
  if (error) return <div className="state-box state-box--error">{error}</div>;
  if (!exercise) return <div className="state-box">Không tìm thấy bài tập.</div>;

  const imageUrl = getMediaUrl(exercise.image);
  const gifUrl = getMediaUrl(exercise.gif_url);
  const steps = exercise.instruction_steps?.vi || exercise.instruction_steps?.en || [];
  const learned = isLearned(exercise.id);
  const favorite = isFavorite(exercise.id);

  return (
    <div className="container page detail-page">
      <Link className="back-link" to="/bai-tap">
        ← Quay lại danh sách
      </Link>

      <div className="detail-page__hero">
        <div className="detail-page__media">
          {gifUrl ? (
            <img src={gifUrl} alt={exercise.name_vi || exercise.name} className="detail-page__gif" />
          ) : imageUrl ? (
            <img src={imageUrl} alt={exercise.name_vi || exercise.name} className="detail-page__gif" />
          ) : (
            <div className="detail-page__placeholder">Không có media</div>
          )}
          {imageUrl && gifUrl && (
            <img src={imageUrl} alt="Thumbnail" className="detail-page__thumb" />
          )}
          <p className="detail-page__media-note">Ảnh minh họa gốc 180×180 từ dataset</p>
        </div>

        <div className="detail-page__info">
          <p className="eyebrow">{translateCategory(exercise.category)}</p>
          <h1>{exercise.name_vi || exercise.name}</h1>

          <dl className="meta-grid">
            <div>
              <dt>Nhóm cơ</dt>
              <dd>
                <Link
                  to={`/bai-tap?category=${encodeURIComponent(exercise.category)}`}
                  className="meta-link"
                >
                  {translateCategory(exercise.category)}
                </Link>
              </dd>
            </div>
            <div>
              <dt>Cơ mục tiêu</dt>
              <dd>
                <Link
                  to={`/bai-tap?muscle=${encodeURIComponent(exercise.target)}`}
                  className="meta-link"
                >
                  {translateTarget(exercise.target)}
                </Link>
              </dd>
            </div>
            <div>
              <dt>Nhóm cơ phụ trợ</dt>
              <dd>
                <Link
                  to={`/bai-tap?muscle=${encodeURIComponent(exercise.muscle_group)}`}
                  className="meta-link"
                >
                  {translateMuscle(exercise.muscle_group)}
                </Link>
              </dd>
            </div>
            <div>
              <dt>Dụng cụ</dt>
              <dd>
                <Link
                  to={`/bai-tap?equipment=${encodeURIComponent(exercise.equipment)}`}
                  className="meta-link"
                >
                  {translateEquipment(exercise.equipment)}
                </Link>
              </dd>
            </div>
          </dl>

          {exercise.secondary_muscles?.length > 0 && (
            <div className="chip-list">
              {exercise.secondary_muscles.map((muscle) => (
                <Link
                  key={muscle}
                  to={`/bai-tap?muscle=${encodeURIComponent(muscle)}`}
                  className="chip chip--link"
                >
                  {translateMuscle(muscle)}
                </Link>
              ))}
            </div>
          )}

          <div className="detail-page__actions">
            <button
              type="button"
              className={`btn ${learned ? 'btn--primary' : 'btn--ghost'}`}
              onClick={() => toggleLearned(exercise.id)}
            >
              {learned ? 'Đã học' : 'Đánh dấu đã học'}
            </button>
            <button
              type="button"
              className={`btn ${favorite ? 'btn--primary' : 'btn--ghost'}`}
              onClick={() => toggleFavorite(exercise.id)}
            >
              {favorite ? 'Đã yêu thích' : 'Yêu thích'}
            </button>
          </div>

          <p className="attribution">{exercise.attribution}</p>
        </div>
      </div>

      <StepList steps={steps} />
    </div>
  );
}
