import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Geist } from "next/font/google";
import { AuthSession } from "@/components/auth-session";
import "./globals.css";

const geistSans = Geist({ subsets: ["latin"], variable: "--font-geist-sans" });

export const metadata: Metadata = {
  title: "Ask Damby",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="ko" className={geistSans.variable}>
      <body>
        <AuthSession />
        {children}
      </body>
    </html>
  );
}
