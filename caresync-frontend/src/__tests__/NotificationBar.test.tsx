import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import DoctorLayout from '../components/layout/DoctorLayout';
import { MemoryRouter } from 'react-router-dom';
import api from '../services/ApiService';
import { useAuthStore } from '../store/useAuthStore';

jest.mock('../services/ApiService', () => {
  const actual = jest.requireActual('../services/ApiService');
  return {
    __esModule: true,
    ...actual,
    default: {
      get: jest.fn().mockResolvedValue({
        data: [
          { requestId: 'REQ1', patientName: 'Alice', patientCareId: 'CS-001' },
        ],
      }),
      post: jest.fn().mockResolvedValue({ data: {} }),
    },
  };
});

describe('NotificationBar - Connection Requests', () => {
  beforeEach(() => {
    useAuthStore.setState({ user: { name: 'Dr Test', token: 't', email: '', role: 'DOCTOR' } as any, isAuthenticated: true });
  });

  it('shows pending count and handles approve', async () => {
    render(
      <MemoryRouter initialEntries={['/doctor/patients']}>
        <DoctorLayout />
      </MemoryRouter>
    );
    const bell = screen.getByLabelText('Notifications');
    fireEvent.click(bell);
    expect(await screen.findByText('Patient Connection Requests')).toBeInTheDocument();
    expect(screen.getByText('Alice')).toBeInTheDocument();
    const approve = screen.getByText('Approve');
    fireEvent.click(approve);
    await waitFor(() => {
      expect((api as any).default.post).toHaveBeenCalledWith('/access-grants/REQ1/approve');
    });
  });
});

