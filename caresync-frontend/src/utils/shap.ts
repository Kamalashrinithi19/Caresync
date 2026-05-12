export interface ShapEntry { feature: string; importance: number; patient_value?: number | string }

export const formatShapTop3 = (entries: ShapEntry[]): ShapEntry[] => {
  const sorted = [...entries].sort((a, b) => Math.abs(b.importance) - Math.abs(a.importance));
  return sorted.slice(0, 3);
};

