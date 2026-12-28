# Подключение игры к воспроизведению

[English](integration.md) | [한국어](integration.ko.md) | [日本語](integration.ja.md) | [简体中文](integration.zh-CN.md) | [Русский](integration.ru.md)

[← К обзору](../README.ru.md)

Используйте доверенную тестовую сборку. Браузерные тесты исполняют игру, а фильтр локальных адресов не заменяет песочницу. Сначала изучите [безопасность](security.ru.md) и [поддержку движков](supported-engines.ru.md). Команды выполняются из корня клонированного репозитория после `npm ci` и установки Chromium. Замените `GAME`, `NEW_RUN` и адреса своими значениями.

## 1. Сначала изучите проект

~~~sh
npm run ggd -- analyze --project GAME
npm run ggd -- run --project GAME --mode audit --out NEW_RUN
~~~

Статический анализ не запускает игру. Создайте новый каталог результатов вне игры или внутри её скрытого каталога. В необязательном файле `graphics.json` в корне игры можно указать:

~~~text
genre, dimension, artStyle, camera, lighting, materials,
platform, targetFPS, assetLicense, quality, issues
~~~

Сверьте поля с реальным рендерером. `issues` — массив [ключей диагностики](../skills/game-graphics-director/references/art-direction/diagnosis.json). Без адаптера по разрешённому локальному HTTP-адресу можно получить снимки и увидеть частоту вызовов браузера, **но нельзя измерить FPS игры или провести контролируемое сравнение**.

## 2. Подключите тестовую сборку

Откройте доступ к `window.__GGD` через [createBridge](../skills/game-graphics-director/scripts/adapters.mjs). Игра по-прежнему отвечает за симуляцию, ввод, освобождение ресурсов и единственный игровой цикл. Используйте [идентификаторы эффектов](../skills/game-graphics-director/scripts/plan.mjs), уже реализованных в сцене. Не меняйте физику, ввод, столкновения, подсчёт очков и сохранённый прогресс ради снимка.

~~~js
const api = createBridge(scene);
api.configure(savedPreset ?? defaults);
api.seek(0);
window.__GGD = api;
~~~

В существующем цикле вызывайте `if (!api.controlled) api.live(inputs, deltaMs)`. При внешнем управлении приостановите живой ввод. Читайте проверенный локальный `ggd.preset.json` как данные, не исполняйте его содержимое.

- Опишите сцену через `engine`, `effects`, необязательные `styles`, `seed`, `clock`, `replayId` и при наличии контекст WebGL `gl`.
- `reset(seed)` возвращает состояние с полем `tick`. `replay(tick)` выдаёт воспроизводимый ввод. `simulate(state, input)` обновляет состояние и увеличивает счётчик тактов.
- `draw(state, effectSet, quality, style)` рисует без изменения симуляции. `view()` возвращает положение и ориентацию камеры, `metrics()` — текущие счётчики ресурсов. Снимки состояния должны сериализоваться и не содержать секретов.
- Для собственной реализации нужны `current()`, `configure(preset)`, `seek(tick)`, `frame()`, `snapshot()` и `metrics()`. Метод seek сбрасывает состояние, повторяет ввод и рисует. Методы seek и snapshot возвращают `{state, view, seed, clock, replay}`. Метод frame продвигает ввод на один такт и рисует один раз.

В Three.js/R3F используйте `threeStats(renderer)` и один путь отрисовки. Для Phaser 3 в тестовой сборке остановите автоматический цикл, делайте шаг на каждом такте и предоставьте `phaserStats(game)`. Для WebGL2 используйте `webglUniform`. Для Canvas повторно применяйте `canvasSampling` после изменения размера.

## 3. Сравните

~~~sh
npm run ggd -- run --project GAME --mode benchmark --url BEFORE --after-url AFTER --out .runs/pair
npm run ggd -- run --project GAME --mode enhance --url BEFORE --out .runs/effects --frames 240 --warmup 45
~~~

Первая команда сравнивает две разрешённые сборки с адаптером. Вторая переключает эффекты в одной сборке. Без `--base` сохраняются исходные настройки игры. Указывайте этот флаг только для явной базы High без эффектов. Скрывайте метки режима при повторе. Используйте `--mode stylize --style anime` только при наличии этого стиля в сцене.

~~~text
--mode auto|enhance|optimize|mobile|cinematic|stylize
--profile Low|Medium|High|Ultra|Adaptive
--platform desktop-balanced|desktop-high|mobile-balanced|mobile-high
--target 60 --iterations 5 --frames 240 --warmup 45
--width 960 --height 540 --dpr 1 --wait 3500
~~~

При необходимости инструмент пробует более лёгкие варианты. Флаг `--explore` продолжает поиск после первого успешного технического теста. Изучите журнал испытаний и [оцените кадры](review.ru.md).
