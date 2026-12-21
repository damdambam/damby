export class ApiError extends Error {
  constructor(readonly status: number, message: string) {
    super(message);
  }
}

const BACKEND_PORTS = { main: 8080, titanic: 8081, cctv: 8082, launcher: 8083, persona: 8084 } as const;
// 배포 환경에서는 환경변수의 백엔드 주소를 사용하고, 없으면 로컬 포트로 연결합니다.
const BACKEND_URLS: Partial<Record<keyof typeof BACKEND_PORTS, string>> = {
  main: process.env.NEXT_PUBLIC_API_URL,
  titanic: process.env.NEXT_PUBLIC_TITANIC_API_URL,
  cctv: process.env.NEXT_PUBLIC_CCTV_API_URL,
  launcher: process.env.NEXT_PUBLIC_LAUNCHER_API_URL,
  persona: process.env.NEXT_PUBLIC_PERSONA_API_URL,
};

function getBaseUrl(backend: keyof typeof BACKEND_PORTS) {
  return BACKEND_URLS[backend] || `http://${window.location.hostname}:${BACKEND_PORTS[backend]}`;
}

// Google 로그인은 화면 전체가 이동해야 해서 fetch 대신 백엔드 주소로 이동합니다.
export function startGoogleLogin() {
  const loginUrl = new URL("/auth/google", getBaseUrl("main"));
  window.location.assign(loginUrl.href);
}

export async function api<T>(
  path: string,
  body?: object,
  backend: keyof typeof BACKEND_PORTS = "main",
): Promise<T> {
  const response = await fetch(`${getBaseUrl(backend)}${path}`, {
    credentials: "include",
    ...(body && {
      method: "POST",
      // 파일(FormData)은 브라우저가 Content-Type을 직접 지정해야 합니다.
      ...(body instanceof FormData
        ? { body }
        : { headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) }),
    }),
  }).catch(() => {
    throw new Error("백엔드에 연결할 수 없습니다.");
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({}));
    throw new ApiError(response.status, typeof error.detail === "string"
      ? error.detail : "요청을 처리하지 못했습니다.");
  }
  return response.json();
}