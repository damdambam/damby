export type TownMenuItem = {
  id: "consult" | "records" | "contact" | "fortune";
  label: string;
  href: string | null; // null이면 아직 화면이 없는 메뉴 ("준비 중"으로 표시)
};

// 마을 오브젝트와 모바일 버튼 목록이 함께 쓰는 메뉴입니다. 화면이 생기면 href만 채우면 됩니다.
export const TOWN_MENU: Record<TownMenuItem["id"], TownMenuItem> = {
  consult: { id: "consult", label: "Damdap 사주 상담소", href: "/persona" },
  records: { id: "records", label: "내 사주 기록", href: null },
  contact: { id: "contact", label: "문의하기", href: null },
  fortune: { id: "fortune", label: "오늘의 운세", href: null },
};
