import Link from "next/link";
import { ArrowUpRight } from "@/components/pixel-icons";
import { PixelScene } from "@/src/shared/ui/pixel/PixelImage";

const CAPTION_CLASS =
  "mt-3 flex items-center justify-between gap-2 font-pixel text-[12px] underline-offset-4 group-hover:underline";

// 크기와 높이가 서로 다른 세 장의 이미지로 주요 단계를 안내하는 갤러리
export function TitanicGallery() {
  return (
    <div className="grid grid-cols-2 gap-5 md:grid-cols-[1fr_2.1fr_1fr] md:gap-6">
      <Link href="/titanic/training" className="group pixel-box p-3 order-2 md:order-none md:self-end">
        <PixelScene id="glass-iceberg" ground="sea" />
        <span className={CAPTION_CLASS}>
          데이터 탐색
          <ArrowUpRight className="size-4 shrink-0" aria-hidden="true" />
        </span>
        <span className="mt-1 block text-sm text-muted-foreground">
          탑승객 한 명 한 명의 기록을 살펴봅니다.
        </span>
      </Link>

      <Link
        href="/titanic/features"
        className="group pixel-box p-3 order-1 col-span-2 md:order-none md:col-span-1"
      >
        <PixelScene id="glass-ship" ground="sea" preload />
        <span className={CAPTION_CLASS}>
          데이터 진단 및 전처리
          <ArrowUpRight className="size-4 shrink-0" aria-hidden="true" />
        </span>
        <span className="mt-1 block text-sm text-muted-foreground">
          예측에 쓸 피처와 처리 방법을 정합니다.
        </span>
      </Link>

      {/* 같은 화면 안의 이동은 목차와 동일하게 기본 앵커를 사용합니다. */}
      <a href="#survival-prediction-title" className="group pixel-box p-3 order-3 md:order-none md:self-start">
        <PixelScene id="glass-lifebuoy" ground="sea" />
        <span className={CAPTION_CLASS}>
          생존 예측
          <ArrowUpRight className="size-4 shrink-0" aria-hidden="true" />
        </span>
        <span className="mt-1 block text-sm text-muted-foreground">
          내가 타이타닉에 탑승했다면?
        </span>
      </a>
    </div>
  );
}
