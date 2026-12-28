# Review, apply and roll back

[English](review.md) | [한국어](review.ko.md) | [日本語](review.ja.md) | [简体中文](review.zh-CN.md) | [Русский](review.ru.md)

[← Overview](../README.md)

Use a fresh run with a controlled comparison, such as `.runs/night` in the [demo walkthrough](../README.md). Inspect the full-size originals, candidates, crops and adjacent frames. Check a turn, hit, reset and repeated resource creation and disposal when applicable. A pixel difference alone is not an improvement.

## 1. Record your judgment

Copy `review-template.json` from the run directory to `ratings.json` at the repository root. Keep `evidence` unchanged. Enter a role, not a personal identifier, in `reviewer`. Fill `before` and each reviewed trial’s `values`, `note`, `checks` and `accept`.

Use the five observations in order from the [rubric](../skills/game-graphics-director/assets/templates/rubric.json). Enter a five-character string: 1 for observed success, 0 for failure. `"11010"` earns three fifths of that row’s weight. Use `null` on **both sides** only for a whole category that does not apply, and explain it in `exclusions`. If evidence is missing, leave the trial unreviewed. The score is 100 × earned weight / applicable weight.

|Category|Weight|Observations in order|
|---|---:|---|
|`Lighting`|15|key direction · readable shadow side · color temperature hierarchy · grounding · highlights retained|
|`Materials`|15|surface classes distinct · correct scale · stable highlights · no distracting seams · detail survives distance|
|`Composition`|10|clear focal point · lead room · unobstructed action · depth order · viewport balance|
|`Environment`|10|landmarks · depth separation · coherent scale · controlled repetition · navigable space|
|`Animation`|10|anticipation · contact timing · weight transfer · follow-through · smooth camera tracking|
|`Visual Effects`|10|readable onset · clear trajectory · impact cue · restrained coverage · clean decay|
|`Art Consistency`|10|palette · shape language · edge treatment · detail scale · HUD cohesion|
|`Readability`|10|player silhouette · hazard contrast · path clarity · legible HUD · feedback at speed|
|`Visual Stability`|10|no shimmer · no ghost trails · shadow stability · no popping · no flashing|

For each of the 13 checks, enter `PASS`, `FAIL`, `BLOCKED` or `NOT TESTED`. Check geometry and clipping, missing textures, black frames, shaders, depth fighting, shadow acne, light leaks, flicker, ghosting, excessive bloom, HUD readability, gameplay and resource lifetime.

## 2. Review the evidence

~~~sh
npm run ggd -- review --out .runs/night --review ratings.json
~~~

The [review logic](../skills/game-graphics-director/scripts/generate-report.mjs) requires `accept: true`, all checks passing and no technical regressions. A visual change needs a higher score. For optimize/mobile the score may stay level but must not drop, and FPS must improve by more than 2% **or** P95, GPU time or CPU submission time must drop by more than 5%. The highest eligible score wins, then the lower P95.

## 3. Apply only the selected result

For this example, use a complete, unchanged project on verified desktop hardware that reads `ggd.preset.json`. The audit and benchmark modes cannot apply results. This command creates a new preset; it does not replace existing settings.

~~~sh
npm run ggd -- apply --project examples/storm-demo --out .runs/night
~~~

Reload and play. If you want to undo the change, use the same project and output directory:

~~~sh
npm run ggd -- rollback --project examples/storm-demo --out .runs/night
~~~

Rollback verifies `receipt.json` and the file digest. It removes only the matching created preset. If the file changed, preserve the edits and inspect it manually.
