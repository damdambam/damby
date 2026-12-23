# 이미지 목록

원본은 모두 `frontend/public/_original/images/`에 보관합니다. 새 그림은 `npm run pixelate`로 만들고 `/admin/image-check`에서 원본과 비교합니다.

## 그림 파일

| 경로 (`public/_original/images/`) | 쓰이는 페이지 | 그림 속 물체 | 원본 크기 | 종류 | 처리 방법 |
|---|---|---|---|---|---|
| glass-arch.png | `/` (마을 장면 장식) | 아치 모양 문 | 320x180 | 히어로 그림 | 자동 픽셀 변환 → `/pixel/glass-arch.png` (96x96) |
| glass-cctv.png | `/cctv` | CCTV 카메라와 지도 핀 | 300x100 | 히어로 그림 | 자동 픽셀 변환 → `/pixel/glass-cctv.png` (160x80) |
| glass-iceberg.png | `/titanic` | 얼음 덩어리(빙산) | 125x125 | 카드 그림 | 자동 픽셀 변환 → `/pixel/glass-iceberg.png` (96x96) |
| glass-lifebuoy.png | `/titanic` | 구명튜브 | 125x150 | 카드 그림 | 자동 픽셀 변환 → `/pixel/glass-lifebuoy.png` (96x96) |
| glass-orb.png | `/`, `/persona` | 수정구슬과 초승달 | 200x125 | 카드 그림 | 자동 픽셀 변환 → `/pixel/glass-orb.png` (96x96) |
| glass-rings.png | `/login` | 서로 걸린 고리 두 개 | 200x250 | 카드 그림 | 자동 픽셀 변환 → `/pixel/glass-rings.png` (96x96) |
| glass-ship.png | `/`, `/titanic` | 타이타닉 배 | 175x175 | 카드 그림 | 자동 픽셀 변환 → `/pixel/glass-ship.png` (96x96) |
| persona-career.png | `/persona` | 서류 가방과 갈림길 표지판 | 150x100 | 카드 그림 | 자동 픽셀 변환 → `/pixel/persona-career.png` (96x96) |
| persona-compatibility.png | `/persona` | 겹쳐진 하트 두 개 | 150x100 | 카드 그림 | 자동 픽셀 변환 → `/pixel/persona-compatibility.png` (96x96) |
| persona-dream.png | `/persona` | 초승달과 구름 | 150x100 | 카드 그림 | 자동 픽셀 변환 → `/pixel/persona-dream.png` (96x96) |
| persona-four-pillars.png | `/persona` | 사주팔자 네 기둥 패 | 150x100 | 카드 그림 | 자동 픽셀 변환 → `/pixel/persona-four-pillars.png` (96x96) · **다시 그림 필요** (한자 획이 깨짐) |
| persona-numerology.png | `/persona` | 숫자 구슬 | 150x100 | 카드 그림 | 자동 픽셀 변환 → `/pixel/persona-numerology.png` (96x96) |
| persona-personality.png | `/persona` | 여러 색의 말 | 150x100 | 카드 그림 | 자동 픽셀 변환 → `/pixel/persona-personality.png` (96x96) |
| persona-self-discovery.png | `/persona` | 거울 앞의 말과 말풍선 | 150x100 | 카드 그림 | 자동 픽셀 변환 → `/pixel/persona-self-discovery.png` (96x96) |
| persona-tarot.png | `/persona` | 타로 카드 세 장 | 150x100 | 카드 그림 | 자동 픽셀 변환 → `/pixel/persona-tarot.png` (96x96) |
| persona-zodiac.png | `/persona` | 별자리 원판과 행성 | 150x100 | 카드 그림 | 자동 픽셀 변환 → `/pixel/persona-zodiac.png` (96x96) · **다시 그림 필요** (별자리 기호가 사라짐) |
| polaroid-desk.jpg | 사용 안 함 | 노트와 커피가 놓인 책상 | 1024x1024 | 카드 그림 | 변환 안 함, 원본만 보관 |
| polaroid-ship.jpg | 사용 안 함 | 바다 위 타이타닉 사진 | 1024x1024 | 카드 그림 | 변환 안 함, 원본만 보관 |

## 코드로 그린 아이콘

| 경로 | 쓰이는 페이지 | 그림 속 물체 | 원본 크기 | 종류 | 처리 방법 |
|---|---|---|---|---|---|
| components/pixel-icons.tsx `Ship` | `/`, `/titanic` 제목 | 배 | 24x24 | 아이콘 | 새로 그림 → `ShipIcon` 16x16 |
| components/pixel-icons.tsx `Cctv` | `/cctv` 제목 | CCTV | 24x24 | 아이콘 | 새로 그림 → `CctvIcon` 16x16 |
| components/icons.tsx `CrystalBallIcon` | `/`, `/persona`, `/admin` | 수정구슬 | 24x24 | 아이콘 | 새로 그림 → `CrystalBallIcon` 16x16 |
| components/pixel-icons.tsx 나머지 | 전체 | 화살표·닫기·메뉴 등 | 24x24 | 단색 UI 기호 | 유지 (이미 픽셀 SVG) |
| components/login-form.tsx | `/login` | Apple·Google·Meta 로고 | 24x24 | 상표 로고 | 유지 (변형하지 않음) |

CSS background로 쓰던 이미지는 없었습니다.

## 진짜 그림으로 바꾸는 방법

- 카드·히어로: `public/pixel/manifest.json`의 `path`에 같은 크기로 덮어쓰고 `status`를 `"final"`로 바꿉니다. 이후 `npm run pixelate`는 덮어쓰지 않고 색만 검사합니다.
- 마을·사무실 오브젝트: `public/town/*.png`, `public/office/agents/*.png`를 같은 크기로 덮어씁니다. `npm run draw:town`은 이미 있는 파일을 건드리지 않습니다.
- 사무실 배경: `public/office/background.png`(688x400)를 넣고 다시 빌드하면 임시 배경 대신 쓰입니다.
- 페르소나 사무실 배경: `public/persona-office/background.png`(688x400) (팀원 캐릭터는 계정 id로 자동 생성)
