import type { KeyboardEvent } from 'react';

export interface PatientLike {
  id: string;
  name: string;
  careId: string;
  age: number;
  riskLevel: 'CRITICAL' | 'MODERATE' | 'LOW';
  lastAssessedAt?: string;
  diagnosis?: string;
  lastVisit?: string;
}

export const filterPatients = (
  patients: PatientLike[],
  search: string,
  riskFilter: 'All' | 'CRITICAL' | 'MODERATE' | 'LOW',
  ageMin?: number | null,
  ageMax?: number | null
) => {
  const s = search.trim().toLowerCase();
  return patients.filter((p) => {
    const matchesSearch =
      !s ||
      p.name.toLowerCase().includes(s) ||
      p.careId.toLowerCase().includes(s) ||
      (p.diagnosis || '').toLowerCase().includes(s) ||
      (() => {
        const d = p.lastAssessedAt || p.lastVisit;
        if (!d) return false;
        try {
          const ds = new Date(d).toISOString().slice(0, 10);
          return ds.includes(s);
        } catch {
          return false;
        }
      })();
    const matchesRisk = riskFilter === 'All' || p.riskLevel === riskFilter;
    const matchesMin = ageMin == null || p.age >= ageMin;
    const matchesMax = ageMax == null || p.age <= ageMax;
    return matchesSearch && matchesRisk && matchesMin && matchesMax;
  });
};

