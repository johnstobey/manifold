# GM-01-PRE-EXEC-01 — Compression and reconstruction

2026-12-04 | Partial research increment; not production acceptance, constitutional amendment or independent verification.

4-bit raw payloads (decimal GB): 3B=1.5, 8B=4, 14B=7, 32B=16, 70B=35. Actual files include quantization overhead and unquantized tensors. With hypothetical 4GB weight budget, required ratios vs raw are 0.375,1,1.75,4,8.75 respectively. Pigeonhole: 2^576 possible 144-nibble blocks; cannot losslessly encode all with fewer than 576 fixed bits. A variable-length codec must permit noncompressed/expanded blocks. Geometry produces compression only when actual structure reduces description length. Exact residual fallback is mandatory. On SSD, dense full-weight streaming lower bound per token approximately bytes read / measured sustained bandwidth; storage mapping does not remove data movement. No full model class certified.

## Increment 04 — trained-weight control

[Actual trained tensor experiment](REMEMBRANCE_INCREMENT_04.md): 1610 full blocks scanned across all matrix families in third-party row-int8 TinyStories-260K. Q8 0, diagnostic Q4 0 beneficial blocks; total payload delta 1610/1610 bytes respectively. Exact reconstructed CPU logits 64/64; nearest antipodal projected logits top-1 agreement 0/64. Fixed contiguous antipodal codec is not beneficial on this control. Do not extrapolate to large models. No target hardware or quality certification; full source and production gates remain open.

## Increment 05 — entropy control

[Exact residual entropy comparison](REMEMBRANCE_INCREMENT_05.md): raw 259328, ordinary Huffman 253373, antipodal residual Huffman 266286, split residual Huffman 274111 bytes; all 24 bitstream checks passed. No new hardware or model quality certification.
