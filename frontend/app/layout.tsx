import type { Metadata } from "next";
import type { ReactNode } from "react";
import localFont from "next/font/local";
import { AuthSession } from "@/components/auth-session";
import "./globals.css";

// 본문 글꼴 (Pretendard 1.3.9 subset, SIL OFL 1.1 — public/fonts/Pretendard-LICENSE.txt)
const pretendard = localFont({
  src: [
    { path: "../public/fonts/Pretendard-Regular.subset.woff2", weight: "400", style: "normal" },
    { path: "../public/fonts/Pretendard-SemiBold.subset.woff2", weight: "600", style: "normal" },
    { path: "../public/fonts/Pretendard-Bold.subset.woff2", weight: "700", style: "normal" },
  ],
  preload: false,
  variable: "--font-pretendard",
});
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
    <html lang="ko" className={`${pretendard.variable} ${galmuri.variable}`}>
      <body className="pixel-sand">
        <AuthSession />
        {children}
      </body>
    </html>
  );
}
