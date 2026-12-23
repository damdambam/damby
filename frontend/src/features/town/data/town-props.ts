import type { TownMenuItem } from "./town-menu";

type Point = [x: number, y: number];

export type TownProp = {
  id: string;
  sprite: string;
  size: [width: number, height: number]; // 원본 px
  desktop: Point; // 480x320 장면 안의 왼쪽 위 좌표
  mobile: Point | null; // 320x480 장면 안의 좌표. null이면 숨깁니다.
  animated?: boolean; // 2프레임 가로 시트
  menu?: TownMenuItem["id"];
};

// 뒤에 있는 것부터 적습니다(뒤에 적은 그림이 위에 그려집니다).
export const TOWN_PROPS: TownProp[] = [
  { id: "arch", sprite: "/pixel/glass-arch.png", size: [96, 96], desktop: [12, 116], mobile: null },
  { id: "grass", sprite: "/town/grass.png", size: [96, 128], desktop: [376, 16], mobile: [220, 4], menu: "records" },
  { id: "crate-left", sprite: "/town/crate.png", size: [32, 32], desktop: [84, 14], mobile: [16, 20] },
  { id: "crate-left-front", sprite: "/town/crate.png", size: [32, 32], desktop: [104, 38], mobile: [36, 44] },
  { id: "jar-left", sprite: "/town/jar.png", size: [16, 16], desktop: [112, 26], mobile: [44, 32] },
  { id: "crate-right", sprite: "/town/crate.png", size: [32, 32], desktop: [330, 150], mobile: [264, 180] },
  { id: "jar-right", sprite: "/town/jar.png", size: [16, 16], desktop: [338, 138], mobile: [272, 168] },
  { id: "chicken-left", sprite: "/town/chicken.png", size: [16, 16], desktop: [128, 96], mobile: [24, 110] },
  { id: "chicken-grass", sprite: "/town/chicken.png", size: [16, 16], desktop: [446, 62], mobile: [288, 40] },
  { id: "bridge", sprite: "/town/bridge.png", size: [64, 128], desktop: [208, 180], mobile: [112, 304] },
  { id: "house", sprite: "/town/house.png", size: [144, 176], desktop: [168, 8], mobile: [72, 132], menu: "consult" },
  { id: "chicken-right", sprite: "/town/chicken.png", size: [16, 16], desktop: [290, 192], mobile: [200, 312] },
  { id: "damdap", sprite: "/town/damdap.png", size: [32, 48], desktop: [224, 122], mobile: [128, 246], animated: true, menu: "consult" },
  { id: "mailbox", sprite: "/town/mailbox.png", size: [32, 48], desktop: [124, 140], mobile: [24, 230], menu: "contact" },
  { id: "fisher", sprite: "/town/fisher.png", size: [32, 48], desktop: [224, 226], mobile: [128, 350], animated: true },
  { id: "rod", sprite: "/town/rod.png", size: [16, 56], desktop: [232, 262], mobile: [136, 386] },
  { id: "post-left", sprite: "/town/post.png", size: [16, 32], desktop: [180, 248], mobile: [84, 380] },
  { id: "boat", sprite: "/town/boat.png", size: [96, 48], desktop: [312, 246], mobile: [208, 380], menu: "fortune" },
];
