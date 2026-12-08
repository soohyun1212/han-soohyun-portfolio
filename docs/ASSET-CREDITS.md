# 이미지 및 글꼴 출처

## Hero 사진

- 현재: The American lobster, Plate 4 (1895), Francis Hobart Herrick / Biodiversity Heritage Library. 위에서 촬영한 전신 실사 도판.
- 원본: https://commons.wikimedia.org/wiki/File:The_American_lobster_(Plate_4)_(6678741085).jpg
- 라이선스: CC BY 2.0, https://creativecommons.org/licenses/by/2.0/ . 원본 페이지는 기계적 스캔 및 1895년 원저작물의 Public Domain 상태도 안내한다.
- 수정: image_gen 편집으로 종이 배경 제거·회전·흑백 변환 후 JavaScript/Sharp에서 원본 휘도를 계산해 AM 망점으로 출력. 사진 위의 점 패턴 오버레이가 아니다.
- 파일: `public/images/lobster-dorsal-screened.png`, 1920×1020 RGBA.
- 저자/BHL, 원본, 라이선스, 수정 여부는 Footer Image Credits에 표시한다.
- 처리 공식과 프롬프트: `HERO-PERSONAL-REFINEMENT.md`, 재현 코드: `scripts/screen-dorsal.cjs`.
- 이전 Junior Libby 및 NOAA 파일은 과거 버전용이며 현재 Hero에서 사용하지 않는다.

## 하프톤 A/B 검토 파일

동일 사진과 알파 마스크로 피치 14px의 `lobster-halftone-a-medium.png`와 22px의 `lobster-halftone-b-strong.png`를 만들었다. 어느 후보도 메인 이미지로 확정하지 않았다. 비교 및 처리 조건은 HERO-HALFTONE-AB.md를 참조한다.

## 글꼴

- Pretendard: https://github.com/orioncactus/pretendard — SIL Open Font License, `public/fonts/` 라이선스 참조.
- Oswald: https://github.com/google/fonts/tree/main/ofl/oswald — SIL Open Font License, `public/fonts/Oswald-LICENSE.txt`.
- IBM Plex Mono: https://github.com/google/fonts/tree/main/ofl/ibmplexmono — SIL Open Font License, `public/fonts/IBMPlexMono-LICENSE.txt`.

프로젝트 및 프로필 이미지는 아직 제공되지 않았으므로 사용한 사진이나 생성 이미지가 없다.


## Line icons
Original Lucide SVG geometry (ISC / MIT license terms), pinned to [upstream commit e284334dbe0a2d4ec1d6656f829b9c86355b9d8a](https://github.com/lucide-icons/lucide/tree/e284334dbe0a2d4ec1d6656f829b9c86355b9d8a/icons). License text: [LUCIDE-LICENSE.txt](./LUCIDE-LICENSE.txt).

- Aqui paw icon: [Tabler Icons outline paw](https://github.com/tabler/tabler-icons/blob/main/icons/outline/paw.svg), MIT license; see [TABLER-LICENSE.txt](./TABLER-LICENSE.txt).

- Current Aqui paw: original rounded outline drawn to match the user's supplied shape reference; replaces the earlier Tabler paw.


## WALKING LEGS / 제작 과정 이미지

- 기존 사용 이미지: [Crayfish on the shore](https://www.fws.gov/media/crayfish-shore), Ryan Hagerty / USFWS. 원본 사이트에 Public Domain 명시. 흑백 망점 편집본: `public/images/crayfish-shore-usfws-print.png`.
- 현재 교체 이미지: 사용자가 ChatGPT에서 생성해 제공한 정면 가재 이미지 (2026-12-09, 1536×1024). 대상 파일: `public/images/crayfish-noir-ai.webp`. 원본 파일의 전송 제약으로 512×341 휘도맵을 저장하고 빌드 전 1536×1024 망점으로 복원한다. 구도는 유지되지만 세부 망점은 재처리된 버전이다. 재현 스크립트: `scripts/prepare-walking-legs.cjs`. 원본 파일을 직접 추가하면 원본을 우선 사용한다.
- 편집: 기존 구도 유지, 45도 7px 망점 재처리, CSS 명암 및 밝기 조절로 헤더의 옅은 회색 톤과 조화. [OpenAI 이용약관](https://openai.com/policies/terms-of-use/) 참조. AI 생성물에 대한 이용약관상의 권리는 제3자 저작권에 대한 보증이 아니다.
- 최초 누아르 구도 참고 이미지의 원저작자·원본 링크·라이선스는 확인하지 못했다. 해당 이미지의 직접 사용 허가나 Public Domain 여부를 주장하지 않는다. 구체적 표현을 재현한 경우 원본 권리 확인이 필요하다. 헤더의 기존 Herrick/BHL 출처는 유지한다.
