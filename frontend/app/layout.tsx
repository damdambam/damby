import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Figtree, Noto_Sans_KR } from "next/font/google";
import localFont from "next/font/local";
import { AuthSession } from "@/components/auth-session";
import "./globals.css";

const figtree = Figtree({ subsets: ["latin"], variable: "--font-figtree" });
// 한글 글리프는 unicode-range로 나뉘어 있어 필요한 조각만 내려받도록 preload를 끕니다.
const notoSansKr = Noto_Sans_KR({ preload: false, variable: "--font-noto-sans-kr" });
// 제목·버튼·라벨·메뉴용 한글 픽셀 글꼴 (Galmuri11, SIL OFL 1.1 — public/fonts/OFL.txt)
const galmuri = localFont({
  src: [
    { path: "../public/fonts/Galmuri11.woff2", weight: "400", style: "normal" },
    { path: "../public/fonts/Galmuri11-Bold.woff2", weight: "700", style: "normal" },
  ],
  preload: false,
  variable: "--font-galmuri",
});

export const metadata: Metadata = {
  title: "Ask Damby",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="ko" className={`${figtree.variable} ${notoSansKr.variable} ${galmuri.variable}`}>
      <body>
        <AuthSession />
        {children}
      </body>
    </html>
  );
}
