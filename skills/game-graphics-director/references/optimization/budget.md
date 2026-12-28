# Decision and budget

Target precedence: explicit target, declared project target, platform defaults (desktop balanced/high 60, mobile balanced 30 or high 60). One frame = 1000 / target milliseconds. Vsync may conceal cost: compare CPU submission, GPU elapsed if available, frame tails and resource counts. Compare lightly edited scenes against the same input; lower internal scale only as a declared variable. Use a physical device before claiming mobile performance.

Costs in the cards are relative, not timings. Low is a small constant, a shared channel or an existing buffer; medium adds bounded per-object work, textures or taps; high typically adds a pass, large history, heavy simulation or many submissions. Context (load versus frame) matters. Examples express an integration point, sometimes pseudocode. Engine lists indicate candidate platforms, not built-in API parity.

The planner's ordinal experiment priorities are benefit × 3 + readability × 2 + genre/style affinity − CPU/GPU/memory (triple for constrained modes) − difficulty − regression risk. Reuse paths can get an optimization bonus. Incompatible effects are excluded first. Review this heuristic against real profile evidence. The automated loop tests subsets of advertised bindings, not arbitrary shader generation. Adaptive uses a rolling decision per full window, separate upper/lower limits and a post-change hold. Never adapt gameplay visibility.

For a slow frame, isolate one variable: shrink render scale (fill), cut caster count (shadow), disable submission-heavy props (draws), or warm variants (first reveal). Never attribute a long RAF to shader compile without trace evidence. Reject pain merely moved into startup or memory.
