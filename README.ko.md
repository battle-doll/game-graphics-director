# Game Graphics Director

[English](README.md) · [벤치마크](docs/benchmarks.md) · [엔진별 지원](docs/supported-engines.md) · [MIT](LICENSE)

게임 화면을 분석하고 그래픽 변경 전후를 같은 장면에서 비교하는 **독립형 에이전트 스킬**입니다. 게임 규칙과 조작은 유지하면서, 프레임 예산을 넘기거나 근거가 부족한 변경을 걸러냅니다. 별도 플러그인 등록, 유료 서비스, API 키가 필요하지 않습니다.

![비 오는 도심 주행 데모의 게임 엔진 화면](docs/media/night-run.jpg)

## 설치

Node.js 22.12 이상 또는 24 환경에서 아래 명령을 실행합니다.

~~~sh
git clone https://github.com/battle-doll/game-graphics-director.git
cd game-graphics-director
node tools/install.mjs
~~~

홈 디렉터리의 `.agents/skills/game-graphics-director`에 설치합니다. 특정 게임에서만 사용하려면 마지막 명령 대신 `node tools/install.mjs ../my-game`처럼 이미 있는 프로젝트 폴더를 지정하세요. 기존 설치본은 덮어쓰지 않습니다. 게임 작업 폴더에서 새 Codex 세션을 연 다음 호출합니다.

~~~text
$game-graphics-director 게임 그래픽을 진단하고 60 FPS 안에서 개선할 순서를 알려줘.
조작과 충돌은 그대로 두고, 젖은 노면과 차체 반사를 비교해줘.
모바일에서도 부드럽게 동작하도록 렌더링 비용을 검토해줘.
~~~

명시 호출을 권장합니다. 자연어 자동 선택은 호스트와 모델에 따라 달라집니다. 정적 분석에는 Node만 필요합니다. 독립 설치본에서 브라우저 검증까지 하려면 **설치된 스킬 폴더** 안에서 `npm ci --ignore-scripts --prefix scripts`와 `node scripts/node_modules/playwright/cli.js install chromium`을 실행합니다. 삭제 시 직접 수정한 사항을 보관한 뒤 해당 스킬 폴더만 제거합니다.

## 데모 실행

복제한 저장소 최상위에서 실행합니다.

~~~sh
npm ci
npx playwright install chromium
npm start
~~~

[도심 레이싱](http://127.0.0.1:4173/storm-demo/)은 방향키 또는 WASD로 운전하고 **Space를 3.1초 이상** 누르면 후면 윙이 분리되고 터빈이 회전합니다. 붉은 점화가 푸른 추진으로 바뀌면서 가속합니다. 입력 후 엔진음이 시작됩니다. B는 기본/개선 비교, ☰는 개별 효과와 품질 설정, P는 일시 정지, R은 재시작입니다. `node tools/offline.mjs`로 생성한 `dist/Night-Run-09.html`은 WebGL2 브라우저에서 서버 없이 실행할 수 있습니다.

![후면 날개 전개와 터빈 회전, 붉은 점화와 푸른 가속](docs/media/deployment.jpg)

[설원 회귀 테스트](http://127.0.0.1:4173/threejs-demo/)는 방향키로 운전합니다. [Phaser 액션](http://127.0.0.1:4173/phaser-demo/)은 좌우 이동, ↑ 점프, Space 공격입니다. 나머지 3개는 엔진 검증용 작은 장면입니다.

**왼쪽 기본 / 오른쪽 개선.** 같은 입력과 카메라를 사용했습니다. [고속 비교](docs/media/boost.png) · [확대](docs/media/detail.png)

![같은 코너에서 조명, 젖은 노면, 차체 반사와 비를 비교](docs/media/comparison.png)

## 분석과 적용

서버를 켠 상태에서 별도 터미널로 실행합니다. 결과 폴더는 매번 새로 지정합니다.

~~~sh
npm run ggd -- analyze --project examples/storm-demo
npm run ggd -- technique --name "Planar Reflection"
npm run ggd -- run --mode audit --project examples/storm-demo --out .runs/audit
npm run ggd -- run --mode enhance --base --project examples/storm-demo --url http://127.0.0.1:4173/storm-demo/ --out .runs/night --frames 240 --warmup 45
~~~

- `audit`은 소스 변경 없는 분석, `benchmark`는 비교, `enhance`는 개선, `cinematic`은 연출 우선입니다. `optimize`와 `mobile`은 비용 절감, `stylize`는 구현된 스타일 전환, `auto`는 예산 기반 선택입니다.
- 결과 폴더의 report.html, report.md, report.json과 확대·연속 화면을 확인합니다. 사람 또는 에이전트의 시각 평가와 측정값은 별개입니다. 검토 전에는 기술 검사가 성공해도 품질 판정이 NOT TESTED입니다.
- review-template.json을 별도 파일로 복사해 [평가 기준](skills/game-graphics-director/references/evaluation/review.md)대로 기록합니다. `npm run ggd -- review --out .runs/night --review ratings.json`으로 검토를 반영합니다. 승인된 후보만 `npm run ggd -- apply --project examples/storm-demo --out .runs/night`로 새 설정을 만듭니다. 같은 인자에서 apply를 rollback으로 바꾸면 해당 설정만 검증 후 제거합니다.
- 일반 게임에서는 [재생 어댑터](skills/game-graphics-director/references/engines/execution.md)가 있어야 자동 대조와 시험 적용이 가능합니다. [86개 기법](docs/techniques.md)은 선택용 자료이며 86개 모두가 자동으로 적용되지는 않습니다. 모바일 화면 모의 실행은 실기기 검증이 아닙니다.

`npm test`는 통합 테스트, `npm run check`는 배포 전 검사, `npm run package`는 스킬 ZIP과 소스 ZIP을 만듭니다. [출처 및 라이선스](docs/assets.md) · [보안](docs/security.md) · [배포 방식](docs/publishing.md) · [측정 방법](docs/methodology.md)
