// 디자인 토큰 팔레트. styles/pixel-theme.css의 :root 값과 같아야 하며, 그림(SVG·스크립트)은 이 색만 씁니다.
export const PALETTE = {
  "sand-100": "#FBF0C9",
  "sand-300": "#F2D78C",
  "sand-500": "#E3BC63",
  "sea-300": "#5EC8F2",
  "sea-500": "#2E9BE0",
  "sea-700": "#1F6FB8",
  "wood-300": "#D9A066",
  "wood-500": "#B9773F",
  "wood-700": "#7A4A26",
  "roof-500": "#E0565B",
  "roof-700": "#A83A45",
  "grass-400": "#8CC56A",
  "grass-600": "#5E9E45",
  ink: "#3B2A20",
  paper: "#FFFDF6",
  "office-floor": "#F2B25C",
  "office-wall": "#F6E3CF",
  "office-carpet-green": "#12473A",
  "office-rug-purple": "#5B2A6E",
  "office-carpet-navy": "#2B3A67",
  "office-tile": "#C9D3DE",
} as const;

export type PaletteColor = keyof typeof PALETTE;
