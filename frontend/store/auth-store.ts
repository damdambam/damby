import { create } from "zustand";
import { api } from "@/lib/api";

type AuthStatus = "checking" | "authenticated" | "guest";

type AuthState = {
  userEmail: string | null;
  status: AuthStatus;
  checkSession: () => Promise<void>;
  setUser: (email: string) => void;
  clearUser: () => void;
  logout: () => Promise<void>;
};

export const useAuthStore = create<AuthState>()((set) => ({
  userEmail: null,
  status: "checking",
  checkSession: async () => {
    try {
      const user = await api<{ email: string }>("/me");
      set({ userEmail: user.email, status: "authenticated" });
    } catch {
      set({ userEmail: null, status: "guest" });
    }
  },
  setUser: (email) => set({ userEmail: email, status: "authenticated" }),
  clearUser: () => set({ userEmail: null, status: "guest" }),
  logout: async () => {
    try {
      await api("/logout", {});
    } finally {
      set({ userEmail: null, status: "guest" });
    }
  },
}));
