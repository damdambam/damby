import { create } from "zustand";
import { api } from "@/lib/api";

type AuthStatus = "checking" | "authenticated" | "guest";

export type SessionUser = {
  id: string;
  email: string;
  is_admin: boolean;
  is_agent: boolean;
  must_change_password: boolean;
  nickname: string | null;
  team_role: string | null;
};

type AuthState = {
  userId: string | null;
  userEmail: string | null;
  isAdmin: boolean;
  isAgent: boolean;
  mustChangePassword: boolean;
  nickname: string | null;
  teamRole: string | null;
  status: AuthStatus;
  checkSession: () => Promise<void>;
  setUser: (user: SessionUser) => void;
  clearUser: () => void;
  logout: () => Promise<void>;
};

const GUEST = {
  userId: null,
  userEmail: null,
  isAdmin: false,
  isAgent: false,
  mustChangePassword: false,
  nickname: null,
  teamRole: null,
  status: "guest",
} as const;

function toState(user: SessionUser) {
  return {
    userId: user.id,
    userEmail: user.email,
    isAdmin: user.is_admin,
    isAgent: user.is_agent,
    mustChangePassword: user.must_change_password,
    nickname: user.nickname,
    teamRole: user.team_role,
    status: "authenticated",
  } as const;
}

export const useAuthStore = create<AuthState>()((set) => ({
  userId: null,
  userEmail: null,
  isAdmin: false,
  isAgent: false,
  mustChangePassword: false,
  nickname: null,
  teamRole: null,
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
