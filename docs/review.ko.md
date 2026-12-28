# 검토·적용·되돌리기

[English](review.md) | [한국어](review.ko.md) | [日本語](review.ja.md) | [简体中文](review.zh-CN.md) | [Русский](review.ru.md)

[← 처음으로](../README.ko.md)

[데모 안내](../README.ko.md)의 `.runs/night`처럼 같은 조건에서 비교한 새 실행 결과를 사용합니다. 원본과 후보를 전체 크기로 열고 확대 화면과 연속 프레임도 확인하세요. 해당하는 경우 코너 진입, 타격, 초기화, 자원의 반복 생성과 해제를 확인합니다. 픽셀이 달라진 것만으로는 개선이라고 할 수 없습니다.

## 1. 평가 기록하기

결과 폴더의 `review-template.json`을 저장소 최상위에 `ratings.json`으로 복사하세요. `evidence`는 그대로 둡니다. `reviewer`에는 개인 식별 정보가 아닌 역할을 적습니다. `before`와 검토할 후보별 `values`, `note`, `checks`, `accept`를 채웁니다.

[평가표](../skills/game-graphics-director/assets/templates/rubric.json)의 다섯 항목을 순서대로 확인해 충족은 1, 미충족은 0으로 다섯 자리 문자열을 입력하세요. `"11010"`은 해당 영역 배점의 5분의 3입니다. 영역 전체가 해당되지 않을 때만 **양쪽 모두** `null`로 두고 `exclusions`에 이유를 씁니다. 근거가 없으면 미검토 상태로 둡니다. 점수는 100 × 획득 배점 / 해당 영역 총배점입니다.

|영역|배점|판정 순서|
|---|---:|---|
|`Lighting`|15|주광 방향 · 그림자 쪽 가독성 · 색온도 위계 · 접지감 · 하이라이트 보존|
|`Materials`|15|재질 구분 · 정확한 크기 · 안정적인 하이라이트 · 거슬리는 이음새 없음 · 멀리서도 보이는 디테일|
|`Composition`|10|명확한 초점 · 진행 방향 여백 · 가리지 않는 동작 · 깊이 순서 · 화면 균형|
|`Environment`|10|랜드마크 · 거리별 구분 · 일관된 크기 · 반복 억제 · 길 찾기 쉬운 공간|
|`Animation`|10|준비 동작 · 접촉 시점 · 무게 이동 · 후속 동작 · 부드러운 카메라 추적|
|`Visual Effects`|10|분명한 시작 · 명확한 궤적 · 충격 신호 · 절제된 화면 점유 · 자연스러운 소멸|
|`Art Consistency`|10|색상 조합 · 형태 언어 · 가장자리 처리 · 세부 묘사 수준 · HUD 조화|
|`Readability`|10|플레이어 윤곽 · 위험 요소 대비 · 경로 식별 · HUD 가독성 · 고속 피드백|
|`Visual Stability`|10|미세한 떨림 없음 · 잔상 없음 · 그림자 안정성 · 갑작스러운 출현 없음 · 번쩍임 없음|

13개 검사에는 각각 `PASS`, `FAIL`, `BLOCKED`, `NOT TESTED` 중 하나를 입력합니다. 형상과 잘림, 텍스처 누락, 검은 화면, 셰이더, 깊이 충돌, 그림자 얼룩, 빛샘, 깜빡임, 잔상, 과도한 빛 번짐, HUD 가독성, 게임 동작, 자원 수명을 확인합니다.

## 2. 검토 결과 반영하기

~~~sh
npm run ggd -- review --out .runs/night --review ratings.json
~~~

[판정 로직](../skills/game-graphics-director/scripts/generate-report.mjs)은 `accept: true`, 전 항목 통과, 기술적 회귀 없음을 요구합니다. 시각 개선 모드에서는 점수가 올라야 합니다. optimize/mobile은 점수가 떨어지지 않으면서 FPS가 2% 넘게 오르거나 P95·GPU 시간·CPU 제출 시간 중 하나가 5% 넘게 줄어야 합니다. 적격 후보 중 점수가 가장 높은 것을 고르고 동점이면 P95가 더 낮은 것을 택합니다.

## 3. 선택된 결과만 적용하기

아래 예시는 검증된 데스크톱 하드웨어에서 완전히 분석했고 이후 변경되지 않은 프로젝트가 `ggd.preset.json`을 읽는 경우입니다. audit과 benchmark는 적용할 수 없습니다. 다음 명령은 설정을 덮어쓰지 않고 새 프리셋만 만듭니다.

~~~sh
npm run ggd -- apply --project examples/storm-demo --out .runs/night
~~~

다시 로드하고 직접 플레이하세요. 변경을 취소하려면 같은 프로젝트와 결과 폴더로 실행합니다.

~~~sh
npm run ggd -- rollback --project examples/storm-demo --out .runs/night
~~~

되돌리기는 `receipt.json`과 파일 해시를 검사해 일치하는 신규 프리셋만 지웁니다. 파일이 바뀌었다면 수정 사항을 보존하고 직접 확인하세요.
