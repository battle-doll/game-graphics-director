# Указатель 86 приёмов рендеринга

[English](techniques.md) | [한국어](techniques.ko.md) | [日本語](techniques.ja.md) | [简体中文](techniques.zh-CN.md) | [Русский](techniques.ru.md)

[← К обзору](../README.ru.md)

Это карточки для выбора решений и примеры интеграции, **а не список встроенных эффектов**. Проверенные настройки приведены в [таблице движков](supported-engines.ru.md). Для поиска укажите точное английское имя из правого столбца: `npm run ggd -- technique --name "GTAO"`. Примеры — фрагменты или псевдокод, а не самостоятельные программы. Затраты оценены качественно, это не измеренные потери FPS.

## [Поверхности и материалы](../skills/game-graphics-director/references/rendering/surfaces.json)

|Приём|Имя для поиска|
|---|---|
|Физически обоснованный рендеринг|`Physically Based Rendering`|
|Процедурный шум|`Procedural Noise`|
|Карты нормалей|`Normal Mapping`|
|Карты шероховатости|`Roughness Mapping`|
|Карты металличности|`Metallic Mapping`|
|Параллакс-текстурирование|`Parallax Mapping`|
|Карты смещения|`Displacement Mapping`|
|Смешивание текстур|`Texture Blending`|
|Трёхплоскостная проекция|`Triplanar Mapping`|
|Подповерхностное рассеяние|`Subsurface Scattering`|

## [Свет и тени](../skills/game-graphics-director/references/rendering/lighting.json)

|Приём|Имя для поиска|
|---|---|
|Окружение HDRI|`HDRI Environment`|
|Освещение по изображению|`Image Based Lighting`|
|Глобальное освещение|`Global Illumination`|
|Запекание освещения|`Light Baking`|
|Мягкие тени|`Soft Shadows`|
|Контактные тени|`Contact Shadows`|
|Каскадные карты теней|`Cascaded Shadow Maps`|
|Затенение окружающего света|`Ambient Occlusion`|
|Затенение в экранном пространстве|`SSAO`|
|Физически обоснованное приближение затенения|`GTAO`|

## [Окружение](../skills/game-graphics-director/references/rendering/environment.json)

|Приём|Имя для поиска|
|---|---|
|Плоские отражения|`Planar Reflection`|
|Отражения в экранном пространстве|`Screen Space Reflection`|
|Зонд отражений|`Reflection Probe`|
|Кубическая карта|`Cubemap`|
|Объёмное освещение|`Volumetric Lighting`|
|Атмосферное рассеяние|`Atmospheric Scattering`|
|Высотный туман|`Height Fog`|
|Отрисовка воды|`Water Rendering`|
|Растительность|`Vegetation`|
|Симуляция ветра|`Wind Simulation`|

## [Постобработка](../skills/game-graphics-director/references/rendering/post.json)

|Приём|Имя для поиска|
|---|---|
|Свечение|`Bloom`|
|Размытие в движении|`Motion Blur`|
|Глубина резкости|`Depth of Field`|
|Цветокоррекция|`Color Grading`|
|Тональная компрессия|`Tone Mapping`|
|Расширенный динамический диапазон|`HDR`|
|Виньетирование|`Vignette`|
|Зерно плёнки|`Film Grain`|
|Быстрое приближённое сглаживание|`FXAA`|
|Субпиксельное морфологическое сглаживание|`SMAA`|
|Временное сглаживание|`TAA`|
|Множественная выборка для сглаживания|`MSAA`|

## [Визуальные эффекты](../skills/game-graphics-director/references/rendering/effects.json)

|Приём|Имя для поиска|
|---|---|
|Системы частиц|`Particle Systems`|
|Частицы на GPU|`GPU Particles`|
|Декали|`Decals`|
|Отрисовка следов|`Trail Rendering`|
|Искажение|`Distortion`|
|Растворение|`Dissolve`|
|Эффекты удара|`Impact Effects`|
|Погодные эффекты|`Weather Effects`|

## [Стилизация](../skills/game-graphics-director/references/rendering/stylized.json)

|Приём|Имя для поиска|
|---|---|
|Мультяшное затенение|`Toon Shading`|
|Ступенчатое затенение|`Cel Shading`|
|Отрисовка контуров|`Outline Rendering`|
|Контровой свет|`Rim Lighting`|
|Стилизованные тени|`Stylized Shadows`|
|Рисованные материалы|`Hand Painted Materials`|
|Освещение в стиле аниме|`Anime Style Lighting`|

## [Двумерная графика](../skills/game-graphics-director/references/rendering/2d.json)

|Приём|Имя для поиска|
|---|---|
|Параллаксная прокрутка|`Parallax Scrolling`|
|Карты нормалей для спрайтов|`Sprite Normal Mapping`|
|Динамическое освещение в 2D|`Dynamic 2D Lighting`|
|Тени спрайтов|`Sprite Shadows`|
|Отрисовка с точностью до пикселя|`Pixel Perfect Rendering`|
|Группировка спрайтов|`Sprite Batching`|
|Атлас текстур|`Texture Atlas`|
|Композиция слоёв|`Layer Composition`|

## [Движение и камера](../skills/game-graphics-director/references/rendering/motion.json)

|Приём|Имя для поиска|
|---|---|
|Смешивание анимаций|`Animation Blending`|
|Обратная кинематика|`Inverse Kinematics`|
|Вторичное движение|`Secondary Motion`|
|Демпфирование камеры|`Camera Damping`|
|Тряска камеры|`Camera Shake`|
|Кинематографическая композиция|`Cinematic Composition`|
|Распределение движения во времени|`Animation Timing`|

## [Производительность](../skills/game-graphics-director/references/rendering/performance.json)

|Приём|Имя для поиска|
|---|---|
|Уровень детализации|`Level of Detail`|
|Инстансинг на GPU|`GPU Instancing`|
|Отсечение за пределами пирамиды видимости|`Frustum Culling`|
|Отсечение перекрытых объектов|`Occlusion Culling`|
|Группировка вызовов отрисовки|`Draw Call Batching`|
|Оптимизация геометрии|`Geometry Optimization`|
|Сжатие текстур|`Texture Compression`|
|Контейнер текстур KTX 2|`KTX2`|
|Сжатие сеток|`Mesh Compression`|
|Оптимизация шейдеров|`Shader Optimization`|
|Динамическое разрешение|`Dynamic Resolution`|
|Адаптивное качество|`Adaptive Quality`|
|Пулы объектов|`Object Pooling`|
|Освобождение ресурсов|`Resource Disposal`|
