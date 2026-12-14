# Verification

First verified implementation increment: hosted Linux run 47463789646 at b48ef5f0 reports 100 CPU checks, pinned trained-data custody and 128/128 bitwise-identical logit regression vectors. Direct packed integer-mode structured tile uses 72 vs 144 coefficient products (73 with one residual); FP32 regression does not claim 2x reduction. TinyStories trained model: 36 matrices, 2,148 raw tiles, zero structured; complete wire 287,205 vs 273,376 raw code/scale bytes, +13,829 (+5.06%). Negative compression result preserved. Actual 8 GB Mac performance, Metal and Ollama integration not established.

Path-inspected reproduction commands (not executed here):

`node prototype/test.mjs`

`node prototype/verify-execution.mjs`

`node specs/001-geometric-inference-manifold/verify-conservation.mjs`

`node specs/001-geometric-inference-manifold/infrastructure/verify.mjs`

[design-concept/CANONICAL_MANIFOLD_SPECIFICATION.md](design-concept/CANONICAL_MANIFOLD_SPECIFICATION.md) · [design-concept/GM-01-PROTOTYPE-EXECUTION-CONTRACT.md](design-concept/GM-01-PROTOTYPE-EXECUTION-CONTRACT.md) · [specs/001-geometric-inference-manifold/spec.md](specs/001-geometric-inference-manifold/spec.md) · [specs/001-geometric-inference-manifold/plan.md](specs/001-geometric-inference-manifold/plan.md) · [specs/001-geometric-inference-manifold/tasks.md](specs/001-geometric-inference-manifold/tasks.md) · [prototype/README.md](prototype/README.md) · [prototype/evidence/EXECUTION_RECEIPT_01.md](prototype/evidence/EXECUTION_RECEIPT_01.md) · [prototype/packed.mjs](prototype/packed.mjs) · [prototype/codec.mjs](prototype/codec.mjs) · [prototype/stream.mjs](prototype/stream.mjs) · [prototype/trained-regression.mjs](prototype/trained-regression.mjs) · [prototype/mac-baseline.py](prototype/mac-baseline.py)

Frozen inspection: `1cdee3a4da1254a1552bcdcd56385b102aa57269` (main). Historical evidence is not a fresh execution or acceptance receipt.


## Presentation conservation disposition
The original README.md is a frozen baseline blob. [Run 47488109342](https://github.com/johnstobey/manifold/actions/runs/47488109342) detected its proposed additive update as a conservation violation. Restore the exact original README blob; use [PRESENTATION.md](PRESENTATION.md) as the new front page. Existing checker and source lock are unchanged. The original README cannot be changed without the governing source-bound revision and approval. No new conservation success is asserted until the successor CI completes.


<!-- GI-SYNC-01:PORTFOLIO:v1 -->
## GI-SYNC-01 reconciliation
Verify native operator mappings, both bindings where applicable, reconstruction, negative carrier and index controls and source preservation. Existing formal compilation and independent acceptance remain required.
<!-- GI-SYNC-01:PORTFOLIO:END -->
