export interface ExerciseInstructions {
  en: string;
  es?: string;
  it?: string;
  tr?: string;
  ru?: string;
  zh?: string;
  hi?: string;
  pl?: string;
  ko?: string;
  vi?: string;
}

export interface Exercise {
  id: string;
  name: string;
  name_vi?: string;
  category: string;
  body_part: string;
  equipment: string;
  instructions: ExerciseInstructions;
  instruction_steps: Record<string, string[]>;
  muscle_group: string;
  secondary_muscles: string[];
  target: string;
  media_id: string | null;
  image: string | null;
  gif_url: string | null;
  attribution: string;
  created_at: string;
}

export interface LearningProgress {
  learned: string[];
  favorites: string[];
  updatedAt: string;
}

export interface ExerciseFilters {
  search: string;
  category: string;
  equipment: string;
  muscle: string;
  sort: 'name-asc' | 'name-desc';
}
