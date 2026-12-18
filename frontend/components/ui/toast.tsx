"use client"

import { Toast as ToastPrimitive } from "@base-ui/react/toast"
import { CircleCheck, XIcon } from "lucide-react"

// 컴포넌트 밖(팝업이 닫힌 뒤 등)에서도 토스트를 띄울 수 있도록 하나의 관리자를 공유합니다.
const toastManager = ToastPrimitive.createToastManager()

function ToastList() {
  const { toasts } = ToastPrimitive.useToastManager()
  return toasts.map((toast) => (
    <ToastPrimitive.Root
      key={toast.id}
      toast={toast}
      className="glass flex w-80 items-start gap-3 rounded-2xl p-4 transition-all duration-200 [--tint:var(--color-mint)] data-ending-style:translate-y-2 data-ending-style:opacity-0 data-starting-style:translate-y-2 data-starting-style:opacity-0"
    >
      <CircleCheck aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
      <ToastPrimitive.Content className="min-w-0 flex-1">
        <ToastPrimitive.Title className="text-sm font-semibold" />
        <ToastPrimitive.Description className="mt-0.5 text-xs break-all text-muted-foreground" />
      </ToastPrimitive.Content>
      <ToastPrimitive.Close
        aria-label="알림 닫기"
        className="flex size-6 shrink-0 items-center justify-center rounded-full hover:bg-white/60"
      >
        <XIcon className="size-3.5" />
      </ToastPrimitive.Close>
    </ToastPrimitive.Root>
  ))
}

function Toaster() {
  return (
    <ToastPrimitive.Provider toastManager={toastManager}>
      <ToastPrimitive.Portal>
        <ToastPrimitive.Viewport className="fixed right-4 bottom-4 z-[60] flex flex-col gap-2 outline-none">
          <ToastList />
        </ToastPrimitive.Viewport>
      </ToastPrimitive.Portal>
    </ToastPrimitive.Provider>
  )
}

export { Toaster, toastManager }
