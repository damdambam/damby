import { create } from "zustand";
import { api } from "@/lib/api";

type AuthStatus = "checking" | "authenticated" | "guest";

export type SessionUser = { email: string; is_admin: boolean; is_agent: boolean; must_change_password: boolean };

type AuthState = {
  userEmail: string | null;
  isAdmin: boolean;
  isAgent: boolean;
  mustChangePassword: boolean;
  status: AuthStatus;
  checkSession: () => Promise<void>;
  setUser: (user: SessionUser) => void;
  clearUser: () => void;
  logout: () => Promise<void>;
};

const GUEST = { userEmail: null, isAdmin: false, isAgent: false, mustChangePassword: false, status: "guest" } as const;

function toState(user: SessionUser) {
  return {
    userEmail: user.email,
    isAdmin: user.is_admin,
    isAgent: user.is_agent,
    mustChangePassword: user.must_change_password,
    status: "authenticated",
  } as const;
}

export const useAuthStore = create<AuthState>()((set) => ({
  userEmail: null,
  isAdmin: false,
  isAgent: false,
  mustChangePassword: false,
  status: "checking",
  checkSession: async () => {
    try {
      set(toState(await api<SessionUser>("/me")));
    } catch {
      set(GUEST);
    }
  },
  setUser: (user) => set(toState(user)),
  clearUser: () => set(GUEST),
  logout: async () => {
    try {
      await api("/logout", {});
    } finally {
      set(GUEST);
    }
  },
}));
