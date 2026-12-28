# 기여 방법

[English](CONTRIBUTING.md) | [한국어](CONTRIBUTING.ko.md) | [日本語](CONTRIBUTING.ja.md) | [简体中文](CONTRIBUTING.zh-CN.md) | [Русский](CONTRIBUTING.ru.md)

[← 처음으로](README.ko.md)

Node.js 22.12 이상 또는 24를 사용합니다. 저장소 최상위 폴더에서 다음을 실행하세요.

~~~sh
npm ci
npx playwright install chromium
npm run check
npm test
~~~

적절한 GPU가 없다면 `GGD_SOFTWARE=1`로 기능을 검사하세요. 소프트웨어 렌더링 결과를 실제 하드웨어 성능의 근거로 쓸 수는 없습니다. [읽기 전용 워크플로](.github/workflows/test.yml)는 다른 워크플로에서 호출하거나 수동으로 실행할 수 있습니다.

- **어댑터:** 독립적인 소스 감지 로직, 같은 입력에 같은 결과를 내는 소형 테스트 장면, 실패 사례와 실제 지원 범위를 포함하세요. 렌더링 옵션만 연결하고 게임 상태와 사용자의 수정 사항을 보존하세요. [연동 안내](docs/integration.ko.md)를 참고하세요.
- **기법:** 1차 자료를 인용한 판단 카드와 색인 항목을 추가하세요. 비용, 대안, 다른 효과와의 상호 작용 및 검증 방법을 설명하고, [기법 색인](docs/techniques.ko.md)과 검증 코드의 예상 개수를 함께 갱신하세요.
- **시각 변경:** 장면, 시드, 입력, 뷰포트, DPR, 기기, 측정 방법과 같은 조건에서 얻은 비교 자료를 첨부하세요. 모든 에셋의 권리와 개인정보를 확인하고 로컬 보고서, 사용자 게임 캡처, 인증 정보, 빌드 결과물은 커밋하지 마세요.
- **문서:** 영어(`.md`), 한국어(`.ko.md`), 일본어(`.ja.md`), 중국어 간체(`.zh-CN.md`), 러시아어(`.ru.md`)를 함께 갱신하세요. 같은 언어의 문서로 연결하고 명령어, 식별자와 측정값을 유지합니다. 새 파일은 [소스 목록](tools/release-files.json)에 등록하세요.

기여 내용에는 [MIT 라이선스](LICENSE)가 적용됩니다.
