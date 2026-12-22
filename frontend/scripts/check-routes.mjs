// 기존 기능 회귀 검사: 실행 중인 프론트엔드의 모든 화면 경로가 200으로 응답하는지 확인합니다.
// 사용법: 다른 터미널에서 `npm run start` 실행 후 `npm run check:routes`
const BASE_URL = "http://127.0.0.1:5173";
const ROUTES = ["/", "/login", "/admin", "/chat", "/titanic", "/persona"];

const failed = [];
for (const route of ROUTES) {
  try {
    const response = await fetch(`${BASE_URL}${route}`);
    console.log(`${route} ${response.status}`);
    if (response.status !== 200) failed.push(route);
  } catch {
    console.error(`${route} 연결 실패 (npm run start 실행 여부 확인)`);
    failed.push(route);
  }
}

if (failed.length) process.exit(1);
console.log("ROUTES_CHECK_OK");
