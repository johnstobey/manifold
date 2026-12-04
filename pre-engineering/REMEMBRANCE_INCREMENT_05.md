# GM-01 increment 05 — exact residual entropy control

Parent 33c1004fe70a9af13b0e299e620d038ffe8ec5c2. Same trained TinyStories-260K row-int8 tensor source and shape as increment 04 ([pinned weights](https://github.com/maddiedreese/cc-storytime/blob/9f8d44f978f3d57b0fcc6ed52c53babfddc4e88f/hooks/weights.ts), blob 17376eba78653ee2cc3fa1ebbf5ec5deb9c0e51a). Tested a materially different question: can the recovered antipodal pairing improve entropy coding even when equality is rare? For each full 12x12 block, preserve upper coefficients a and replace each antipodally paired lower b with reversible residue (b-a+128) mod 256; invert by (residue+a-128) mod 256. Tails untouched. This is a new candidate lifting transform using the native half-turn, not a historically recovered neural codec.

Compared raw codes, ordinary Huffman on raw codes, same Huffman on transformed codes, and separate Huffman streams for upper/residual/tail. All streams actually packed and decoded, exact q8 equality checked for all 8 matrix families (24 checks). The deterministic Huffman format includes 1024 bytes of frequency-table metadata per stream and padded bit payload; split includes 8 bytes of framing. Adaptive mode includes one tag per matrix family. Existing scales, norms and header retained (16892 bytes); known tensor shapes and layout are unchanged. No full model container assembled.

| Code representation | Total bytes |
|---|---:|
| Raw | 259328 |
| Ordinary Huffman | 253373 |
| Antipodal residual Huffman | 266286 |
| Split residual Huffman | 274111 |
| Adaptive minimum | 252155 |

The residual coding comparison is against identical entropy machinery, not just an uncompressed baseline. The measured result determines whether this specific fixed coordinate pairing supplies any incremental gain. It does not establish model-speed or memory gains: a sequential entropy stream must be decoded or indexed before random access, and index/buffer costs must be included in future design. Ordinary entropy compression and arithmetic transforms are not independently novel. No general claim for pretrained weights outside this checkpoint. Exact recovery preserves the existing quantized model; no new claim of FP fidelity.

Reproduce with node pre-engineering/experiments/residual-entropy.mjs /path/to/pinned/weights.ts. V8 execution used identical function body without Node wrapper. Full Article 0, actual Mac benchmarks, 3B–70B checkpoints, GPU and EDP remain open. No production changes.
