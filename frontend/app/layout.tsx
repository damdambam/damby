import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Figtree, Noto_Sans_KR } from "next/font/google";
import { AuthSession } from "@/components/auth-session";
import "./globals.css";

const figtree = Figtree({ subsets: ["latin"], variable: "--font-figtree" });
// 한글 글리프는 unicode-range로 나뉘어 있어 필요한 조각만 내려받도록 preload를 끕니다.
const notoSansKr = Noto_Sans_KR({ preload: false, variable: "--font-noto-sans-kr" });

export const metadata: Metadata = {
  title: "Ask Damby",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="ko" className={`${figtree.variable} ${notoSansKr.variable}`}>
      <body>
        <AuthSession />
        {children}
      </body>
    </html>
  );
}
