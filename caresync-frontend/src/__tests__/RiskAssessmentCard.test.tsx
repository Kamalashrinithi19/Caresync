import { render, screen } from '@testing-library/react';
import PatientOverviewTab from '../pages/doctor/detail-tabs/PatientOverviewTab';

const patient = {
  name: 'John Doe',
  riskProbability: 0.82,
  riskLevel: 'CRITICAL',
  featureImportance: { age: 0.2, trestbps: 0.3, chol: 0.1, thalach: 0.15, oldpeak: 0.25 },
  latestVitals: { trestbps: 140, chol: 220, thalach: 150, glucose: 110, height: 175, weight: 80, thal: 3 },
  notes: [],
};

describe('RiskAssessmentCard', () => {
  it('renders probability and triage badge', () => {
    render(<PatientOverviewTab patient={patient} />);
    expect(screen.getByText('CRITICAL')).toBeInTheDocument();
    expect(screen.getByText('82%')).toBeInTheDocument();
  });
});

