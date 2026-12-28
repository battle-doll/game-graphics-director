# 86 项渲染技术索引

[English](techniques.md) | [한국어](techniques.ko.md) | [日本語](techniques.ja.md) | [简体中文](techniques.zh-CN.md) | [Русский](techniques.ru.md)

[← 返回首页](../README.zh-CN.md)

这里列出的是决策卡片和接入示例，**并非内置效果清单**。已测试的开关见[引擎支持范围](supported-engines.zh-CN.md)。用右栏的英文全名查询，例如 `npm run ggd -- technique --name "GTAO"`。示例是代码片段或伪代码，不能单独运行。开销是定性估计，并非实测的帧率损失。

## [表面与材质](../skills/game-graphics-director/references/rendering/surfaces.json)

|技术|查询名称|
|---|---|
|基于物理的渲染|`Physically Based Rendering`|
|程序化噪声|`Procedural Noise`|
|法线映射|`Normal Mapping`|
|粗糙度映射|`Roughness Mapping`|
|金属度映射|`Metallic Mapping`|
|视差映射|`Parallax Mapping`|
|置换映射|`Displacement Mapping`|
|纹理混合|`Texture Blending`|
|三平面映射|`Triplanar Mapping`|
|次表面散射|`Subsurface Scattering`|

## [光照与阴影](../skills/game-graphics-director/references/rendering/lighting.json)

|技术|查询名称|
|---|---|
|高动态范围环境贴图|`HDRI Environment`|
|基于图像的光照|`Image Based Lighting`|
|全局光照|`Global Illumination`|
|光照烘焙|`Light Baking`|
|软阴影|`Soft Shadows`|
|接触阴影|`Contact Shadows`|
|级联阴影贴图|`Cascaded Shadow Maps`|
|环境光遮蔽|`Ambient Occlusion`|
|屏幕空间环境光遮蔽|`SSAO`|
|基于物理近似的环境光遮蔽|`GTAO`|

## [环境](../skills/game-graphics-director/references/rendering/environment.json)

|技术|查询名称|
|---|---|
|平面反射|`Planar Reflection`|
|屏幕空间反射|`Screen Space Reflection`|
|反射探针|`Reflection Probe`|
|立方体贴图|`Cubemap`|
|体积光照|`Volumetric Lighting`|
|大气散射|`Atmospheric Scattering`|
|高度雾|`Height Fog`|
|水体渲染|`Water Rendering`|
|植被|`Vegetation`|
|风场模拟|`Wind Simulation`|

## [后处理](../skills/game-graphics-director/references/rendering/post.json)

|技术|查询名称|
|---|---|
|泛光|`Bloom`|
|运动模糊|`Motion Blur`|
|景深|`Depth of Field`|
|调色|`Color Grading`|
|色调映射|`Tone Mapping`|
|高动态范围|`HDR`|
|暗角|`Vignette`|
|胶片颗粒|`Film Grain`|
|快速近似抗锯齿|`FXAA`|
|亚像素形态抗锯齿|`SMAA`|
|时间抗锯齿|`TAA`|
|多重采样抗锯齿|`MSAA`|

## [视觉效果](../skills/game-graphics-director/references/rendering/effects.json)

|技术|查询名称|
|---|---|
|粒子系统|`Particle Systems`|
|GPU 粒子|`GPU Particles`|
|贴花|`Decals`|
|拖尾渲染|`Trail Rendering`|
|扭曲|`Distortion`|
|溶解|`Dissolve`|
|打击效果|`Impact Effects`|
|天气效果|`Weather Effects`|

## [风格化](../skills/game-graphics-director/references/rendering/stylized.json)

|技术|查询名称|
|---|---|
|卡通着色|`Toon Shading`|
|赛璐璐着色|`Cel Shading`|
|描边渲染|`Outline Rendering`|
|轮廓光|`Rim Lighting`|
|风格化阴影|`Stylized Shadows`|
|手绘材质|`Hand Painted Materials`|
|动漫风格光照|`Anime Style Lighting`|

## [二维图形](../skills/game-graphics-director/references/rendering/2d.json)

|技术|查询名称|
|---|---|
|视差滚动|`Parallax Scrolling`|
|精灵法线映射|`Sprite Normal Mapping`|
|动态二维光照|`Dynamic 2D Lighting`|
|精灵阴影|`Sprite Shadows`|
|像素精确渲染|`Pixel Perfect Rendering`|
|精灵批处理|`Sprite Batching`|
|纹理图集|`Texture Atlas`|
|图层合成|`Layer Composition`|

## [运动与镜头](../skills/game-graphics-director/references/rendering/motion.json)

|技术|查询名称|
|---|---|
|动画混合|`Animation Blending`|
|逆向运动学|`Inverse Kinematics`|
|次级运动|`Secondary Motion`|
|相机阻尼|`Camera Damping`|
|镜头震动|`Camera Shake`|
|电影式构图|`Cinematic Composition`|
|动画时序|`Animation Timing`|

## [性能](../skills/game-graphics-director/references/rendering/performance.json)

|技术|查询名称|
|---|---|
|细节层次|`Level of Detail`|
|GPU 实例化|`GPU Instancing`|
|视锥体剔除|`Frustum Culling`|
|遮挡剔除|`Occlusion Culling`|
|绘制调用批处理|`Draw Call Batching`|
|几何优化|`Geometry Optimization`|
|纹理压缩|`Texture Compression`|
|KTX 2 纹理容器|`KTX2`|
|网格压缩|`Mesh Compression`|
|着色器优化|`Shader Optimization`|
|动态分辨率|`Dynamic Resolution`|
|自适应画质|`Adaptive Quality`|
|对象池|`Object Pooling`|
|资源释放|`Resource Disposal`|
