const CATEGORY_VI: Record<string, string> = {
  back: 'Lưng',
  cardio: 'Cardio',
  chest: 'Ngực',
  'lower arms': 'Cẳng tay',
  'lower legs': 'Chân dưới',
  neck: 'Cổ',
  shoulders: 'Vai',
  'upper arms': 'Tay trên',
  'upper legs': 'Chân trên',
  waist: 'Eo / Core',
};

const EQUIPMENT_VI: Record<string, string> = {
  assisted: 'Có hỗ trợ',
  band: 'Dây kháng lực',
  barbell: 'Tạ đòn',
  'body weight': 'Tự thân',
  'bosu ball': 'Bóng Bosu',
  cable: 'Cáp',
  dumbbell: 'Tạ đơn',
  'elliptical machine': 'Máy elip',
  'ez barbell': 'Tạ đòn EZ',
  hammer: 'Búa tạ',
  kettlebell: 'Tạ ấm',
  'leverage machine': 'Máy đòn bẩy',
  'medicine ball': 'Bóng y tế',
  'olympic barbell': 'Tạ đòn Olympic',
  'resistance band': 'Dây kháng lực',
  roller: 'Con lăn foam',
  rope: 'Dây thừng',
  'skierg machine': 'Máy SkiErg',
  'sled machine': 'Máy kéo xe',
  'smith machine': 'Máy Smith',
  'stability ball': 'Bóng tập',
  'stationary bike': 'Xe đạp tĩnh',
  'stepmill machine': 'Máy leo bậc',
  tire: 'Lốp xe',
  'trap bar': 'Tạ trap bar',
  'upper body ergometer': 'Máy tập tay',
  weighted: 'Có tạ',
  'wheel roller': 'Con lăn bánh xe',
};

const TARGET_VI: Record<string, string> = {
  abductors: 'Cơ abductor',
  abs: 'Cơ bụng',
  adductors: 'Cơ adductor',
  biceps: 'Cơ nhị đầu',
  calves: 'Bắp chân',
  cardiovascular: 'Tim mạch',
  'cardiovascular system': 'Hệ tim mạch',
  delts: 'Cơ delta',
  forearms: 'Cẳng tay',
  glutes: 'Cơ mông',
  hamstrings: 'Gân kheo',
  lats: 'Cơ lat',
  levator: 'Cơ nâng vai',
  'levator scapulae': 'Cơ nâng vai bả',
  pectorals: 'Cơ ngực',
  quads: 'Đùi trước',
  'serratus anterior': 'Cơ răng cưa trước',
  spine: 'Cột sống',
  traps: 'Cơ thang',
  triceps: 'Cơ tam đầu',
  'upper back': 'Lưng trên',
};

const MUSCLE_VI: Record<string, string> = {
  ...TARGET_VI,
  abdominals: 'Cơ bụng',
  'anterior deltoid': 'Delta trước',
  'ankle stabilizers': 'Cơ ổn định mắt cá chân',
  ankles: 'Mắt cá chân',
  back: 'Lưng',
  'biceps brachii': 'Cơ nhị đầu tay',
  brachialis: 'Cơ brachialis',
  calves: 'Bắp chân',
  chest: 'Ngực',
  core: 'Core',
  deltoids: 'Cơ delta',
  'erector spinae': 'Cơ cột sống',
  feet: 'Bàn chân',
  forearms: 'Cẳng tay',
  'gastrocnemius': 'Cơ bắp chân',
  glutes: 'Cơ mông',
  'gluteus maximus': 'Cơ mông lớn',
  'grip muscles': 'Cơ nắm',
  groin: 'Bẹn',
  hands: 'Bàn tay',
  'hip flexors': 'Cơ gập hông',
  'inner thighs': 'Đùi trong',
  'latissimus dorsi': 'Cơ lat',
  'lower abs': 'Cơ bụng dưới',
  'lower back': 'Lưng dưới',
  obliques: 'Cơ xiên',
  'pectoralis major': 'Cơ ngực lớn',
  quadriceps: 'Đùi trước',
  'rear deltoids': 'Delta sau',
  rhomboids: 'Cơ thang',
  'rotator cuff': 'Khớp vai xoay',
  shins: 'Cẳng chân',
  shoulders: 'Vai',
  soleus: 'Cơ soleus',
  'teres major': 'Cơ teres major',
  trapezius: 'Cơ thang',
  'triceps brachii': 'Cơ tam đầu tay',
  wrists: 'Cổ tay',
  'wrist extensors': 'Cơ duỗi cổ tay',
  'wrist flexors': 'Cơ gập cổ tay',
};

export function translateCategory(value: string): string {
  return CATEGORY_VI[value] ?? value;
}

export function translateEquipment(value: string): string {
  return EQUIPMENT_VI[value] ?? value;
}

export function translateTarget(value: string): string {
  return TARGET_VI[value] ?? MUSCLE_VI[value] ?? value;
}

export function translateMuscle(value: string): string {
  return MUSCLE_VI[value] ?? TARGET_VI[value] ?? value;
}

export function getCategoryOptions(exercises: { category: string }[]): Array<{ value: string; label: string }> {
  const values = [...new Set(exercises.map((e) => e.category))].sort();
  return values.map((value) => ({ value, label: translateCategory(value) }));
}

export function getEquipmentOptions(exercises: { equipment: string }[]): Array<{ value: string; label: string }> {
  const values = [...new Set(exercises.map((e) => e.equipment))].sort();
  return values.map((value) => ({ value, label: translateEquipment(value) }));
}

export function getTargetOptions(exercises: { target: string }[]): Array<{ value: string; label: string }> {
  const values = [...new Set(exercises.map((e) => e.target))].sort();
  return values.map((value) => ({ value, label: translateTarget(value) }));
}

export function getMuscleFilterOptions(
  exercises: { target: string; muscle_group: string; secondary_muscles?: string[] }[],
): Array<{ value: string; label: string }> {
  const values = new Set<string>();
  for (const exercise of exercises) {
    if (exercise.target) values.add(exercise.target);
    if (exercise.muscle_group) values.add(exercise.muscle_group);
    for (const muscle of exercise.secondary_muscles || []) {
      if (muscle) values.add(muscle);
    }
  }
  return [...values]
    .sort((a, b) => translateMuscle(a).localeCompare(translateMuscle(b), 'vi'))
    .map((value) => ({ value, label: translateMuscle(value) }));
}

export const QUICK_CATEGORIES = [
  { key: 'chest', label: 'Ngực' },
  { key: 'back', label: 'Lưng' },
  { key: 'upper legs', label: 'Chân trên' },
  { key: 'shoulders', label: 'Vai' },
  { key: 'upper arms', label: 'Tay trên' },
  { key: 'waist', label: 'Core' },
  { key: 'cardio', label: 'Cardio' },
];
