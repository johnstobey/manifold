# GM-01-PRE-EXEC-01 — Native inference

2026-12-04 | Partial research increment; not production acceptance, constitutional amendment or independent verification.

For C[i,j]=g[(j−i) mod12], (Cx)[i]=Σ_d g[d]x[(i+d) mod12]. This follows by bijective reindexing of the dot product; E correction adds Σ_j E[i,j]x[j]. The candidate direct evaluator requires no dense C materialization. A direct 12-shift sum still has 144 multiply-adds per block; speed improvement is not established. FFT or CRT factorization is optional and must beat optimized kernels. RMSNorm, SiLU, softmax and actual RoPE remain ordinary operations until commuting transport is demonstrated. Float results can vary by accumulation order; compare tolerances and logits. Native RUK/RMS typed geometry remains controlling, candidate neural tensor transport unresolved.

## Increment 04 — trained-weight control

[Actual trained tensor experiment](REMEMBRANCE_INCREMENT_04.md): 1610 full blocks scanned across all matrix families in third-party row-int8 TinyStories-260K. Q8 0, diagnostic Q4 0 beneficial blocks; total payload delta 1610/1610 bytes respectively. Exact reconstructed CPU logits 64/64; nearest antipodal projected logits top-1 agreement 0/64. Fixed contiguous antipodal codec is not beneficial on this control. Do not extrapolate to large models. No target hardware or quality certification; full source and production gates remain open.
