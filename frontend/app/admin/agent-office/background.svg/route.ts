import { ZONES } from "@/src/features/agent-office/data/zones";
import { AGENT_DECOR } from "@/src/features/agent-office/lib/agent-decor";
import { createBackgroundResponse } from "@/src/features/agent-office/lib/background-response";

export const dynamic = "force-static";

// 임시 배경. public/office/background.png가 생기면 쓰이지 않습니다.
export function GET() {
  return createBackgroundResponse(ZONES, AGENT_DECOR);
}
