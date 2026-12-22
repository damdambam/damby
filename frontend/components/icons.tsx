// 수정구슬 아이콘: 24칸 격자에 2px 단위 블록으로 그린 픽셀 아이콘입니다.
const CRYSTAL_BALL =
  "M8 2h8v2H8zM6 4h2v2H6zm10 0h2v2h-2zM4 6h2v6H4zm14 0h2v6h-2zM6 12h2v2H6zm10 0h2v2h-2zM8 14h8v2H8z" + // 구슬
  "M10 6h2v2h-2zM8 8h2v2H8z" + // 반짝임
  "M8 16h2v2H8zm6 0h2v2h-2zM6 18h12v2H6zM4 20h16v2H4z"; // 받침

export function CrystalBallIcon({ className = "size-4" }: { className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="currentColor"
      shapeRendering="crispEdges"
      className={className}
      aria-hidden="true"
    >
      <path d={CRYSTAL_BALL} />
    </svg>
  );
}
