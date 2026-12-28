# Game Graphics Director

[English](README.md) | [한국어](README.ko.md) | [日本語](README.ja.md) | [简体中文](README.zh-CN.md) | [Русский](README.ru.md)

**게임의 그래픽을 개선하면서 프레임 비용까지 확인하는 독립형 에이전트 스킬입니다.** 같은 장면을 재생해 전후를 비교하고, 조작이 달라지거나 프레임 예산을 초과하는 변경은 걸러냅니다. 로컬에서 실행하며 유료 서비스나 API 키가 필요하지 않습니다.

[설치](#설치) · [조작법·로컬 실행](#데모-실행) · [벤치마크](docs/benchmarks.ko.md) · [MIT](LICENSE)

[**🎮 Night Run / 09 바로 플레이**](https://battle-doll.github.io/game-graphics-director/) · [▶ 16초 PV 보기](https://github.com/user-attachments/assets/3ef450d5-372e-4438-9d49-63d08c4abfd9) · [MP4 다운로드 · 18.9 MB](https://github.com/battle-doll/game-graphics-director/releases/download/night-run-09-pv/Night-Run-PV-16s.mp4)

https://github.com/user-attachments/assets/3ef450d5-372e-4438-9d49-63d08c4abfd9

게임 리플레이에 효과음을 별도로 믹싱한 720p·60 fps 영상입니다.

<details>
<summary>엔진 화면 보기 · 이미지를 누르면 영상으로 이동합니다</summary>

[![비에 젖은 도심 고속도로를 달리는 Night Run / 09의 엔진 화면](docs/media/night-run.jpg)](https://github.com/battle-doll/game-graphics-director/releases/tag/night-run-09-pv)

</details>

## 설치

Node.js 22.12 이상 또는 24 환경에서 실행합니다.

~~~sh
git clone https://github.com/battle-doll/game-graphics-director.git
cd game-graphics-director
node tools/install.mjs
~~~

홈 디렉터리의 `.agents/skills/game-graphics-director`에 스킬과 라이선스를 설치합니다. 특정 게임에서만 쓰려면 마지막 명령 대신 `node tools/install.mjs ../my-game`처럼 기존 프로젝트 폴더를 지정하세요. 한 곳에만 설치하며, 기존 설치본은 덮어쓰지 않습니다. [스킬 폴더](skills/game-graphics-director)와 [LICENSE](LICENSE)를 직접 복사해도 됩니다. 삭제할 때는 직접 수정한 내용을 보관한 뒤 설치된 스킬 폴더만 제거하세요.

게임 프로젝트에서 새 세션을 열고 다음 요청 중 하나를 입력하세요.

~~~text
$game-graphics-director 조작과 충돌은 그대로 두고 60 FPS를 목표로 그래픽을 진단해 줘.
$game-graphics-director 다음 코너가 잘 보이게 조명과 젖은 노면, 차체 반사를 개선해 줘.
$game-graphics-director 모바일 렌더링 비용을 줄이고 실제로 측정한 값을 보여 줘.
~~~

이름을 명시해 호출하는 방법이 가장 확실합니다. 자동 선택은 호스트가 결정합니다. 로컬 호출 테스트는 영어·한국어 문구만 검사하며 실제 모델의 선택을 검증하지 않습니다. 정적 분석에는 Node만 필요합니다. 브라우저 비교까지 하려면 **설치된 스킬 폴더**에서 Playwright, Chromium, pngjs를 설치하세요.

~~~sh
npm ci --ignore-scripts --prefix scripts
node scripts/node_modules/playwright/cli.js install chromium
~~~

## 데모 실행

[**브라우저에서 바로 플레이**](https://battle-doll.github.io/game-graphics-director/) · 설치나 로그인 없이 WebGL2 브라우저에서 실행할 수 있습니다. PC에서는 방향키 또는 WASD로 운전하고 **Space**를 길게 누르면 부스트가 작동합니다. 터치 화면에서는 **Gas**, **Boost**, 좌우 버튼을 사용하고 완주 후 **Restart**를 누르세요.

### 내 PC에서 실행하기

**복제한 저장소 최상위 폴더**에서 실행합니다.

~~~sh
npm ci
npx playwright install chromium
npm start
~~~

아래 링크는 내 PC에서 서버를 켠 뒤에만 열립니다. WebGL2 브라우저에서 [Night Run / 09](http://127.0.0.1:4173/storm-demo/)를 열고 방향키 또는 WASD로 운전하세요. **Space를 3.1초 이상** 누르면 후면 윙이 양쪽으로 펼쳐지고 두 터빈이 회전하며 붉은 점화가 푸른 추진으로 바뀝니다. 첫 입력 후 엔진음이 시작됩니다. **B**는 기본/개선 비교, **☰**는 효과·품질 설정, **P**는 일시 정지, **R**은 재시작입니다.

오프라인에서 실행하려면 `node tools/offline.mjs`로 만든 `dist/Night-Run-09.html`을 여세요. 다른 사람에게는 로컬 주소 대신 [공개 게임 링크](https://battle-doll.github.io/game-graphics-director/)나 HTML 파일 자체를 보내세요.

![후면 윙과 터빈이 펼쳐지고 붉은 점화가 푸른 부스트로 바뀌는 과정](docs/media/deployment.jpg)

|장면|조작 또는 용도|
|---|---|
|[Frost Sprint](http://127.0.0.1:4173/threejs-demo/)|방향키로 달리는 설원 회귀 테스트 코스|
|[Phaser 액션](http://127.0.0.1:4173/phaser-demo/)|좌우 이동, ↑ 점프, Space 공격|
|[R3F](http://127.0.0.1:4173/r3f/) · [WebGL2](http://127.0.0.1:4173/webgl2/) · [Canvas](http://127.0.0.1:4173/canvas/)|완성 게임이 아닌 렌더링 검증용 소형 장면|

**왼쪽은 기본, 오른쪽은 개선 화면입니다.** 조향·속도·카메라는 같고 노면 반사, 조명, 접촉 그림자, 원근감, 물보라와 렌즈 효과만 다릅니다. [부스트 비교](docs/media/boost.png) · [확대 보기](docs/media/detail.png)

![같은 차량이 왼쪽 코너에 진입하는 순간의 두 그래픽 설정 비교](docs/media/comparison.png)

## 분석과 측정

도구는 알 수 없는 게임을 임의로 실행하지 않습니다. 데모 서버를 켜 둔 채 저장소 최상위에서 두 번째 터미널을 여세요. 결과 폴더는 매번 새로 지정합니다.

~~~sh
npm run ggd -- analyze --project examples/storm-demo
npm run ggd -- technique --name "Planar Reflection"
npm run ggd -- run --mode audit --project examples/storm-demo --out .runs/audit
npm run ggd -- run --mode enhance --base --project examples/storm-demo --url http://127.0.0.1:4173/storm-demo/ --out .runs/night --frames 240 --warmup 45
~~~

결과 폴더의 `report.html`, `report.md` 또는 `report.json`을 엽니다. 기술 검사가 통과해도 실제 화면을 검토하기 전까지 시각 품질은 **NOT TESTED**입니다. [검토·적용·되돌리기](docs/review.ko.md)에 따라 평가하세요. CLI는 게임 코드를 덮어쓰지 않고 검증된 프리셋 하나만 새로 만듭니다.

|모드|용도|
|---|---|
|`audit` · `benchmark`|변경을 적용하지 않고 분석하거나 같은 조건에서 비교|
|`enhance` · `cinematic`|프레임 예산 안에서 화질 개선. cinematic은 Ultra부터 시작|
|`optimize` · `mobile`|렌더링 비용 절감. 모바일 화면 모의 실행은 실기기 검증이 아님|
|`stylize` · `auto`|게임이 지원하는 스타일 선택 또는 측정 예산에 따른 자동 선택|

다른 게임에서는 먼저 소스를 분석하세요. 동일 조건에서 자동 비교하려면 신뢰할 수 있는 테스트 빌드에 [리플레이 어댑터](docs/integration.ko.md)를 연결합니다. [86개 기법 카드](docs/techniques.ko.md)는 선택을 돕는 자료이며 내장 효과가 86개라는 뜻은 아닙니다.

## 검증과 확장

- [벤치마크](docs/benchmarks.ko.md) · [지원 엔진](docs/supported-engines.ko.md) · [기타 엔진](docs/other-engines.ko.md) · [측정 방법](docs/methodology.ko.md)
- [구조](docs/architecture.ko.md) · [에셋과 라이선스](docs/assets.ko.md) · [보안](docs/security.ko.md) · [배포](docs/publishing.ko.md)
- [기여 방법](CONTRIBUTING.ko.md) · [변경 이력](CHANGELOG.ko.md) · [에이전트 실행 지침(영문)](skills/game-graphics-director/SKILL.md)

`npm test`는 통합 테스트, `npm run check`는 배포 전 검사, `npm run proof -- .runs/proof`는 성능 측정, `npm run package`는 스킬·소스 ZIP 생성 명령입니다. 선택 사항인 `npm run discovery`는 설치된 Codex CLI와 임시 로컬 엔드포인트로 모델 추론 없이 스킬 검색을 확인합니다. 실행 파일 위치가 다르면 `GGD_CODEX_BIN`을 지정하세요.
