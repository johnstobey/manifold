# TDE_COVERAGE_MAP.md — ujmf_v1 implementation vs UJMF-16 + TDE-12 inventory

**Sources:** ujmf_v1/ extracted from Ravenproofs d3a899ad (sha256s in TDE_RECEIPT.md UT1).
**Test evidence:** `python3 -m pytest ujmf_v1/test_ujmf.py -q` → **32 passed in 0.04s, exit 0**;
`python3 ujmf_v1/test_ujmf.py` → **Ran 32 tests ... OK, exit 0**. Matches spec A.6 recorded
"32 passing tests" (UJMF-16.txt L515).

## A. SIXTEEN METHODS — ALL PRESENT (methods.py)

| Method | Function | methods.py line |
|---|---|---|
| JM | `jm(ctx)` | L62 |
| RJM | `rjm(ctx)` | L121 |
| CRJM | `crjm(ctx)` | L195 |
| RCJM-SSA | `rcjm_ssa(ctx)` | L274 |
| RCJ | `rcj(ctx)` | L344 |
| RDC-2R | `rdc_2r(ctx)` | L410 |
| GJM | `gjm(ctx)` | L479 |
| AJC | `ajc(ctx)` | L539 |
| CIJ | `cij(ctx)` | L598 |
| IRJ | `irj(ctx)` | L670 |
| IJM | `ijm(ctx)` | L725 |
| CJM | `cjm(ctx)` | L786 |
| AdJM | `adjm(ctx)` | L831 |
| RGCJ | `rgcj(ctx)` | L903 |
| DLJ | `dlj(ctx)` | L948 |
| LEJ | `lej(ctx)` | L1005 |

Helpers: `_resolve_gap` L38, `_gap_for_var` L51, `_constraint_signature` L190, `_chronology_nodes` L393.

## B. ENGINE CYCLE + DISPATCH (engine.py)

- §IV cycle implemented verbatim: `CYCLE_STEPS = ["RECOGNIZE","RELATE","RECONSTRUCT","PROPAGATE","INVERT","CHALLENGE","COMPRESS","TEST","REITERATE"]` (L24–25); `Engine.cycle()` L117; meaningful-change gate on REITERATE (L166–172, L201).
- Dispatch map (L147–151): RECONSTRUCT→[JM, GJM, AJC, IRJ, RCJ, RDC-2R, DLJ, CIJ]; PROPAGATE→[RJM, RGCJ]; INVERT→[IJM]; CHALLENGE→[CJM, AdJM, RCJM-SSA]; COMPRESS→[CRJM, LEJ]. All 16 methods dispatched.
- `evaluate_culmination()` L210 (§VII dispositions); `report()` L256 (§VIII 9-section format); `run(max_cycles, pathway)` L182.

## C. TYPED CARRIERS

- graph.py: `Tier`(L17), `Kind`(L30), `EdgeType`(L45), `Node`(L61), `Edge`(L76), `Finding`(L89), `RelationalGraph`(L108) — the §I.3 "typed relational structure".
- z12.py: `Constraint`(L16), `DomainState`(L35), `FiniteDomain`(L52) — Z/nZ arithmetic carrier (generalizes the spec's e=k mod4 / m=k mod3 → k=(9e+4m) mod12 example).

## D. CLI ENTRYPOINTS (__main__.py) — help probe only, exit 0

`python3 -m ujmf_v1 --help` → subcommands `chain` (benchmark affine constraint chain, `--n --mod --seed --anchor`), `run SPEC.json` (JSON investigation spec: objective/modulus/variables/constraints/gaps/evidence/pathway/cycles; `--state`), `report STATE.json`. Pathway key format in spec: `"A_discovery"`.

Note: `python3 ujmf_v1/__main__.py` directly FAILS (relative import, `python3 -m ujmf_v1` from parent is the correct invocation).

## E. TWELVE TDE CAPABILITIES — named operations

| Capability | Status | Evidence |
|---|---|---|
| TDE-01 FRAME | ABSENT as named op | no frame/adapter functions |
| TDE-02 CLASSIFY | PARTIAL (indirect) | node `Tier`/`Kind` typing (graph.py L17/L30); no elemental/modal classifier |
| TDE-03 RECONSTRUCT | PRESENT (indirect) | JM/GJM/AJC dispatch + Z/nZ constraint intersection |
| TDE-04 BALANCE | ABSENT | no triple/symmetry functions |
| TDE-05 QUANTIFY | PARTIAL | frontier/worklist counts only (engine L123); no null-space enumeration, no SCQ (B.2) implementation |
| TDE-06 OBSERVE | PARTIAL | evidence ingestion in RELATE step (engine L127–142); no denominators/rates |
| TDE-07 CONTRAST | ABSENT | no ablation/control machinery |
| TDE-08 MULTISCALE | ABSENT | no 12×12 subdivision/depth extension |
| TDE-09 TRANSPORT | ABSENT | no frame translation/pattern transport |
| TDE-10 GENERATOR | PARTIAL | CRJM compression exists; no explicit relation-preserving map derivation |
| TDE-11 INTERVENE | ABSENT | no intervention/do-operator model |
| TDE-12 CHALLENGE | PRESENT (indirect) | CJM/AdJM/RCJM-SSA dispatch |

Scope guard honored: spec L647 declares TDE-01..12 "provisional architectural capabilities, not a replacement for UJMF-16" — absence of named ops is consistent with the prototype's declared scope ("bounded semantic scaffolding", L515).

## F. FRONTIER FOR W3 (recursive composition lane)

Reusable now: typed graph + Z/nZ carrier + all-16 method dispatch + cycle machinery + culmination reporting — W3 should compose ON this engine (`engine.run(pathway=...)`), not beside it.
Missing for full TDE scope (Appendix B.8 pipeline): frame adapters, SCQ quantification, alternative-generator evaluation, experiment selection, intervention/control, compression-to-generator persistence, evidence-bearing typed outputs per result class.
