import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // 픽셀 아트 이미지는 작은 원본을 CSS(image-rendering: pixelated)로 키웁니다.
  // 최적화(리사이즈·재압축)를 거치면 블록 경계가 흐려지므로 원본을 그대로 보냅니다.
  images: { unoptimized: true },
  // 이전 /saju 주소로 들어와도 화면이 열리도록 /persona로 보냅니다.
  async redirects() {
    return [
      { source: "/saju/:path*", destination: "/persona/:path*", permanent: false },
      // 두 화면은 /admin의 탭으로 옮겼습니다.
      { source: "/admin/agent-office", destination: "/admin", permanent: false },
      { source: "/admin/persona", destination: "/admin", permanent: false },
    ];
  },
};

export default nextConfig;
