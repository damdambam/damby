import { PixelIcon, type PixelIconProps } from "../PixelIcon";

const ROWS = [
  ".....KKKKKK.....",
  "...KKCCCCCCKK...",
  "..KCPPCSSSSSSK..",
  "..KCPCSSSSSSSK..",
  ".KCCCSSSSSSSSsK.",
  ".KCSSSSSSSSSSsK.",
  ".KCSSSSSSSSSSsK.",
  ".KSSSSSSSSSSssK.",
  "..KSSSSSSSSssK..",
  "..KKSSSSSsssKK..",
  "...KKKssssKKK...",
  "...KLLKKKKLWK...",
  "..KLWWWWWWWWwK..",
  "..KWWWWWWWWwwK..",
  "..KKKKKKKKKKKK..",
  "................",
];

export function CrystalBallIcon(props: PixelIconProps) {
  return <PixelIcon rows={ROWS} {...props} />;
}
