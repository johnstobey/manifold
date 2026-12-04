# GM-01 increment 03: native jigsaw and temporal materialization

Actual CPU investigation, no production changes. Original Machine jigsaw implementation recovered from 9c23db4b684c795891dc2a756c827bf910967be0, blob e70cdcfa262546e7ba5f5ad04298d4234cb2ad5d; copied into isolated container and verified using git hash-object before execution. The exact source is included as a test dependency under experiments, not a new implementation of Machine. 256 unique gluing cases, 256 conflicts, 256 missing-coordinate cases, and one odd-cycle counterexample passed. Nonempty pairwise semijoin does not establish global satisfiability; fixed values with consistent complete coverage do glue uniquely. The source's method has thus been executed on neural-shaped tensor patches (not pretrained weights).

The independent temporal lane tested sequential 12x12 integer weight tiles from a temporary file. At dimensions 192, 768, 1536 all output elements equaled the full dense int64 oracle exactly. At 1536 the tile reader consumed all 2,359,296 weight bytes, with 25,968 explicitly accounted active operand/output bytes (roughly 91-fold ratio to weight payload). This is a modeled active buffer subtotal, NOT peak process memory: the harness keeps full dense oracle, and file caching, transient copies, allocator, OS memory and runtime overhead are excluded. This is conventional tiled evaluation aligned with the recovered temporal coordinate concept, not unique geometric innovation. No weight traffic reduction; data residency and data traffic are independent. Timing cannot establish SSD or GPU performance. Test scripts and observed results are provided in experiments.

Attempted real pretrained control: public Karpathy TinyStories 15M checkpoint at pinned Hugging Face revision 58e1696980dcbdf80b2dfe876819104a174f5e78. Both direct download routes failed, one explicitly with DNS resolution failure. No tensor scan occurred. Required 3B/8B/14B/32B/70B real model baselines remain open. No macOS or Metal measurement in this environment.

## Resource sensitivity (decimal GB, 4GB hypothetical weight budget)

| Parameters | Ideal raw 4-bit GB | Maximum bits per weight with 4GB budget | Required reduction from raw 4-bit | Ideal weight streaming at hypothetical 2 GB/s |
|---:|---:|---:|---:|---:|
|3B|1.5|10.667|0%|0.75 s/token|
|8B|4|4|0%|2 s/token|
|14B|7|2.286|42.86%|3.5 s/token|
|32B|16|1|75%|8 s/token|
|70B|35|0.457|88.57%|17.5 s/token|

These are conditional arithmetic, not fit or speed predictions. Streaming times assume reading all weights each token without overlap, cache reuse or sparsity; no compute included. Four-bit data ignores scale metadata and alignment; budget assumes 3GB OS/tools + 1GB runtime/KV, unmeasured. Exact 38/72 byte result for all eligible synthetic blocks would yield 3.694 GB for hypothetical 14B weights only before remaining real metadata and buffers, but eligibility is untested and cannot be asserted for real tensors. No 14B feasibility certificate. To achieve 32B/70B fully resident requires much more than this exact antipodal codec alone or altered resource assumptions. Path C may exceed residency without implying useful speed. Path D could enforce geometric structure by construction, but training and model quality are open.

## Next discriminating experiment

Scan all projection tensors of pinned real checkpoints; enumerate block origin, axis, layout, quantization scales and zero points, compare codec with raw and generic structured compression, count actual encoded bytes and error. No post hoc selection on held-out tensors. Test exact original weight and quantized representations separately. Only implement Metal candidate if substantial end-to-end byte reduction survives complete accounting; test fused kernels against the same model/quantization on the target. Use explicit bounded I/O and allocation measurement for independent streaming. Preserve the separate native architecture and workflow distinction. This is still pre-engineering and not an authorization to activate production.
