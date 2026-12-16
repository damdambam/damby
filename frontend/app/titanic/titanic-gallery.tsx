import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

const CAPTION_CLASS =
  "mt-3 flex items-center justify-between gap-2 text-lg font-medium underline-offset-4 group-hover:underline";
const IMAGE_CLASS =
  "w-full rounded-2xl object-cover shadow-[0_18px_30px_-18px_rgb(45_45_70/0.5)] transition-transform duration-300 group-hover:scale-[1.01] motion-reduce:transition-none";

// 크기와 높이가 서로 다른 세 장의 이미지로 주요 단계를 안내하는 갤러리
export function TitanicGallery() {
  return (
    <div className="grid grid-cols-2 gap-5 md:grid-cols-[1fr_2.1fr_1fr] md:gap-6">
      <Link href="/titanic/training" className="group order-2 md:order-none md:self-end">
        <Image
          src="/images/glass-iceberg.jpg"
          alt=""
          width={1000}
          height={1000}
          sizes="(min-width: 768px) 22vw, 45vw"
          className={`aspect-square ${IMAGE_CLASS}`}
        />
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
        className="group order-1 col-span-2 md:order-none md:col-span-1"
      >
        <Image
          src="/images/glass-ship.jpg"
          alt=""
          width={1400}
          height={1400}
          preload
          sizes="(min-width: 768px) 46vw, 90vw"
          className={`aspect-[5/4] object-[50%_75%] ${IMAGE_CLASS}`}
        />
        <span className={CAPTION_CLASS}>
          데이터 진단 및 전처리
          <ArrowUpRight className="size-4 shrink-0" aria-hidden="true" />
        </span>
        <span className="mt-1 block text-sm text-muted-foreground">
          예측에 쓸 피처와 처리 방법을 정합니다.
        </span>
      </Link>

      {/* 같은 화면 안의 이동은 목차와 동일하게 기본 앵커를 사용합니다. */}
      <a href="#survival-prediction-title" className="group order-3 md:order-none md:self-start">
        <Image
          src="/images/glass-lifebuoy.jpg"
          alt=""
          width={1000}
          height={1200}
          sizes="(min-width: 768px) 22vw, 45vw"
          className={`aspect-square md:aspect-[5/6] ${IMAGE_CLASS}`}
        />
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
