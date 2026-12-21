import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // 이전 /saju 주소로 들어와도 화면이 열리도록 /persona로 보냅니다.
  async redirects() {
    return [{ source: "/saju/:path*", destination: "/persona/:path*", permanent: false }];
  },
};

export default nextConfig;
