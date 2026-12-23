import Image from "next/image";
import { AppHeader } from "@/components/app-header";
import { AuthGate } from "@/components/auth-gate";
import { PixelImage } from "@/src/shared/ui/pixel/PixelImage";
import { PixelPanel } from "@/src/shared/ui/pixel/PixelPanel";
import manifest from "@/public/pixel/manifest.json";

const STATUS_LABELS: Record<string, string> = { auto: "자동 변환", "redraw-needed": "다시 그림 필요", final: "완성" };

export default function ImageCheckPage() {
  return (
    <AuthGate adminOnly>
      <AppHeader />
      <main className="mx-auto w-full max-w-7xl px-6 pt-8 pb-16 md:px-10">
        <h1 className="text-3xl sm:text-4xl">이미지 확인</h1>
        <p className="mt-2 text-sm">왼쪽은 원본, 오른쪽은 새 이미지입니다. 전체 {manifest.length}개</p>
        <ul className="mt-6 grid gap-6 lg:grid-cols-2">
          {manifest.map(({ id, subject, size, status }) => (
            <li key={id}>
              <PixelPanel>
                <h2 className="text-base">{subject}</h2>
                <p className="mt-1 text-sm text-muted-foreground">{id} · {size} · {STATUS_LABELS[status]}</p>
                <div className="mt-3 grid grid-cols-2 items-end gap-4 sm:[--s:2]">
                  <Image src={`/_original/images/${id}.png`} alt={`${subject} 원본`} width={320} height={250} className="h-auto w-full" />
                  <div className="overflow-x-auto bg-sand-100"><PixelImage id={id} /></div>
                </div>
              </PixelPanel>
            </li>
          ))}
        </ul>
      </main>
    </AuthGate>
  );
}
