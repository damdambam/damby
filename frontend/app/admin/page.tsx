import { AuthGate } from "@/components/auth-gate";
import { AGENTS } from "@/src/features/agent-office/data/agents";
import { findOfficeAssets } from "@/src/features/agent-office/lib/office-assets";
import { AdminContent } from "./admin-content";

// 메일로 초대한 팀원은 Persona Management 탭만, 관리자는 모든 탭을 봅니다(admin-content.tsx).
export default function AdminPage() {
  return (
    <AuthGate adminOnly allowAgent>
      <AdminContent
        agentAssets={findOfficeAssets(AGENTS, "/office/background.png", "/admin/agent-office/background.svg")}
        personaAssets={findOfficeAssets([], "/persona-office/background.png", "/admin/persona/background.svg")}
      />
    </AuthGate>
  );
}
