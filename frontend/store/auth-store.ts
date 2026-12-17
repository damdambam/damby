import { create } from "zustand";
import { api } from "@/lib/api";

type AuthStatus = "checking" | "authenticated" | "guest";

export type SessionUser = { email: string; is_admin: boolean };

type AuthState = {
  userEmail: string | null;
  isAdmin: boolean;
  status: AuthStatus;
  checkSession: () => Promise<void>;
  setUser: (user: SessionUser) => void;
  clearUser: () => void;
  logout: () => Promise<void>;
};

export const useAuthStore = create<AuthState>()((set) => ({
  userEmail: null,
  isAdmin: false,
  status: "checking",
  checkSession: async () => {
    try {
      const user = await api<SessionUser>("/me");
      set({ userEmail: user.email, isAdmin: user.is_admin, status: "authenticated" });
    } catch {
      set({ userEmail: null, isAdmin: false, status: "guest" });
    }
  },
  setUser: (user) => set({ userEmail: user.email, isAdmin: user.is_admin, status: "authenticated" }),
  clearUser: () => set({ userEmail: null, isAdmin: false, status: "guest" }),
  logout: async () => {
    try {
      await api("/logout", {});
    } finally {
      set({ userEmail: null, isAdmin: false, status: "guest" });
    }
  },
}));
