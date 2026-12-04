# GM-01 increment 04 — first actual trained tensor control

Parent c732bf342e3b1c243ab93aaaf56223b0bc5e1468. Actual pretrained TinyStories-260K quantized checkpoint recovered through [public Git source](https://github.com/maddiedreese/cc-storytime/blob/9f8d44f978f3d57b0fcc6ed52c53babfddc4e88f/hooks/weights.ts), blob 17376eba78653ee2cc3fa1ebbf5ec5deb9c0e51a, packing procedure [pack.py](https://github.com/maddiedreese/cc-storytime/blob/9f8d44f978f3d57b0fcc6ed52c53babfddc4e88f/tools/pack.py). Source describes int8 per-row symmetric quantization of Karpathy TinyStories-260K; original FP weights were not independently obtained or authenticated. This is a bounded Llama-family trained control, not a substitute for the requested large models.

Parsed all eight matrix families including tied embedding/output, five layers, 64 width, 172 hidden, eight attention heads/four KV heads, vocab512; 259328 matrix codes, 16892 bytes of scales/norms/header. 1610 disjoint within-layer 12x12 blocks, 231840 coefficients covered and 27488 tail coefficients retained raw. Applied the actual increment-02 antipodal pairing and record-size eligibility, with original row scales retained. No coordinate permutation fitted. Exact q8 wire records were decoded and all dequantized Float32 coefficients matched bitwise. Q4 diagnostic is requantization of Q8 codes, not a production GGUF format.

| Metric | Measured |
|---|---:|
| q8 blocks selected | 0/1610 |
| q4 blocks selected | 0/1610 |
| q8 payload delta incl tags/residuals | 1610 bytes |
| q4 payload delta incl tags/residuals | 1610 bytes |
| exact dequantized antipodal pairs | 3/115920 |
| nearest equivariant projection relative Frobenius error (whole matrix weights) | 0.6738359663545207 |
| exact reconstruction forward steps with bitwise identical logits | 64/64 |
| approximate projection top-1 agreement | 0/64 |
| approximate projection relative logit L2 error | 0.9385206340968079 |
| maximum absolute logit error | 18.131017684936523 |

The nearest commuting projection is (W+PWP)/2 per complete block; P is the antipodal permutation. Orthogonal projection in Frobenius norm because P is orthogonal and involutive. This preserves the group constraint, not model quality. Exact q8 fallback has no reduction; entire-matrix raw mode avoids per-tile tag overhead. The tested fixed pairing is not an effective compression method for this particular trained model. No general impossibility of geometry-aligned training, learned basis, other structures or bounded temporal execution follows. Do not accelerate a failed representation on Metal. Next investigate held-out, globally consistent basis or structured training; count all basis/scale/residual overhead and preserve nonlinear interlayer semantics. Path C remains independent.

Reproduce: download exact pinned weights.ts and run node pre-engineering/experiments/real-weight-survey.mjs /path/to/weights.ts. Execution here used V8 function with Node file/console wrapper omitted; same survey body. Full independent CPU forward implements RMSNorm, RoPE, GQA, softmax, SwiGLU, residual and tied logits; same forward used for reconstructed and baseline weights. Teacher-forced fixed token IDs (4x16), no text quality, independent runtime comparison, GPU, memory measurement or 3B–70B data. Exact reconstruction is not direct fused inference. No change to production engine. EDP sealing and full corpus closure still open.
