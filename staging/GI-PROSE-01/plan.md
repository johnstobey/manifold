# GI-PROSE-01 — Implementation plan (candidate)
## Constitution check
Use superior project constitution and applicable reviewed Spec Kit engineering provisions. Preserve existing evidence, native operator identity and authorized claim scope. No protected repository writes without registration. RAV-98 is the sole deliverable; RAV-28/30/32 related. No global hold on independent candidate computation.
## Technical design
Python adapter reads pinned JSONL using streaming indexing (SQLite or in-memory after measurement); native engine is authoritative. Recover actual APIs and schema before writing adapters. Composition graph stores typed proposition IDs, occurrence paths, exact coordinates, operators, ordered operands, source and witnesses, alternatives and unresolved status. A plan precedes surface prose. LLM proposes prose via bounded context packets; validation checks supported structural/semantic constraints and exact codec roundtrip. Iterate by rejected constraint, not generic rewriting. Export prose separately from evidence.
## Interface proposal (not existing API)
open_engine(data_root, source_manifest) -> engine
engine.plan(thesis, audience, length, profile) -> graph
engine.constraints(graph, section_id, budget) -> bounded packet
engine.submit(section_id, text, typed_witnesses) -> verification result
engine.finalize() -> essay, graph, receipt
No embedded LLM required; host orchestrates generation and submit. No network for offline validation.
## Verification strategy
Run real corpus ingestion, actual native operators, end-to-end generation and reconstruction, adversarial mutations, geometry-off ablation and independent literary review. Freeze test inputs and record commands, counts, versions, hashes and runtime. Separate placement coverage, semantic conformance and literary quality. Reuse existing codec and operator tests.
## Dependencies and sequence
Recover data/operators/course in parallel. Bind data and operators; establish composition graph; implement interaction loop; verify and package. Full semantic closure is not prerequisite for bounded verified experiments. Final claims limited to witnessed scope. Spec Kit CLI workflow must be executed on authorized host; candidate files do not constitute CLI initialization.
