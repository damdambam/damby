import type { OfficeEntity } from "../domain/agent";

// 캐릭터 추가 = 여기에 객체 하나 + public/office/agents/{id}.png 하나.
// tile을 비우면 구역의 빈 자리에 자동으로 서고, PNG가 없으면 임시 캐릭터가 보입니다.
export const AGENTS: OfficeEntity[] = [
  { id: "producer", kind: "agent", label: "프로듀서", zoneId: "producer", tile: { col: 4, row: 4 }, sprite: "/office/agents/producer.png", status: "online", description: "여러 에이전트의 작업 흐름을 이끕니다." },
  { id: "hobby-photographer", kind: "agent", label: "취미 사진작가", zoneId: "cafe", tile: { col: 4, row: 9 }, sprite: "/office/agents/hobby-photographer.png", status: "online", description: "일상 사진을 즐겨 찍습니다." },
  { id: "barista", kind: "agent", label: "바리스타", zoneId: "cafe", tile: { col: 1, row: 12 }, sprite: "/office/agents/barista.png", status: "online", description: "카페에서 커피를 내립니다." },
  { id: "docent", kind: "agent", label: "도슨트", zoneId: "gallery", tile: { col: 3, row: 20 }, sprite: "/office/agents/docent.png", status: "online", description: "전시 작품을 해설합니다." },
  { id: "info-instructor", kind: "agent", label: "정보 강사", zoneId: "gallery", tile: { col: 3, row: 16 }, sprite: "/office/agents/info-instructor.png", status: "online", description: "화이트보드로 정보를 가르칩니다." },
  { id: "judge", kind: "agent", label: "심사위원", zoneId: "meeting", tile: { col: 7, row: 10 }, sprite: "/office/agents/judge.png", status: "online", description: "결과물을 평가합니다." },
  { id: "film-photographer", kind: "agent", label: "필름 사진작가", zoneId: "meeting", tile: { col: 8, row: 13 }, sprite: "/office/agents/film-photographer.png", status: "online", description: "필름 카메라로 촬영합니다." },
  { id: "announcer", kind: "agent", label: "아나운서", zoneId: "meeting", tile: { col: 12, row: 8 }, sprite: "/office/agents/announcer.png", status: "online", description: "소식을 또렷하게 전합니다." },
  { id: "trade-board", kind: "object", label: "중고거래 게시판", zoneId: "market", tile: { col: 8, row: 1 }, sprite: "/office/agents/trade-board.png", description: "중고거래 글이 붙는 게시판입니다." },
  { id: "trade-broker", kind: "agent", label: "거래 중개자", zoneId: "market", tile: { col: 12, row: 2 }, sprite: "/office/agents/trade-broker.png", status: "online", description: "중고거래를 중개합니다." },
  { id: "mail-manager", kind: "agent", label: "메일관리자", zoneId: "mailroom", tile: { col: 16, row: 4 }, sprite: "/office/agents/mail-manager.png", status: "online", description: "메일 발송을 맡습니다. 왼쪽 메뉴의 메일 버튼으로 보낼 수 있습니다." },
  { id: "mailbox", kind: "object", label: "우체통", zoneId: "mailroom", tile: { col: 19, row: 1 }, sprite: "/office/agents/mailbox.png", description: "보낼 편지를 모으는 우체통입니다." },
  { id: "designer", kind: "agent", label: "디자이너", zoneId: "studio", tile: { col: 16, row: 10 }, sprite: "/office/agents/designer.png", status: "online", description: "화면과 그림을 디자인합니다." },
  { id: "gamer", kind: "agent", label: "게이머", zoneId: "gaming", tile: { col: 11, row: 18 }, sprite: "/office/agents/gamer.png", status: "online", description: "게임을 플레이하고 살펴봅니다." },
  { id: "headhunter", kind: "agent", label: "헤드헌터", zoneId: "lobby", tile: { col: 15, row: 15 }, sprite: "/office/agents/headhunter.png", status: "online", description: "알맞은 인재를 찾아 연결합니다." },
];
