# C2 EVIDENCE — H/M BRIDGE (GI-INTEG-82944 W2)

Capability: C2 — wire Harmonic/Meta-Harmonic algorithm output into the engine's
propagation/composition path; end-to-end execution on a small fixture with
input/output digests.

## Construction

- `bindings/lab-c1-labyrinth/src/bin/hm_bridge.rs` (authored): reads canonical
  GI-EXEC-82944 register rows (BIND-V1), per row (1) re-derives the discrete
  execution semantics from first principles and verifies them against the
  recorded register fields, (2) maps the execution state onto the engine's
  continuous input theta_deg = 30*rk3_label + 2.5*subdivision and executes all
  48 engine harmonic algorithms (`HarmonicEngine::compute_all_algorithms`),
  (3) emits combined output rows.
- `bindings/hm-bridge/fixture_INPUT_48.jsonl`: fixture = canonical register
  rows with execution_id ≡ 1 (mod 1728) — one execution per algorithm
  (a = 0..47, all 4 families, d = s = u = 0), extracted from
  `results/bind-v1/EXECUTIONS_82944.jsonl` of the GI-EXEC-82944 package
  materialized from Ravenproofs pinned commit d3a899ad (constituent
  verification: 62/62 SHA256SUMS OK before use).
- `bindings/hm-bridge/INDEPENDENT_CHECKER.py`: shares NO code path with the
  Rust bridge — re-derives discrete semantics and re-implements the engine
  harmonic formula (sin(theta')*cos(12*theta')*phi^((n+1)/12), theta' offset
  by zodiac base angle) in Python stdlib; integer fields exact, floats tol 1e-9.

## Execution results

- Bridge: `hm_bridge fixture_INPUT_48.jsonl fixture_OUTPUT_48.jsonl`
  → rows=48 discrete_ok=48 (all source checks: id_formula, crt_reconstruction,
  antipode_involution, reflection_involution, anchor_equivariance,
  rk3_recovers_subdivision — all true on all rows; all re-derived fields match
  the register record-for-record).
- Independent checker: rows=48 errors=0 → PASS (exit 0).
  Engine harmonic vector verified value-by-value against the independent
  reimplementation for all 48×48 results.

## Digests (SHA-256)

- fixture_INPUT_48.jsonl  e8e5ba6df2d6330ca2d7247dbcbf94487f7813a734c514155d2bc05807fbbf26
- fixture_OUTPUT_48.jsonl 9fb2ffcaa17cef5b6dce0e231ef48826d0e26c3a65797fab43addf41e1003a70
- INDEPENDENT_CHECKER.py  dd775786336199ab8a8e5a0261f15f82c7e76ca84eb307f31bafdbc4d0b9d8fc
- hm_bridge.rs (see commit blob; cargo build --locked exit 0)

## Provenance

- Package: research/UJMF-DR-01/GI-EXEC-82944/ @ Ravenproofs d3a899ad0b3e2fd4cb984f442008472efe38b327
  (package SHA256SUMS blob 799e4390...; 62/62 constituents verified OK).
- Engine: vendored 45_avx512_harmonic_engine.rs (byte-identical, VENDORED_SOURCES.md).
- No network, no randomness, no timestamps in execution.

## Correction during construction

First bridge build mismatched 24/48 rows: register stores relationship/coordinate
lists per-position in position order with duplicates (execute.py source
semantics); initial bridge had sorted+deduped them. Fixed to match source
semantics exactly; 48/48 after fix. Deviation was in the authored bridge only —
vendored sources untouched.
