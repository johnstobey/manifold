# C1 EVIDENCE — Labyrinth binding (GI-INTEG-82944 W2)

Date: 2026-12-13 (America/Chicago). Worker: goose-ai (W2 attempt 2).
Branch: agent/GI-INTEG-82944-W2, base ac908a0e.

## Vendored sources — byte-identity re-verified this turn

Source of record: /Users/johntobey/RVC-WORKERS/RUK-RES-03/Machine/dual-ring-research/specification/system-audit-2026.02.13/recovered/
All four vendored modules IDENTICAL (shasum -a 256 match):

- src/dewey_parser.rs          = 03cd1b00fa0e9797963ba31c2edaa74dbdac8e80db02128bcd90ba286bcad634  (37_dewey_parser.rs)
- src/avx512_harmonic_engine.rs = 8ddcef96e7ab4c7285d00cd7dad8ec39adc2754df9464f2b170ad006f9b329e5  (45_avx512_harmonic_engine.rs)
- src/geometric_lexicon.rs     = e4574274e45e9e92317e3d1c7db661ee4d0ecb75808b4bd25d39cd7b2c7d8a0b  (35_geometric_lexicon.rs)
- src/labyrinth.rs             = 06ebfee2e9a8697bea4f60a8db5eb8277ca48d6540653dc809023b11b20a416b  (36_labyrinth.rs)

Authored files (this lane only): src/lib.rs, src/bin/labyrinth-cli.rs, Cargo.toml, Cargo.lock, .gitignore.

## Compile + test

- `cargo build --locked` (CARGO_TARGET_DIR=<worktree>/target): Finished dev profile, exit 0. One benign warning (ambiguous glob re-export `ZODIAC_COUNT` lib.rs:22) — resolution deterministic at use sites; vendored files untouched.
- Attempt-1 blocker resolved: 3× E0061 at src/bin/labyrinth-cli.rs (authored file) — `Labyrinth::resolve` is a method `(degrees: f64, precision: PrecisionLevel)`, and `GeometricIdentity` has no `word_count` field. Fixed in the authored CLI only; vendored modules unmodified.

## Embedded self-test result — 49 passed / 13 FAILED (recorded, not forced)

13 failures ALL inside vendored `#[cfg(test)]` code:
- 12× dewey_parser tests: the file's own `VALID_TEST_CODE` constant is 91 chars / 30 fields, while the same file sets `DEWEY_CODE_LENGTH = 89` (dewey_parser.rs:25). Verified by direct count (python3): chars=91, fields=30. Consequences: `test_parse_valid_code` fails the length gate (InvalidLength 91≠89), and `test_reject_invalid_authority` fails because parse rejects on LENGTH before reaching the authority field. Symmetry of the two failure classes confirms the constant mismatch is the cause.
- 1× geometric_lexicon::test_from_english_roundtrip: parse-back of a generated Dewey code fails through the same 89-vs-91 inconsistency.
- DISPOSITION: source-internal defect in the registry file of record (37_dewey_parser.rs). Vendored bytes unmodified per capability contract. Compiled binding remains valid: 49/62 embedded tests pass, and every public API surface executes (below). This finding is NEW evidence about the source of record; supervisor may route a registry amendment upstream.

## Executed API surface (actual outputs, no hardcoded constants)

- resolve fire        → {"word":"fire","sign_index":0,"angle":0,"element":Fire,"quality":Cardinal}
- resolve reform      → {"word":"reform","sign_index":10,"angle":310,"element":Air,"quality":Fixed}
- sentence            → {"text":"fire binds the reform square","angle":335.77477217981095,"magnitude":0.8091864249909588,"sign_index":11,"element":Water,"quality":Mutable,"word_count":5}
- passage             → {"text":"Constitutional law binds all participants","angle":359.3274312095486,"sign_index":11,"element":Water,"quality":Mutable,"coherence":1,"harmonic_signature":[56,153,255],"base_12_coords":"3A","harmonic_layer":3}
- reiterate 137.5     → {"degrees":137.5,"precision":Sign,"converged":true,"iterations":23,"final_sign":4,"net_atp":79,"cipher_address":137}
- selftest            → {"resolve_word_sign":0,"resolve_word_element":Fire,"harmonic_results":48,"reiterate_converged":true,"reiterate_iterations":23,"reiterate_final_sign":0}

`harmonic_results: 48` — HarmonicEngine::compute_all_algorithms exposes all 48 H/M algorithms; this is the C2 bridge input surface.

## Artifact digests (authored files)

- Cargo.toml        2094c82a54c2b1751786079f2fef9ae20e43479d5678ffbf20b5883cacc5aaae
- Cargo.lock        4e1928c9d72e394c4d999811c93c493c296e5a420226b06cc809a84238eb5609
- src/lib.rs        f50d6e738265ce61084f5d682bc597f0758989f3f9933059e2619985cdcf67aa
- src/bin/labyrinth-cli.rs 696d98afbd51ae263945a874c758cbb914d3c689b8d1b3696e6f699638bad7d0

Vendored digests = source-of-record digests (identical, above).
