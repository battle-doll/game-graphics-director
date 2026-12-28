# 배포: 독립형 에이전트 스킬

[English](publishing.md) | [한국어](publishing.ko.md) | [日本語](publishing.ja.md) | [简体中文](publishing.zh-CN.md) | [Русский](publishing.ru.md)

[← 처음으로](../README.ko.md)

배포 대상은 공개 소스 저장소와 설치 가능한 **스킬** 압축 파일입니다. 마켓플레이스 플러그인을 게시하거나 계정을 만들거나 인증 정보를 요구하거나 원격 서비스를 운영하지 않습니다. 저장소 소유자는 battle-doll이며 공식 디렉터리에 등록된 제품이 아닙니다.

[Night Run 플레이 데모](https://battle-doll.github.io/game-graphics-director/)는 별도의 정적 GitHub Pages 사이트입니다. 저장소 최상위에서 `npm ci` 후 `node tools/pages.mjs`를 실행하면 새 `dist/pages` 폴더에 배포 파일이 생성됩니다. 다른 새 폴더를 쓰려면 마지막 인자로 경로를 지정하세요. `gh-pages` 브랜치 최상위에는 `.nojekyll`을 포함한 생성 파일만 둡니다. 빌드 자체는 게시하거나 공개 서버를 시작하지 않으며 로컬 프리셋도 포함하지 않습니다.

1. [Agent Skills 규격](https://agentskills.io/specification)과 [Codex 스킬 문서](https://developers.openai.com/codex/skills/)를 확인합니다. 폴더 이름과 문서 머리말의 이름을 맞추고 지침은 짧게, 참조는 상대 경로로 작성합니다. 선택 사항인 Codex 메타데이터는 `agents/openai.yaml`에 둡니다.
2. `npm ci`, `npx playwright install chromium`, `npm test`, `npm run check`를 실행합니다. 로컬 Codex CLI를 확인할 때는 임시 홈 디렉터리에서 `npm run discovery`를 사용합니다. 이용 가능하다면 `skills-ref validate skills/game-graphics-director`도 별도로 실행합니다. [측정 결과](benchmarks.ko.md)를 직접 검토하세요. 정적 검사 통과는 화질 평가가 아닙니다.
3. `npm run package`를 실행하고 ZIP 두 개와 `SHA256SUMS`를 확인합니다. 스킬 압축 파일의 최상위에는 `game-graphics-director` 폴더 하나만 있습니다. 소스 압축 파일에는 예제·문서·테스트도 포함됩니다. 런타임 캐시, 캡처 원본 폴더, 개인 키, 게시자 등록, 플러그인 매니페스트는 필요 없습니다.
4. 배포 전 실제로 스테이징한 경로, 라이선스 고지, 화면과 메타데이터를 확인하고 빈 프로젝트에서 압축 파일 설치를 시험합니다. 설치용 스킬을 GitHub 릴리스로 배포한다면 검토한 커밋을 지정하고 스킬 ZIP과 체크섬을 포함합니다. 패키징 도구는 푸시나 릴리스 생성을 하지 않습니다.

[플러그인 개발](https://developers.openai.com/plugins/build/plugins)·[로컬 실행](https://developers.openai.com/plugins/deploy/desktop-only)·[심사 제출](https://developers.openai.com/plugins/deploy/submission)은 비교용으로 소개하는 별도의 배포 방식입니다. 디렉터리 등록용 실행 요건은 이 스킬의 설치 절차가 아닙니다. 제출 패키지도 생성하지 않습니다.
