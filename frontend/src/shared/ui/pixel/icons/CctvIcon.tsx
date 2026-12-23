import { PixelIcon, type PixelIconProps } from "../PixelIcon";

const ROWS = [
  "................",
  "KKKKKKKKKK......",
  "KPPPPPPPPPKKK...",
  "KPPPPPPPPPPPYKK.",
  "KKKYYYYYYYYYYYK.",
  "KCSKPPPPPPPPYK..",
  "KSsKPPPPPPPPYK..",
  "KKKYYYYYYYYYYK..",
  "..KKKKKKKKKKK...",
  "........KWK.....",
  "........KWKKKKK.",
  "........KWWWWLK.",
  ".........KKKKLK.",
  "............KLK.",
  "............KKK.",
  "................",
];

export function CctvIcon(props: PixelIconProps) {
  return <PixelIcon rows={ROWS} {...props} />;
}
