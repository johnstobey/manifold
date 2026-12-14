# Vendored sources — bindings/lab-c1-labyrinth

Provenance for GI-INTEG-82944 W2 capability C1 (Labyrinth binding).

All four vendored module files are byte-identical copies (verified by
`shasum -a 256` on both the source-of-record and the vendored copy):

| vendored file | registry file (corvus, idx) | SHA-256 |
|---|---|---|
| src/dewey_parser.rs | 37_dewey_parser.rs | 03cd1b00fa0e9797963ba31c2edaa74dbdac8e80db02128bcd90ba286bcad634 |
| src/avx512_harmonic_engine.rs | 45_avx512_harmonic_engine.rs | 8ddcef96e7ab4c7285d00cd7dad8ec39adc2754df9464f2b170ad006f9b329e5 |
| src/geometric_lexicon.rs | 35_geometric_lexicon.rs | e4574274e45e9e92317e3d1c7db661ee4d0ecb75808b4bd25d39cd7b2c7d8a0b |
| src/labyrinth.rs | 36_labyrinth.rs | 06ebfee2e9a8697bea4f60a8db5eb8277ca48d6540653dc809023b11b20a416b |

Source of record: /Users/johntobey/RVC-WORKERS/RUK-RES-03/Machine/dual-ring-research/specification/system-audit-2026.02.13/recovered/
Cross-check: the same-index files in
/Users/johntobey/Ravenproofs/research/GEOMETRIC_INTELLIGENCE_INNOVATION/GI-SR-01/WEBSITE/TMW-01/registries/corvus/
(hash-matched, read-only access) are byte-identical for 35 and 36.

No vendored source was modified. Authored files (not vendored):
src/lib.rs, src/bin/labyrinth-cli.rs, Cargo.toml.
