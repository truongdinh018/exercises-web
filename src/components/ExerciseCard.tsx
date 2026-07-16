import { Link } from 'react-router-dom';
import type { Exercise } from '../data/types';
import { translateCategory, translateEquipment } from '../data/metadata-vi';
import { getMediaUrl } from '../hooks/useExercises';

interface ExerciseCardProps {
  exercise: Exercise;
  learned?: boolean;
}

export function ExerciseCard({ exercise, learned = false }: ExerciseCardProps) {
  const gifUrl = getMediaUrl(exercise.gif_url);
  const imageUrl = getMediaUrl(exercise.image);
  const mediaUrl = gifUrl || imageUrl;

  return (
    <Link to={`/bai-tap/${exercise.id}`} className="exercise-card">
      <div className="exercise-card__media">
        {mediaUrl ? (
          <img
            src={mediaUrl}
            alt={exercise.name_vi || exercise.name}
            loading="lazy"
            className={gifUrl ? 'exercise-card__gif' : undefined}
          />
        ) : (
          <div className="exercise-card__placeholder">Không có ảnh</div>
        )}
        {learned && <span className="exercise-card__badge">Đã học</span>}
      </div>
      <div className="exercise-card__body">
        <h3>{exercise.name_vi || exercise.name}</h3>
        <p className="exercise-card__meta">
          {translateCategory(exercise.category)} · {translateEquipment(exercise.equipment)}
        </p>
      </div>
    </Link>
  );
}
