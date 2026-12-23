import { PERSONA_ZONES } from "@/src/features/persona-office/data/zones";
import { PERSONA_DECOR } from "@/src/features/persona-office/lib/persona-decor";
import { createBackgroundResponse } from "@/src/features/agent-office/lib/background-response";

export const dynamic = "force-static";

// 임시 배경. public/persona-office/background.png가 생기면 쓰이지 않습니다.
export function GET() {
  return createBackgroundResponse(PERSONA_ZONES, PERSONA_DECOR);
}
