# 게임에 리플레이 어댑터 연결하기

[English](integration.md) | [한국어](integration.ko.md) | [日本語](integration.ja.md) | [简体中文](integration.zh-CN.md) | [Русский](integration.ru.md)

[← 처음으로](../README.ko.md)

신뢰할 수 있는 테스트 빌드를 사용하세요. 브라우저 검증은 게임을 실행하며 루프백 필터는 샌드박스가 아닙니다. [보안](security.ko.md)과 [지원 엔진](supported-engines.ko.md)부터 확인하세요. 아래 명령은 복제한 저장소에서 `npm ci`와 Chromium 설치를 마친 뒤 최상위 폴더에서 실행합니다. `GAME`, `NEW_RUN`과 URL은 실제 값으로 바꾸세요.

## 1. 실행 전에 분석하기

~~~sh
npm run ggd -- analyze --project GAME
npm run ggd -- run --project GAME --mode audit --out NEW_RUN
~~~

정적 분석은 게임을 실행하지 않습니다. 결과는 게임 폴더 밖이나 그 안의 숨김 폴더 아래에 새로 만드세요. 게임 최상위에 선택적으로 두는 `graphics.json`에는 다음 항목을 선언할 수 있습니다.

~~~text
genre, dimension, artStyle, camera, lighting, materials,
platform, targetFPS, assetLicense, quality, issues
~~~

선언과 실제 렌더러를 대조하세요. `issues`는 [진단 키](../skills/game-graphics-director/references/art-direction/diagnosis.json)의 배열입니다. 어댑터 없이 승인된 로컬 HTTP URL을 지정하면 화면과 브라우저 프레임 호출 주기는 관찰할 수 있지만 **게임 FPS 측정이나 동일 조건 비교는 할 수 없습니다.**

## 2. 테스트 빌드 연결하기

[createBridge](../skills/game-graphics-director/scripts/adapters.mjs)로 `window.__GGD`를 노출합니다. 시뮬레이션, 입력, 자원 정리, 단일 실행 루프는 계속 게임이 담당합니다. 장면에 이미 구현한 [효과 ID](../skills/game-graphics-director/scripts/plan.mjs)만 연결하세요. 캡처 화면을 개선하기 위해 물리, 입력, 충돌, 점수, 저장된 진행 상황을 바꾸지 마세요.

~~~js
const api = createBridge(scene);
api.configure(savedPreset ?? defaults);
api.seek(0);
window.__GGD = api;
~~~

기존 루프에서 `if (!api.controlled) api.live(inputs, deltaMs)`를 호출합니다. 제어 중에는 실시간 입력을 중단합니다. 검증한 로컬 `ggd.preset.json`은 데이터로만 읽고 코드로 실행하지 않습니다.

- `engine`, `effects`, 선택 항목인 `styles`, `seed`, `clock`, `replayId`, 해당하는 경우 WebGL 컨텍스트 `gl`로 장면을 기술합니다.
- `reset(seed)`는 `tick`이 있는 상태를 반환합니다. `replay(tick)`는 재현 가능한 입력을 제공하고 `simulate(state, input)`는 상태를 갱신하며 틱을 진행합니다.
- `draw(state, effectSet, quality, style)`는 시뮬레이션을 바꾸지 않고 그립니다. `view()`는 카메라 위치와 방향, `metrics()`는 현재 자원 수를 반환합니다. 스냅샷은 직렬화 가능해야 하고 비밀 정보는 제외합니다.
- 직접 구현한다면 `current()`, `configure(preset)`, `seek(tick)`, `frame()`, `snapshot()`, `metrics()`를 제공합니다. seek는 초기화 후 재생하고 렌더링합니다. seek와 snapshot의 반환 형식은 `{state, view, seed, clock, replay}`입니다. frame은 입력 한 틱을 진행하고 한 번 그립니다.

Three.js/R3F는 `threeStats(renderer)`와 단일 렌더 경로를 사용합니다. Phaser 3는 테스트 빌드에서 자동 루프를 멈추고 틱마다 한 번 진행하며 `phaserStats(game)`을 제공합니다. WebGL2는 `webglUniform`을 사용합니다. Canvas 크기를 변경하면 `canvasSampling`을 다시 적용합니다.

## 3. 비교하기

~~~sh
npm run ggd -- run --project GAME --mode benchmark --url BEFORE --after-url AFTER --out .runs/pair
npm run ggd -- run --project GAME --mode enhance --url BEFORE --out .runs/effects --frames 240 --warmup 45
~~~

첫 명령은 어댑터를 연결한 승인된 빌드 두 개를 비교합니다. 두 번째는 한 빌드 안에서 옵션을 바꿔 봅니다. 원래 설정을 유지하려면 `--base`를 생략하세요. 효과를 모두 끈 High를 기준으로 삼을 때만 지정합니다. 리플레이에서는 모드 표시를 숨깁니다. `--mode stylize --style anime`는 장면이 해당 스타일을 제공할 때만 사용합니다.

~~~text
--mode auto|enhance|optimize|mobile|cinematic|stylize
--profile Low|Medium|High|Ultra|Adaptive
--platform desktop-balanced|desktop-high|mobile-balanced|mobile-high
--target 60 --iterations 5 --frames 240 --warmup 45
--width 960 --height 540 --dpr 1 --wait 3500
~~~

필요하면 더 가벼운 설정을 시험합니다. `--explore`를 쓰면 기술 검사를 처음 통과한 뒤에도 계속합니다. 시험 로그를 읽고 [화면을 검토](review.ko.md)하세요.
