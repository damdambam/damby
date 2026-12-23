import { PixelIcon, type PixelIconProps } from "../PixelIcon";

const ROWS = [
  "................",
  "...KKK.KKK.KKK..",
  "...KLK.KLK.KLK..",
  "...KLK.KLK.KLK..",
  "...KWK.KWK.KWK..",
  "..KKKKKKKKKKKKK.",
  "..KPPPPPPPPPPYK.",
  ".KKPCPCPCPCPCYK.",
  "KKKKKKKKKKKKKKKK",
  "KRRRRRRRRRRRRRRK",
  "KWWWWWWWWWWWWWK.",
  ".KWWWWWWWWWWWwK.",
  ".KwwwwwwwwwwwK..",
  "CCKKKKKKKKKKKCCC",
  "SCCSSSCCSSSCCSSS",
  "................",
];

export function ShipIcon(props: PixelIconProps) {
  return <PixelIcon rows={ROWS} {...props} />;
}
