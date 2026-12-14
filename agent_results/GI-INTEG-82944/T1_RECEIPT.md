# GI-INTEG-82944 — W1 T1 RECEIPT (RAV-98 execution lane, step 1)

Date: 2026-12-13 (America/Chicago). Worker: goose (W1). Timebox 240 min from ~18:18.
Status: **ENGINEERING_COMPLETE for T1 scope** (T1.1–T1.5 executed; no conserved work redone). Items inside are EVIDENCE_ABSENT or DISPOSITION_REQUIRED as marked; none fabricated.

Zero-step reads completed before any action: CONTRACT.md, DIRECTIVE-REVISED.md (superseding addendum honored: 165,888 binding-qualified check added; TDE/ujmf_v1 lane NOT touched — parallel worker owns it), P2_RECEIPT.md (P2R3 frontier), RAV98_P00-P07.md, manifold-github agent/GI-PROSE-INTEG-01-P2 @ ac908a0e P2_EXECUTION_RECEIPT.md, Ravenproofs d3a899ad CONFLICT.md, CONSERVED_ACCOMPLISHMENTS.json, dispatch_gate.py FORBIDDEN list (complied: no Linear state transitions, no force-push, no semantic-classifier substitution, no PR#89 merge).

## T1.1 GI-EXEC-82944 package verification — PRESENT (verified)

- Transport: `git archive d3a899ad0b3e2fd4cb984f442008472efe38b327` from local Ravenproofs (origin/main == d3a899ad, local == remote tip); extracted to /tmp/gi-integ-t1/research/UJMF-DR-01/GI-EXEC-82944 (246 MB). Ravenproofs untouched (read-only archive).
- SHA256SUMS: **62/62 files verified OK** (`shasum -a 256 -c`), zero mismatches, zero missing.
- §IV catalogue (present/missing with provenance; all paths under package root):
  - 48 Harmonic/Meta-Harmonic algorithms: PRESENT — results/bind-{v1,v1d}/ALGORITHMS_48.json (48 each), source/ALGORITHMS_48.json.
  - 144-position lattice: PRESENT — LATTICE_144.json len=144 (both bindings + source/).
  - 12 angular transformations: PRESENT — ANGLES_12.json (12) both bindings + source/.
  - 82,944 execution indices: PRESENT — EXECUTIONS_82944.jsonl (82,944 lines) + .csv per binding; EXECUTION_INDEX_82944.jsonl in source/.
  - **Both bindings / 165,888 binding-qualified executions (addendum check): VERIFIED** — independent recount: bind-v1 82,944 records, unique ids 82,944, missing-in-range 0, dup 0, algs 48, angular 12, wrong-binding-tag 0; bind-v1d identical. 82,944×2 = 165,888 confirmed at file level; package verification receipts independently confirm: VERIFICATION_RESULTS.BIND-V1.json and .BIND-V1D.json status PASS, 32 assertions, 0 failures, **matrix_cell_retrievals = 165,888 per binding**; REPRODUCIBILITY.json byte_identical=true both bindings.
  - Integrated + constituent matrices: PRESENT — H_ANGULAR/H_POSITIONAL/M_SQUARE/M_TRIANGULAR 144×144 ×4 per binding + INTEGRATED_MATRIX_576x144.json (dict: binding/cells/col_index/cols/name/register).
  - RK-3 projection/reconstruction: PRESENT — RK3_PROJECTION_144.json (144) per binding; Lean `rk3 (s u : Nat) := (7 + 12 - s % 12 + u % 12) % 12` in verification/lean/GIExec82944.lean; RK3 constituent op in every execution record.
  - Formal proofs: PRESENT (computational) — verification/lean/GIExec82944.lean, header: imports verified Tobey library (Machine/formal, Lean 4.14.0, no Mathlib), every statement closed by `decide`; recovered CRT theorems named (Tobey.crt_left_inverse/right_inverse/injective). Zero actual `sorry` terms (single grep hit is the docstring line "no Mathlib, no sorry"). EXECUTION_RECEIPT deviation #3 stands: original Lean theorem-name/source-pin hunt in searched repos had failed; this Lean file is the package's own verification layer. No full standalone Lean proof tree shipped.
  - Lossless retrieval: PRESENT — RECORD_INDEX.json (82,944 [id, offset, length, record_sha256] rows) per binding; verify.py cell retrievals 165,888 PASS per binding.
  - Binding architecture: BINDING_V1.md + COMPARE_BINDINGS_OUTPUT.txt (BIND-V1 vs BIND-V1D comparison; COMPARISON_BIND-V1_vs_BIND-V1D.json).
  - CONFLICT.md (verbatim read): RESOLVED for dev/verification under owner option A (BIND-V1) per PR #95 directive; residual, not hidden: (a) subdivision u does not affect terminal state under BIND-V1 (BIND-V2 requires new source), (b) Lessons 18/21 not in EDP-01 frozen register — gate HOLD, registration is owner/supervisor action, (c) canonical TDE destination research/UJMF-DR-01/ placement needs owner action, (d) naming: packet ships EXECUTION_INDEX_82944.jsonl + JIGSAW_12.json (source/) vs produced EXECUTIONS_82944.jsonl/.csv + JIGSAW_RECONSTRUCTION_12.json. Per addendum §VII: recorded, not stopped on; **DISPOSITION_REQUIRED: none blocking** (residuals are owner actions already documented in CONFLICT.md).
  - Package ZIP sha (receipt-declared): 5486120d915c9cdd…14910 (receipt table); source/GI-82944-data-packet.zip present in SHA256SUMS (verified OK).

## T1.2 Production corpus verification — PASS (actual execution)

- corpus.omni: /Users/johntobey/emlr-rvc01/native/corpus.omni — 332,984,613 B, sha256 prefix **8bb80a453921b4ca** (matches expected 8bb80a45…). (Not at corpus/ path; native/ path located by search.)
- emlr-omni: built `cargo build --locked --release` at /Users/johntobey/emlr-rvc01/impl/emlr-omni (binary emlr-omni; warnings only). Executed: `emlr-omni corpus-verify <corpus>` → **EXIT=0, PASS**; census: forms=**184,647** (expected match), annotations=232,202, synsets=107,535, memberships=185,181, edges=131,122, oewn_forms=128,063, morphology=7,066, ext_groups=228, source_docs=53, dup_keys_ext_groups=0.
- LEXICAL_RELATIONS.json: /Users/johntobey/emlr-rvc01/corpus/LEXICAL_RELATIONS.json — **1,776,283 B, sha256 prefix cdaa53455cbf7414** (matches expected cdaa5345). Measured exact counts: synset_groups = **228** EXACT_SHARED_EXTERNAL_SYNSET_ID, morphology = **7,066** ATTESTED_REVERSIBLE_INFLECTION_CANDIDATE → total **7,294 relations**.
- **Discrepancy verbatim, no massaging:** contract §V.2 states "7,293 relational configurations"; measured file total is 228 + 7,066 = **7,294**. Delta = +1. Recorded as fact per worker order ("report the exact measured numbers and the discrepancy verbatim"). Supervisor/owner disposition per addendum §VII — this does not block any W1 scope.

## T1.3 Native runtime state — CONFIRMED + mismatch cause diagnosed

- Source of record used: /Users/johntobey/RVC-WORKERS/RUK-RES-03/Machine/dual-ring-research/codex/rust-runtime (Machine pin tree). Note: manifold-github branch has NO artifacts/recovered/ path; it does contain **untracked** .execution/RAV98/Machine-runtime-pinned/tobey-recursive-integration/driver/Cargo.toml (pre-existing, untouched).
- `cargo test --locked` (cached target /private/tmp/gi-prose-p2-target): **13 passed; 0 failed** (rustc 1.96.0 ac68faa20 2026-05-25). Re-confirms P2R3.
- Binary digest mismatch investigation (no force-match attempted): fresh `cargo build --locked` into NEW target dir /private/tmp/gi-integ-t1-target → binary sha256 prefix **d22d21bb01de9973**. Three digests now on record for identical source: recorded **bbb428ab…** (P2R3-observed expectation), P2R3's **acd384c2…** (target dir since purged from /private/tmp — shasum: no such file), fresh **d22d21bb…**. **Finding: debug binary digest is build-path-dependent** (cargo embeds absolute paths in DWARF/panic metadata; different CARGO_TARGET_DIR ⇒ different hash). Digest is therefore not a stable identity artifact for this crate; the verified gate is source-pin + behavioral equivalence (13/13). Recorded; no match forced.

## T1.4 GAP_CENSUS vs CONTRACT §V (W2 dispatch input)

| Row | Landed evidence (commit/receipt/digest) | Missing |
|---|---|---|
| §V.1 recover+verify latest composition engine | GI-EXEC-82944 package verified 62/62 this turn (Ravenproofs d3a899ad); P2R3 receipt ac908a0e | EXT-004 terminal ZIP SHA 564e15fd… EVIDENCE_ABSENT (bounded searches; not in tracked history) |
| §V.2 corpus 184,647 + 7,293 rel configs | corpus-verify EXIT=0 PASS forms=184,647 (this turn); LEXICAL_RELATIONS 228+7,066=7,294 sha cdaa5345 | 7,294 vs 7,293 count reconciliation (DISPOSITION); P02 Manifold harness inputs (S0_LATTICE.jsonl 959bd94b, RELATIONAL_CONFIGS.jsonl a5cdd8bd @523856f) absent from checkout |
| §V.3 native geometric operator integration | Rust 13/13 tests PASS (Machine runtime, --locked) | Labyrinth/RMS→engine binding; full dispatch/corpus parity; 36 reflection residual cases in Rust |
| §V.4 recursive composition (doc/section/para/prop) | none landed | P04: pre-generation typed graph, constrained generation, witness validation — not executed |
| §V.5 structural embodiment + self-verifying prose | none landed | P04 predicates |
| §V.6 Labyrinth + Unified Form integration | none landed | P03/P05 adapters; Unified Form materials not inventoried this turn |
| §V.7 lossless encode/reconstruct/verify | Package-level: RECORD_INDEX + verify.py 165,888 retrievals PASS; reproducibility byte-identical ×2 | Manifold engine codec roundtrips (E(T(x))=G(E(x)), UTF-8 inverse) |
| §V.8 portable package + public interface | none landed | P05 release archive, ABI matrix, open_engine API |
| §V.9 demos + negative controls + geometry-disabled | package negative-control lineage only (BIND-V1 vs V1D comparison) | P06 §IX demo, CT01–CT11 (TEST_MATRIX UNRESOLVED), fresh-agent demo, independent acceptance |
| §V.10 resolve remaining RAV-98 | this receipt + GAP_TABLE | P07 FR/AC/T01–09/E01–05 mapping closure |
| MISSING_BINDINGS: Labyrinth 35/36 compile+bind | none this turn | unchanged |
| H/M→engine bridge | none this turn | unchanged |
| codec roundtrips | none this turn | unchanged |
| SR-CONTEXT adapter | none this turn | CT01–CT11 UNRESOLVED per TEST_MATRIX |
| binary digest mismatch | **DIAGNOSED this turn** (path-dependence; behavioral gate verified) | adopt behavioral/digest-policy disposition in acceptance criteria |
| v12 ops | none this turn | CODEX_V12 blob ccdee2c6 recovered (P2R3 artifacts) but ops not bound |
| semantic-witness conformance | none this turn | unchanged |

## T1.5 Transport + frontier handoff

- Transport used: **all local-filesystem** (git archive from local Ravenproofs; cargo local). No network artifact produced by W1; no DNS dependency exercised.
- Linear: untouched (per order; supervisor owns RAV-98 this cycle). No state transitions.
- Conserved accomplishments consumed (not redone): census/RMS-suite/RECA/governance/13-tests cited from CONSERVED_ACCOMPLISHMENTS.json + P2R3; only cheap re-confirmation of 13/13 executed per order T1.3.
- Exclusions honored: /Users/johntobey/manifold (empty) untouched; edp01/, review_inbox/, other lanes' branches untouched; TDE/ujmf_v1 lane not entered (parallel worker).
- Disk at receipt time: ≥19 GiB free (above 5 GiB floor).

**Frontier for W2:** (1) P02 harness inputs — materialize S0_LATTICE.jsonl + RELATIONAL_CONFIGS.jsonl from Ravenproofs agent_results/GI-DICTPOP-01/direct @523856f into engine harness; resolve 7,294-vs-7,293 disposition first (supervisor). (2) P03 bindings — Labyrinth/RMS registry bind + 36 reflection cases using Machine runtime (behavioral gate; digest path-dependence now documented). (3) Package already satisfies corpus+operator evidence layers; P04–P06 remain the gap mass. (4) CONFLICT.md residual owner actions (EDP register L18/L21; TDE placement) pending supervisor/owner, not W2 blockers.

— W1, end of receipt.
