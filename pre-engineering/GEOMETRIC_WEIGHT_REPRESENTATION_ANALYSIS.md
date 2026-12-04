# GM-01-PRE-EXEC-01 — Weight representation

2026-12-04 | Partial research increment; not production acceptance, constitutional amendment or independent verification.

Candidate 12×12 signed-nibble block: 12 generators by angular displacement, exact sparse residual records (index and value), or raw fallback. Mode byte + 6 packed generator bytes + 2 bytes per residual; raw mode 73 bytes including 72-byte payload. This is a modeled wire count (not a tested serializer). A 12×12 circulant family has 12 independent values rather than 144. For arbitrary matrices the residual may be dense. Positive/negative controls in experiments/ring-matvec.mjs. Further test pretrained tensors per layer; fit on training partition only for approximation; evaluate held-out prompts. Compare packed GGUF with actual scales, metadata, tensor alignment and indexes; compare low-rank, block circulant, quantization and generic codecs. Do not extrapolate synthetic savings.

## Increment 04 — trained-weight control

[Actual trained tensor experiment](REMEMBRANCE_INCREMENT_04.md): 1610 full blocks scanned across all matrix families in third-party row-int8 TinyStories-260K. Q8 0, diagnostic Q4 0 beneficial blocks; total payload delta 1610/1610 bytes respectively. Exact reconstructed CPU logits 64/64; nearest antipodal projected logits top-1 agreement 0/64. Fixed contiguous antipodal codec is not beneficial on this control. Do not extrapolate to large models. No target hardware or quality certification; full source and production gates remain open.
