# Architecture • 0.1.0

A standalone Agent Skill with optional Codex interface metadata. Node 22+ runs ES modules without a build step. The scanner and planner only read files; game builds and dependency installation are never triggered by analyzing a repository. Browser features are lazy dependencies. The examples use esbuild in memory; only named demo entry points and their owned settings are served on loopback.

```
project → evidence scanner → engine and pipeline hypotheses → mode + style gates
local game → baseline → ranked effects → in-page candidate → replay + capture
             ↑                                  ↓
             └── lighter fallback ← budget / parity / artifact checks
before + eligible trials → rubric review → report + optional create-only preset
```

**Control plane.** The skill chooses a mode and preserves the user’s target and art direction. The analyzer distinguishes evidence from claims. The planner ranks only effects a bridge exposes, not every technique in the knowledge base. Static-only plans are advice. Read one technique card at a time. Native and secondary engines have inspection paths, not pretend runtime adapters.

**Data plane.** A scene owns input, simulation and deterministic seeking. Presentation reads immutable simulation values. The browser adapter changes render switches, not physics. The same tick schedule drives A/B windows; full-size reference frames are separate from timing. A project without a bridge gets explicitly uncontrolled observations, not automatic promotion. A failed trial dies with its isolated context; no git checkout, reset or broad file restoration.

**Trust boundary.** Local rendering runs game code. Review it before opting in. A run writes into a new output directory. A reviewed candidate can create a single settings file; it cannot replace arbitrary files. Rollback requires a matching digest. Do not trust settings or evaluations supplied by an untrusted repository. See [methodology](methodology.md) and [security](security.md).
