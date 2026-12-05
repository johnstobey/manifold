---
description: "Dependency-ordered engineering of Labyrinth and reversible translation before Recursiverse"
---
# Tasks: Labyrinth → Lossless Translation → Recursiverse
**Input**: spec.md, plan.md, research.md, data-model.md, contracts/native-handoffs.md, source-lock.json.
**Status**: all implementation tasks pending; existing accomplishments preserved, not repeated indiscriminately. Task IDs are Spec Kit internal; map to existing Linear issues, no duplicate backlog. [P] parallel where scoped paths/dependencies permit. Every test task requires actual execution.

## Phase 0 — Admission and source/blueprint reconciliation
- [ ] T001 Resolve RAV-32/18/20/26/28/30/41 existing scopes, lease, exact refs and Spec Kit workflow; record RAV-22/47 controls and pin AGENTS; no status promotion from this draft. FR-012.
- [ ] T002 [P] Reconcile WGS RAV-79–84 and original artifact register with Labyrinth/codec/profile placement, exact interfaces and open source deficiencies; record only local essential blockers. FR-001; RAV-14/78.
- [ ] T003 [P] Recover actual historical Labyrinth source versions, Machine/RMS/HM bodies and dispatcher, kernel APIs, Obsidian/Fulgurite/Dewey crosswalk, existing native entrypoints/test commands; pin exact ref/blob, function and write-set in implementation map. FR-002; RAV-18/26/30.
- [ ] T004 [P] Inspect frozen dictionary artifacts at 523856f... direct/, EMLR receipts, graph and codec; streaming census/hash and verify preserved identities/fallback provenance, recover batch runner. FR-004; RAV-23/11.

## Phase 1 — US1: Labyrinth native processing
- [ ] T005 [US1] Define version-qualified native binding in existing RK-3/GeometryIR/RUK and actual Machine/RMS dispatcher; use canonical h/e/m and frame/precision contract. Depends T002/T003 for relevant slice. FR-002/003; RAV-18/26.
- [ ] T006 [P] [US1] Add/execute independent tests of all bound supported operations and signed/refined frames, inversion, 12 positions, valid/invalid programs, cap, fixed point vs cycle; record prior scope and mismatches. Existing native/rk3/tests and native Rust manifest verified T003. FR-003; RAV-12/26.
- [ ] T007 [US1] Implement missing Labyrinth execution/reiteration adapter in source-confirmed target, retain ordered Ariadne trace, exact state/frame, operator version and separate resource accounting; reconcile historical variants, no second kernel. Depends T005/T006. FR-003; RAV-26/30.
- [ ] T008 [US1] Execute native and independent replay; publish G-LAB SC-001 receipt with explicit unresolved identity/calibration scope. Depends T007. RAV-12/26.

## Phase 2 — US2: Reversible codec and semantic translation (parallel with phase 1 after shared contracts)
- [ ] T009 [US2] Reconcile existing native Omega/Dewey/OMNIFMT3 and Color-Solid schema in native/rk3/src/omega_dewey_geometry_v1.mjs, riv_address_v1.mjs, kernel_contract_v1.mjs and actual Rust path; verify D3A historic field/version crosswalk, neutral/apex, independent refinement and ordered inverse. Depends T002/T003. FR-005; RAV-18/30/32.
- [ ] T010 [US2] Bind existing full corpus to native lattice without redoing direct population; run 184647-form native differential/census; preserve semantic and fallback distinctions, identity collisions and original graph edges. Depends T004/T009. FR-004; RAV-23.
- [ ] T011 [P] [US2] Recover and execute source-backed sense bindings/relational propagation using actual H/M and existing graph tooling. Fixed-point receipts, conflicts, counts by status and scope, no gloss classifier. Depends T003/T004 and relevant binding. FR-007; RAV-20/28.
- [ ] T012 [US2] Implement missing source-to-canonical and canonical-to-source/meaning codec in existing adapters, preserving exact typed relations, context, source, occurrence, witness and scope. Depends T009/T010 and T011 for semantic slices. FR-005/006/007; RAV-30/32.
- [ ] T013 [US2] Execute independent decoder, exact-byte restoration, ordered relation and operation conformance, corpus-backed positives/negatives; no external original-copy assistance. Record L0/L1/operation coverage separately. Depends T012. FR-006/007; RAV-12/32.
- [ ] T014 [US2] Publish G-CODEC SC-002 receipt, report all counts, discrepancies and unresolved semantics. Depends T010/T011/T013. RAV-32.

## Phase 3 — Infrastructure acceptance (mandatory dependency for suite)
- [ ] T015 Integrate Labyrinth with codec through actual common kernel and lexical input, run English→geometry→Labyrinth→Dewey/Omega/OMNI→English, independent mathematical inverse and native effects, ambiguous/rejected controls. Depends T008/T014; FR-008; RAV-30/32.
- [ ] T016 Independent replay, provenance and scope adjudication G-INFRA SC-003; preserve predecessor acceptance and relevant negative evidence. No full claim from bounded slice; no suite engineering against unaccepted interface. Depends T015; FR-009/012; RAV-32/12/36.

## Phase 4 — US3: Engineer suite on accepted infrastructure
- [ ] T017 [P] [US3] Recover exact grammar/source laws and supported domain obligations for all nine profiles from languages/GRAMMARS.md and source registry; map existing frontends, never erase prior tests. Preparation may run early; final binding requires T016. FR-010; RAV-34/37/38.
- [ ] T018 [US3] Core/Geometry/Time: extend existing languages/frontends.mjs and native binding in leased files; execute common geometry, exact frame, chronology and inverse checks. Depends T016/T017. FR-008–010; RAV-34.
- [ ] T019 [US3] Memory/Law/Proof and restricted Audit: complete source-backed semantics and native shared handoff, preserve event/authority/validity distinctions, exact recovery and mutation rejection. Depends T016/T017 and relevant core contract. FR-008–010; RAV-37.
- [ ] T020 [US3] Physics/Narrative/Music: complete source-backed domain obligations and shared handoff, preserve units/frames, witness chronology and pitch-interval semantics; explicitly version derived fragments. Depends T016/T017 and relevant core contract. FR-008–010; RAV-38.
- [ ] T021 [US3] Execute all nine native profile suites and cross-domain parity with independent canonical comparison, semantic inverse and authorized effects; negative unsupported/ambiguity/authority fixtures. Depends T018–020. FR-010/012; RAV-39/41.
- [ ] T022 [US3] G-SUITE SC-004, independently verified 9/9 profile packages and scope coverage; no universal-language claim based on bounded fragments. Depends T021. RAV-41/74.
- [ ] T023 [US3] Progressive self-host supported compiler/application logic, bootstrap from trusted runtime and independent parity, no obsolete construction scaffolding dependency. Depends T022. FR-011; RAV-42.
- [ ] T024 G-BOOT SC-005, native reproducible rebuild and evidence; independent verification and owner/supervisor admission under existing gates. Depends T023. FR-011/012; RAV-42/75.

## Traceability and sequencing
FR-001→T002; FR-002→T003/T005; FR-003→T005–008; FR-004→T004/T010; FR-005→T009/T012; FR-006→T012/T013; FR-007→T011–014; FR-008→T015/T018–021; FR-009→T016; FR-010→T017–022; FR-011→T023/T024; FR-012→T001, receipts/replay. T008+T014→T015→T016→T018/019/020→T021→T022→T023→T024. T017 preparatory read-only lane. T002 gaps block only exact obligations. Full G-INFRA not replaced by storage roundtrip. No arbitrary all-project freeze.
