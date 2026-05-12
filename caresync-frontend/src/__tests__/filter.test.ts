import { filterPatients, PatientLike } from '../pages/doctor/filter';

const patients: PatientLike[] = [
  { id: '1', name: 'Alice Smith', careId: 'CS-001', age: 40, riskLevel: 'LOW', diagnosis: 'Hypertension', lastAssessedAt: '2026-04-10T10:00:00Z' },
  { id: '2', name: 'Bob Brown', careId: 'CS-002', age: 65, riskLevel: 'MODERATE', diagnosis: 'Diabetes', lastVisit: '2026-04-11T10:00:00Z' },
  { id: '3', name: 'Carol White', careId: 'P-777', age: 72, riskLevel: 'CRITICAL', diagnosis: 'CAD', lastAssessedAt: '2026-05-01T10:00:00Z' },
];

describe('filterPatients', () => {
  it('matches by name and careId', () => {
    expect(filterPatients(patients, 'alice', 'All').length).toBe(1);
    expect(filterPatients(patients, 'cs-002', 'All').length).toBe(1);
  });
  it('matches by diagnosis', () => {
    expect(filterPatients(patients, 'diabetes', 'All').length).toBe(1);
  });
  it('matches by date string (YYYY-MM-DD)', () => {
    expect(filterPatients(patients, '2026-05-01', 'All').length).toBe(1);
  });
  it('filters by risk level', () => {
    expect(filterPatients(patients, '', 'CRITICAL').length).toBe(1);
  });
  it('filters by age range', () => {
    expect(filterPatients(patients, '', 'All', 60, 80).length).toBe(2);
  });
});

