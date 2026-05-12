export type Triage = 'CRITICAL' | 'MODERATE' | 'LOW';

export const classifyTriage = (probability: number): Triage => {
  if (probability >= 0.7) return 'CRITICAL';
  if (probability >= 0.3) return 'MODERATE';
  return 'LOW';
};

