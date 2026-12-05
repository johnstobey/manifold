# Derivations and proof obligations
1. CRT bijection: h mod4=e, h mod3=m; 9e+4m satisfies both and uniqueness modulo12. Four triangles and three squares intersect at unique h.
2. Recursive path: induction on depth establishes 144^d potential paths; append/delete are inverses for nonroot with last cell preserved. Base-144 serialization plus length is injective; without length root and zero-digit paths collide. Uniform coordinate transforms commute with prefix projection. 998 tested assertions; proof applies to finite arbitrary depth.
3. Antipodal commuting block: J swaps halves, so JW=WJ iff diagonal blocks equal and off-diagonal blocks equal. Sum/difference diagonalizes J. No guarantee for arbitrary learned W.
4. GQA transport: compatible permutations preserve head-to-KV mapping, RoPE per head and dot products; concatenation permutation is canceled by output columns. In exact real arithmetic; actual finite precision tested on one model.
5. Stable online attention: induct on prefix: m=max scores, l=Σ exp(s-m), a=Σ exp(s-m)v; update rescales previous sum. Result softmax-weighted value. Does not eliminate necessary information.
6. Counting obstruction: injective encoding of every n-bit input into strings shorter than n bits impossible (2^n vs 2^n−1); geometry can exploit redundancy or constrain training, not create missing arbitrary learned data.
Open proof/measurement: learned admissible charts beyond permutations; full native operator mapping including roles Y/Z; quantitative original geometry; FP/GPU error, model quality and actual resource reduction.
