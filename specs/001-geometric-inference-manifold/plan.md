# Implementation plan — GM-01

Status: planning only, pending owner activation. Read spec.md, tasks.md, source-lock.json, the original design package and governance adapter before any implementation.

## Technical context

Target: existing Apple Silicon Mac, 8 GB unified memory, macOS, Ollama. Actual chip/OS/engine/model revisions and capacity are unknown until measured. Prior reference experiments use independent JS CPU execution. Native code and Metal integration must reuse canonical typed geometry and proven operators rather than assume a new computational primitive.

## Ordered execution lanes

- Baseline (RAV-89) and exact CPU transport (RAV-90) may start in parallel upon activation, using supported source-pinned slices. Full historical recovery (RAV-96) is independent, coordinates with RAV-14/RAV-78/RAV-29 and is not a global prototype gate.
- Trained chart/compression research (RAV-91) follows matched baseline, with CPU transport coordination. Negative outcomes are preserved; compression is not presumed.
- Bounded streaming (RAV-92) follows baseline and exact CPU transport; independent of compression success.
- Metal (RAV-93) follows baseline, CPU transport and streaming. A measured structured-compression benefit is a conditional prerequisite for a structured fused kernel, not for a separately justified streaming backend. Document decision, no false Done if infeasible.
- Isolated compatible Ollama inference (RAV-94) follows verified backend and full graph correctness for the delivered scope.
- Target Mac acceptance (RAV-95) follows baseline and isolated inference.
- Full concept closure (RAV-97) follows compression disposition, target acceptance and historical/RRE recovery. EDP remains unsealed until required evidence and authority are present.

## Engineering controls

Use isolated feature branches/worktrees, exact source/model/environment pins and reference tests before optimization. Keep reference and candidate executions distinct. Record numerical tolerances, byte accounting and benchmark design before test execution. No training/test leakage. Test malformed charts, fallback, wrong permutation, unsupported source, resource exhaustion and crash recovery. Preserve source bytes and prior negative evidence. Publish commands, raw outputs, hashes, independently reviewable receipts, and a scope-specific acceptance disposition. Keep stock Ollama unchanged; no production install.

Spec Kit adoption is a parallel tooling enabler (RAV-22); synchronization and integrated protocol work are RAV-46/RAV-45. No new global gate. Linear owns dependencies and real statuses; do not invent target dates or effort estimates. Each subtask has exactly one stable requirement ID and existing parent Linear issue. No duplication.
