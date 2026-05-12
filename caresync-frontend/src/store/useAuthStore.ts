import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface User {
  id?: string;
  careId?: string;
  name: string;
  fullName?: string;
  email: string;
  role: 'PATIENT' | 'DOCTOR' | 'ADMIN';
  token: string;
  avatarSeed?: string;
}

interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  login: (user: any) => void;
  logout: () => void;
}

const normalizeUser = (payload: any): User => ({
  id: payload.id || payload.userId || payload.careId,
  careId: payload.careId,
  name: payload.name || payload.fullName || payload.email || 'CareSync User',
  fullName: payload.fullName || payload.name || payload.email || 'CareSync User',
  email: payload.email || '',
  role: payload.role,
  token: payload.token,
  avatarSeed: payload.avatarSeed,
});

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      isAuthenticated: false,
      login: (user) => set({ user: normalizeUser(user), isAuthenticated: Boolean(user?.token) }),
      logout: () => set({ user: null, isAuthenticated: false }),
    }),
    {
      name: 'caresync-auth',
      partialize: (state) => ({ user: state.user, isAuthenticated: state.isAuthenticated }),
      onRehydrateStorage: () => (state) => {
        if (state?.user) {
          state.user = normalizeUser(state.user);
          state.isAuthenticated = Boolean(state.user.token);
        }
      },
    }
  )
);
