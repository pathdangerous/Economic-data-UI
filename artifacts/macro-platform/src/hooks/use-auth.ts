import { create } from 'zustand';
import { User, mockUser } from '@/lib/mockData';

interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: () => Promise<void>;
  logout: () => void;
  updateKyc: (status: User['kycStatus']) => void;
}

export const useAuth = create<AuthState>((set) => ({
  user: mockUser,
  isAuthenticated: true,
  isLoading: false,
  login: async () => {
    set({ isLoading: true });
    // Simulate network delay
    await new Promise(resolve => setTimeout(resolve, 800));
    set({ user: mockUser, isAuthenticated: true, isLoading: false });
  },
  logout: () => {
    set({ user: null, isAuthenticated: false });
  },
  updateKyc: (status) => {
    set((state) => ({
      user: state.user ? { ...state.user, kycStatus: status } : null
    }));
  }
}));
