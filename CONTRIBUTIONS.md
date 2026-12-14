# Comparative contributions

Baseline: Dense or quantized matrix-vector inference, structured compression and conventional streaming attention.

Original contribution: Geometric exact transport and structured-tile computation with raw fallback; no priority claim for antipodal decomposition or quantization.

Correctness: First verified implementation increment: hosted Linux run 47463789646 at b48ef5f0 reports 100 CPU checks, pinned trained-data custody and 128/128 bitwise-identical logit regression vectors. Direct packed integer-mode structured tile uses 72 vs 144 coefficient products (73 with one residual); FP32 regression does not claim 2x reduction. TinyStories trained model: 36 matrices, 2,148 raw tiles, zero structured; complete wire 287,205 vs 273,376 raw code/scale bytes, +13,829 (+5.06%). Negative compression result preserved. Actual 8 GB Mac performance, Metal and Ollama integration not established.

Usefulness: Demonstrates lossless reference transport and bounded exact neural outputs; may enable future resource-aware execution.

Performance: Reported Linux prototype: 128/128 identical logit vectors; 72/144 products in structured integer case, 73 with residual. Trained workload: 287,205 bytes vs 273,376 raw code/scale bytes, 5.06% larger; no compression benefit. Compare on identical trained weights, precision, prompts and quality with optimized conventional inference, measuring tokens/s, peak unified memory, swap and latency. No 8 GB target, GPU or production advantage measured.

Qualitative comparison, not exhaustive prior art. [design-concept/CANONICAL_MANIFOLD_SPECIFICATION.md](design-concept/CANONICAL_MANIFOLD_SPECIFICATION.md) · [design-concept/GM-01-PROTOTYPE-EXECUTION-CONTRACT.md](design-concept/GM-01-PROTOTYPE-EXECUTION-CONTRACT.md) · [specs/001-geometric-inference-manifold/spec.md](specs/001-geometric-inference-manifold/spec.md) · [specs/001-geometric-inference-manifold/plan.md](specs/001-geometric-inference-manifold/plan.md) · [specs/001-geometric-inference-manifold/tasks.md](specs/001-geometric-inference-manifold/tasks.md) · [prototype/README.md](prototype/README.md) · [prototype/evidence/EXECUTION_RECEIPT_01.md](prototype/evidence/EXECUTION_RECEIPT_01.md) · [prototype/packed.mjs](prototype/packed.mjs) · [prototype/codec.mjs](prototype/codec.mjs) · [prototype/stream.mjs](prototype/stream.mjs) · [prototype/trained-regression.mjs](prototype/trained-regression.mjs) · [prototype/mac-baseline.py](prototype/mac-baseline.py)

Frozen inspection: `1cdee3a4da1254a1552bcdcd56385b102aa57269` (main). Historical evidence is not a fresh execution or acceptance receipt.


<!-- GI-SYNC-01:PORTFOLIO:v1 -->
## GI-SYNC-01 reconciliation
Preserve original authorship and established contributions. Synchronization supplies source-qualified correspondence, not new theorems or proof of native equivalence.
<!-- GI-SYNC-01:PORTFOLIO:END -->
