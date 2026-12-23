// 미승인 의존성 및 금지 라이브러리 검사 (CLAUDE.md 검증 하네스)
// 새 의존성은 사용자 승인 후에만 APPROVED 목록에 추가합니다.
import { readFileSync } from "node:fs";

const APPROVED = new Set([
  // Framework / Language
  "next",
  "react",
  "react-dom",
  "typescript",
  "@types/node",
  "@types/react",
  "@types/react-dom",
  // UI: shadcn/ui 및 공식 필수 의존성
  "shadcn",
  "@base-ui/react",
  "class-variance-authority",
  "cn",
  "tw-animate-css",
  // CSS
  "tailwindcss",
  "@tailwindcss/postcss",
  "postcss",
  // Global State / Icon
  "zustand",
  "lucide-react",
  // Linter
  "eslint",
  "eslint-config-next",
  // 픽셀 그림 변환 스크립트 (scripts/pixelate-images.mjs, scripts/draw-town.mjs)
  "sharp",
]);

const BANNED =
  /^(@mui\/|@material-ui\/|antd$|@ant-design\/|@chakra-ui\/|bootstrap$|react-bootstrap$|redux$|@reduxjs\/|react-redux$|jotai$|recoil$|mobx|styled-components$|@supabase\/)/;

const pkg = JSON.parse(readFileSync(new URL("../package.json", import.meta.url), "utf8"));
const names = Object.keys({ ...pkg.dependencies, ...pkg.devDependencies });

const banned = names.filter((name) => BANNED.test(name));
const unapproved = names.filter((name) => !APPROVED.has(name) && !BANNED.test(name));

if (banned.length) console.error(`금지 라이브러리: ${banned.join(", ")}`);
if (unapproved.length) console.error(`미승인 의존성: ${unapproved.join(", ")}`);
if (banned.length || unapproved.length) process.exit(1);

console.log("DEPENDENCY_CHECK_OK");
