import { cn } from "@/lib/utils";

export type NameTagStatus = "online" | "busy" | "offline";

const STATUS_COLORS: Record<NameTagStatus, string> = {
  online: "bg-status-online",
  busy: "bg-status-busy",
  offline: "bg-status-offline",
};

export function StatusDot({ status }: { status: NameTagStatus }) {
  return <span aria-hidden="true" className={cn("size-1.5 shrink-0 rounded-full", STATUS_COLORS[status])} />;
}

// 캐릭터 이름표. 이 부분만 픽셀이 아닌 둥근 알약 모양입니다.
export function NameTag({ label, status, linked }: { label: string; status?: NameTagStatus; linked?: boolean }) {
  return (
    <span className="flex w-max items-center gap-1.5 rounded-full border border-[#E5E7EB] bg-white px-2.5 py-1 font-sans text-[12px] leading-4 font-semibold text-[#111827] shadow-[0_1px_2px_rgba(0,0,0,.15)]">
      {status && <StatusDot status={status} />}
      {label}
      {linked && (
        <svg aria-hidden="true" width="10" height="10" viewBox="0 0 10 10" fill="none" stroke="currentColor" strokeWidth="1.5">
          <path d="M2 8 8 2M3.5 2H8v4.5" />
        </svg>
      )}
    </span>
  );
}
