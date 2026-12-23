// 팔레트 값은 화면 코드와 같은 파일 하나에서 가져옵니다.
import { PALETTE } from "../../src/shared/ui/pixel/palette.ts";

export { PALETTE };

export const rgb = (name) => {
  const hex = PALETTE[name];
  if (!hex) throw new Error(`팔레트에 없는 색: ${name}`);
  return [1, 3, 5].map((at) => parseInt(hex.slice(at, at + 2), 16));
};
