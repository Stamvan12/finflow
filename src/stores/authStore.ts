import { create } from 'zustand';
import { supabase } from '@/lib/supabase';
import { User } from '@supabase/supabase-js';

interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  initialize: () => Promise<void>;
  signup: (name: string, email: string, password: string) => Promise<{ success: boolean; message: string }>;
  login: (email: string, password: string) => Promise<{ success: boolean; message: string }>;
  logout: () => Promise<void>;
  resetPassword: (email: string) => Promise<{ success: boolean; message: string }>;
  updatePassword: (password: string) => Promise<{ success: boolean; message: string }>;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  isAuthenticated: false,
  isLoading: true,

  initialize: async () => {
    try {
      // Get initial session
      const { data: { session } } = await supabase.auth.getSession();

      set({
        user: session?.user || null,
        isAuthenticated: !!session?.user,
        isLoading: false
      });

      // Listen for changes
      supabase.auth.onAuthStateChange((_event, session) => {
        set({
          user: session?.user || null,
          isAuthenticated: !!session?.user,
          isLoading: false
        });
      });
    } catch (error) {
      console.error('Auth initialization error:', error);
      set({ isLoading: false });
    }
  },

  signup: async (name: string, email: string, password: string) => {
    try {
      const { error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            name: name,
          },
        },
      });

      if (error) {
        return { success: false, message: error.message };
      }

      return { success: true, message: 'Silakan cek email Anda untuk verifikasi akun' };
    } catch (error) {
      return { success: false, message: 'Terjadi kesalahan saat mendaftar' };
    }
  },

  login: async (email: string, password: string) => {
    try {
      const { error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) {
        return { success: false, message: error.message };
      }

      return { success: true, message: 'Login berhasil' };
    } catch (error) {
      return { success: false, message: 'Terjadi kesalahan saat login' };
    }
  },

  logout: async () => {
    await supabase.auth.signOut();
    set({ user: null, isAuthenticated: false });
  },

  resetPassword: async (email: string) => {
    try {
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/update-password`,
      });

      if (error) {
        return { success: false, message: error.message };
      }

      return { success: true, message: 'Link reset password telah dikirim ke email Anda' };
    } catch (error) {
      return { success: false, message: 'Terjadi kesalahan saat mereset password' };
    }
  },

  updatePassword: async (password: string) => {
    try {
      const { error } = await supabase.auth.updateUser({
        password: password,
      });

      if (error) {
        return { success: false, message: error.message };
      }

      return { success: true, message: 'Password berhasil diperbarui' };
    } catch (error) {
      return { success: false, message: 'Terjadi kesalahan saat memperbarui password' };
    }
  },
}));
