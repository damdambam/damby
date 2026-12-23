"use client";

import Link from "next/link";
import { Dialog } from "@base-ui/react/dialog";
import { XIcon } from "@/components/pixel-icons";
import { StatusDot } from "@/src/shared/ui/pixel/NameTag";
import { PixelButton } from "@/src/shared/ui/pixel/PixelButton";
import { STATUS_LABELS, type OfficeEntity } from "../domain/agent";

type AgentDetailPanelProps = { entity: OfficeEntity | null; onClose: () => void };

// 오른쪽에서 열리는 상세 패널. ESC와 바깥 클릭으로 닫히고, 닫히면 누른 캐릭터로 포커스가 돌아갑니다.
export function AgentDetailPanel({ entity, onClose }: AgentDetailPanelProps) {
  return (
    <Dialog.Root open={entity !== null} onOpenChange={(open) => !open && onClose()}>
      <Dialog.Portal>
        <Dialog.Backdrop className="fixed inset-0 z-50" />
        <Dialog.Popup className="pixel-box fixed inset-y-0 right-0 z-50 flex w-[360px] max-w-full flex-col gap-4 overflow-y-auto p-6 outline-none">
          {entity && (
            <>
              <Dialog.Title className="pr-10 text-[24px] leading-8 font-bold">{entity.label}</Dialog.Title>
              {entity.status && (
                <p className="flex items-center gap-2 text-sm">
                  <StatusDot status={entity.status} />
                  {STATUS_LABELS[entity.status]}
                </p>
              )}
              <Dialog.Description className="text-base leading-relaxed">
                {entity.description ?? "아직 소개가 없습니다."}
              </Dialog.Description>
              {entity.kind === "agent" && (
                <PixelButton size="lg" nativeButton={false} render={<Link href="/chat" />}>대화 시작</PixelButton>
              )}
            </>
          )}
          <Dialog.Close aria-label="닫기" className="absolute top-5 right-5 flex size-8 items-center justify-center hover:bg-sand-100">
            <XIcon className="size-6" />
          </Dialog.Close>
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
