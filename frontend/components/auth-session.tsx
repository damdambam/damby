"use client";

import { useEffect } from "react";
import { useAuthStore } from "@/store/auth-store";

// 앱 최초 로드 시 백엔드 /me로 세션을 한 번 확인합니다.
export function AuthSession() {
  const checkSession = useAuthStore((state) => state.checkSession);

  useEffect(() => {
    checkSession();
  }, [checkSession]);

  return null;
}
