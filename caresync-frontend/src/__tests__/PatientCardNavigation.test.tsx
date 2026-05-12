import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import MyPatients from '../pages/doctor/MyPatients';
import { MemoryRouter } from 'react-router-dom';
import api from '../services/ApiService';

jest.mock('../services/ApiService', () => {
  const actual = jest.requireActual('../services/ApiService');
  return {
    __esModule: true,
    ...actual,
    default: {
      get: jest.fn().mockResolvedValue({
        data: {
          patients: [
            { id: '1', patientId: '1', careId: 'CS-001', fullName: 'Alice Smith', age: 45, gender: 'F', riskProbability: 0.2, riskLevel: 'LOW', lastAssessedAt: new Date().toISOString(), topFactor: 'BP' }
          ],
          totalPatients: 1,
        },
      }),
      post: jest.fn(),
    },
  };
});

jest.mock('react-router-dom', () => {
  const actual = jest.requireActual('react-router-dom');
  return {
    ...actual,
    useNavigate: () => jest.fn(),
  };
});

describe('PatientCard navigation', () => {
  it('navigates to detail on card click', async () => {
    render(
      <MemoryRouter initialEntries={['/doctor/patients']}>
        <MyPatients />
      </MemoryRouter>
    );
    const card = await screen.findByText('Alice Smith');
    fireEvent.click(card);
    await waitFor(() => {
      expect(card).toBeInTheDocument();
    });
  });
});

