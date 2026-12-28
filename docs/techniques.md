# Technique coverage

[English](techniques.md) | [한국어](techniques.ko.md) | [日本語](techniques.ja.md) | [简体中文](techniques.zh-CN.md) | [Русский](techniques.ru.md)

[← Overview](../README.md)

These are decision cards and integration sketches, **not** a list of built-in effects. See the [engine matrix](supported-engines.md) for actual tested switches. Search an exact name with `npm run ggd -- technique --name "GTAO"`. Examples are snippets or pseudocode, not standalone programs. Every cost is a qualitative implementation hypothesis, never a measured FPS cost.

## [surfaces](../skills/game-graphics-director/references/rendering/surfaces.json)

Physically Based Rendering · Procedural Noise · Normal Mapping · Roughness Mapping · Metallic Mapping · Parallax Mapping · Displacement Mapping · Texture Blending · Triplanar Mapping · Subsurface Scattering

## [lighting](../skills/game-graphics-director/references/rendering/lighting.json)

HDRI Environment · Image Based Lighting · Global Illumination · Light Baking · Soft Shadows · Contact Shadows · Cascaded Shadow Maps · Ambient Occlusion · SSAO · GTAO

## [environment](../skills/game-graphics-director/references/rendering/environment.json)

Planar Reflection · Screen Space Reflection · Reflection Probe · Cubemap · Volumetric Lighting · Atmospheric Scattering · Height Fog · Water Rendering · Vegetation · Wind Simulation

## [post](../skills/game-graphics-director/references/rendering/post.json)

Bloom · Motion Blur · Depth of Field · Color Grading · Tone Mapping · HDR · Vignette · Film Grain · FXAA · SMAA · TAA · MSAA

## [effects](../skills/game-graphics-director/references/rendering/effects.json)

Particle Systems · GPU Particles · Decals · Trail Rendering · Distortion · Dissolve · Impact Effects · Weather Effects

## [stylized](../skills/game-graphics-director/references/rendering/stylized.json)

Toon Shading · Cel Shading · Outline Rendering · Rim Lighting · Stylized Shadows · Hand Painted Materials · Anime Style Lighting

## [2d](../skills/game-graphics-director/references/rendering/2d.json)

Parallax Scrolling · Sprite Normal Mapping · Dynamic 2D Lighting · Sprite Shadows · Pixel Perfect Rendering · Sprite Batching · Texture Atlas · Layer Composition

## [motion](../skills/game-graphics-director/references/rendering/motion.json)

Animation Blending · Inverse Kinematics · Secondary Motion · Camera Damping · Camera Shake · Cinematic Composition · Animation Timing

## [performance](../skills/game-graphics-director/references/rendering/performance.json)

Level of Detail · GPU Instancing · Frustum Culling · Occlusion Culling · Draw Call Batching · Geometry Optimization · Texture Compression · KTX2 · Mesh Compression · Shader Optimization · Dynamic Resolution · Adaptive Quality · Object Pooling · Resource Disposal
