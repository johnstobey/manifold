# Benchmarks

Reported Linux prototype: 128/128 identical logit vectors; 72/144 products in structured integer case, 73 with residual. Trained workload: 287,205 bytes vs 273,376 raw code/scale bytes, 5.06% larger; no compression benefit. Compare on identical trained weights, precision, prompts and quality with optimized conventional inference, measuring tokens/s, peak unified memory, swap and latency. No 8 GB target, GPU or production advantage measured.

[design-concept/CANONICAL_MANIFOLD_SPECIFICATION.md](design-concept/CANONICAL_MANIFOLD_SPECIFICATION.md) · [design-concept/GM-01-PROTOTYPE-EXECUTION-CONTRACT.md](design-concept/GM-01-PROTOTYPE-EXECUTION-CONTRACT.md) · [specs/001-geometric-inference-manifold/spec.md](specs/001-geometric-inference-manifold/spec.md) · [specs/001-geometric-inference-manifold/plan.md](specs/001-geometric-inference-manifold/plan.md) · [specs/001-geometric-inference-manifold/tasks.md](specs/001-geometric-inference-manifold/tasks.md) · [prototype/README.md](prototype/README.md) · [prototype/evidence/EXECUTION_RECEIPT_01.md](prototype/evidence/EXECUTION_RECEIPT_01.md) · [prototype/packed.mjs](prototype/packed.mjs) · [prototype/codec.mjs](prototype/codec.mjs) · [prototype/stream.mjs](prototype/stream.mjs) · [prototype/trained-regression.mjs](prototype/trained-regression.mjs) · [prototype/mac-baseline.py](prototype/mac-baseline.py)

Frozen inspection: `1cdee3a4da1254a1552bcdcd56385b102aa57269` (main). Historical evidence is not a fresh execution or acceptance receipt.


<!-- GI-SYNC-01:PORTFOLIO:v1 -->
## GI-SYNC-01 reconciliation
No new local throughput, latency or performance measurement is asserted. Population coverage is not performance.
<!-- GI-SYNC-01:PORTFOLIO:END -->
