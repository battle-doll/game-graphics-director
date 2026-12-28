# 엔진별 지원 범위

[English](supported-engines.md) | [한국어](supported-engines.ko.md) | [日本語](supported-engines.ja.md) | [简体中文](supported-engines.zh-CN.md) | [Русский](supported-engines.ru.md)

[← 처음으로](../README.ko.md)

‘테스트 완료’는 제공된 장면을 Chromium에서 같은 리플레이로 비교했다는 뜻입니다. 해당 엔진을 쓰는 모든 프로젝트를 자동 수정할 수 있다는 뜻은 아닙니다. [어댑터](../skills/game-graphics-director/scripts/adapters.mjs)는 선택적으로 연결합니다. 정적 분석은 버전과 파이프라인을 추정합니다. 패키지의 버전 범위, 소스 코드의 단서, 실행 중에 확인한 버전은 서로 다릅니다.

|런타임|검증한 버전·파이프라인|테스트 장면|장면에서 전환할 수 있는 효과|
|---|---|---|---|
|Three.js|0.188.0 WebGL2|[Night Run](../examples/storm-demo/main.jsx)과 [Frost Sprint](../examples/threejs-demo/main.jsx), 둘 다 플레이 가능|조명·접촉 그림자·안개, 젖은 노면·반사 프로브·비와 물보라·렌즈 효과. Frost에서는 눈·얼음·그림자·툰 셰이딩|
|React Three Fiber|9.8.2, React 19.3.1, Three r188|[수동 렌더링](../examples/r3f/main.jsx)|주광과 툰 재질|
|WebGL2|GLSL ES 3|[셰이더 테스트](../examples/webgl2/main.jsx)|테두리광 유니폼|
|Phaser|3.90.0 WebGL|[액션 게임](../examples/phaser-demo/main.jsx), 플레이 가능|깊이 레이어·오라·테두리광·타격 입자|
|Canvas|HTML 2D context|[2D 테스트](../examples/canvas/main.jsx)|색 대비와 오라|

Babylon.js, PlayCanvas, WebGPU, Godot, Unity, Unreal Engine, PixiJS, Bevy는 **정적 테스트 자료로 감지만 검증했고 런타임은 미검증(NOT TESTED)**입니다. [8개 엔진별 연동 계획](other-engines.ko.md)을 참고하세요. 모바일 실기기 측정, 네이티브 런타임 연동, 브라우저 간 호환성 인증, 상용 제품 전체 QA를 의미하지 않습니다. Canvas의 가속 여부는 다를 수 있으며 브라우저 GPU 정보만으로 특정 캔버스의 래스터 처리 방식을 알 수 없습니다.

[기법 색인](techniques.ko.md) · [측정 결과](benchmarks.ko.md) · [어댑터 연동](integration.ko.md)
