# 렌더링 기법 86개

[English](techniques.md) | [한국어](techniques.ko.md) | [日本語](techniques.ja.md) | [简体中文](techniques.zh-CN.md) | [Русский](techniques.ru.md)

[← 처음으로](../README.ko.md)

아래는 선택을 돕는 카드와 연동 예시입니다. **내장 효과 목록이 아닙니다.** 검증한 옵션은 [지원 엔진](supported-engines.ko.md)에서 확인하세요. `npm run ggd -- technique --name "GTAO"`처럼 오른쪽 열의 영문 이름으로 검색합니다. 예시는 코드 조각 또는 의사 코드이며 독립 실행 프로그램이 아닙니다. 비용은 정성적 예상치이지 실측 FPS가 아닙니다.

## [표면과 재질](../skills/game-graphics-director/references/rendering/surfaces.json)

|기법|검색 이름|
|---|---|
|물리 기반 렌더링|`Physically Based Rendering`|
|절차적 노이즈|`Procedural Noise`|
|법선 매핑|`Normal Mapping`|
|거칠기 매핑|`Roughness Mapping`|
|금속성 매핑|`Metallic Mapping`|
|시차 매핑|`Parallax Mapping`|
|변위 매핑|`Displacement Mapping`|
|텍스처 혼합|`Texture Blending`|
|삼축 투영 매핑|`Triplanar Mapping`|
|표면 아래 산란|`Subsurface Scattering`|

## [조명과 그림자](../skills/game-graphics-director/references/rendering/lighting.json)

|기법|검색 이름|
|---|---|
|HDRI 환경|`HDRI Environment`|
|이미지 기반 조명|`Image Based Lighting`|
|전역 조명|`Global Illumination`|
|조명 베이킹|`Light Baking`|
|부드러운 그림자|`Soft Shadows`|
|접촉 그림자|`Contact Shadows`|
|캐스케이드 섀도 맵|`Cascaded Shadow Maps`|
|주변광 차폐|`Ambient Occlusion`|
|화면 공간 주변광 차폐|`SSAO`|
|물리 기반 근사 주변광 차폐|`GTAO`|

## [환경](../skills/game-graphics-director/references/rendering/environment.json)

|기법|검색 이름|
|---|---|
|평면 반사|`Planar Reflection`|
|화면 공간 반사|`Screen Space Reflection`|
|반사 프로브|`Reflection Probe`|
|큐브맵|`Cubemap`|
|볼류메트릭 조명|`Volumetric Lighting`|
|대기 산란|`Atmospheric Scattering`|
|높이 기반 안개|`Height Fog`|
|물 렌더링|`Water Rendering`|
|식생|`Vegetation`|
|바람 시뮬레이션|`Wind Simulation`|

## [후처리](../skills/game-graphics-director/references/rendering/post.json)

|기법|검색 이름|
|---|---|
|빛 번짐|`Bloom`|
|모션 블러|`Motion Blur`|
|피사계 심도|`Depth of Field`|
|색 보정|`Color Grading`|
|톤 매핑|`Tone Mapping`|
|고명암 범위|`HDR`|
|가장자리 어둡게 하기|`Vignette`|
|필름 입자|`Film Grain`|
|고속 근사 안티앨리어싱|`FXAA`|
|서브픽셀 형태 기반 안티앨리어싱|`SMAA`|
|시간축 안티앨리어싱|`TAA`|
|다중 샘플 안티앨리어싱|`MSAA`|

## [시각 효과](../skills/game-graphics-director/references/rendering/effects.json)

|기법|검색 이름|
|---|---|
|입자 시스템|`Particle Systems`|
|GPU 입자|`GPU Particles`|
|데칼|`Decals`|
|궤적 렌더링|`Trail Rendering`|
|왜곡|`Distortion`|
|디졸브|`Dissolve`|
|타격 효과|`Impact Effects`|
|날씨 효과|`Weather Effects`|

## [스타일 표현](../skills/game-graphics-director/references/rendering/stylized.json)

|기법|검색 이름|
|---|---|
|툰 셰이딩|`Toon Shading`|
|셀 셰이딩|`Cel Shading`|
|외곽선 렌더링|`Outline Rendering`|
|테두리광|`Rim Lighting`|
|스타일화된 그림자|`Stylized Shadows`|
|손으로 그린 재질|`Hand Painted Materials`|
|애니메이션풍 조명|`Anime Style Lighting`|

## [2D 그래픽](../skills/game-graphics-director/references/rendering/2d.json)

|기법|검색 이름|
|---|---|
|시차 스크롤|`Parallax Scrolling`|
|스프라이트 법선 매핑|`Sprite Normal Mapping`|
|동적 2D 조명|`Dynamic 2D Lighting`|
|스프라이트 그림자|`Sprite Shadows`|
|픽셀 정렬 렌더링|`Pixel Perfect Rendering`|
|스프라이트 배칭|`Sprite Batching`|
|텍스처 아틀라스|`Texture Atlas`|
|레이어 합성|`Layer Composition`|

## [움직임과 카메라](../skills/game-graphics-director/references/rendering/motion.json)

|기법|검색 이름|
|---|---|
|애니메이션 혼합|`Animation Blending`|
|역운동학|`Inverse Kinematics`|
|보조 동작|`Secondary Motion`|
|카메라 감쇠|`Camera Damping`|
|카메라 흔들림|`Camera Shake`|
|영화적 구도|`Cinematic Composition`|
|애니메이션 타이밍|`Animation Timing`|

## [성능](../skills/game-graphics-director/references/rendering/performance.json)

|기법|검색 이름|
|---|---|
|거리별 세부 수준|`Level of Detail`|
|GPU 인스턴싱|`GPU Instancing`|
|시야 절두체 컬링|`Frustum Culling`|
|가려진 물체 제거|`Occlusion Culling`|
|드로 콜 일괄 처리|`Draw Call Batching`|
|지오메트리 최적화|`Geometry Optimization`|
|텍스처 압축|`Texture Compression`|
|KTX 2 텍스처 컨테이너|`KTX2`|
|메시 압축|`Mesh Compression`|
|셰이더 최적화|`Shader Optimization`|
|동적 해상도|`Dynamic Resolution`|
|적응형 품질|`Adaptive Quality`|
|오브젝트 풀링|`Object Pooling`|
|자원 해제|`Resource Disposal`|
