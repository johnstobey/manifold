# GI-PROSE-INTEG-01 P2 execution receipt

Date: 2026-12-06 (America/Chicago)
Branch: `agent/GI-PROSE-INTEG-01-P2`
Base: `4c7d032fb720e5a23c0fd2014eacf9b842aea84e`
Status: PARTIAL — the production module and acceptance demonstration are not complete.

## P00 — authoritative state and archive

- Local checkout is the verified Manifold anchor above; work branch was created from it. Working tree was clean before this receipt.
- `git log --all --diff-filter=A --name-only` contains no terminal-candidate ZIP path.
- Search of the GI-PROSE task artifacts, `~/Downloads`, and `/tmp` found no `GI-PROSE-01-EXT-004-terminal-candidate.zip`.
- Required archive SHA-256 `564e15fd155d6ebdd5f34d67d408732c03a4de32c14b82d34356d5757e7bd387` therefore remains unverified. The existing GI-PROSE artifact note identifies an unrelated large archive as removed; it is not treated as the candidate.
- `artifacts/RAV98_P00-P07.md` contains the recovered P00–P07 text from the preceding task turn. This run did not independently read Linear to authenticate that extraction: the supplied absolute `herdr-linear status --help` returned `Not signed in.`

## P01 — baseline execution

Environment: Darwin arm64, `rustc 1.96.0`, `cargo 1.96.0`, `python3` at `/opt/homebrew/bin/python3`; `python` is not on PATH.

The requested checkpoint commands were attempted in the Manifold root:

| Command | Exit | Verbatim result |
|---|---:|---|
| `sha256sum -c TERMINAL_SHA256SUMS` | 1 | `sha256sum: TERMINAL_SHA256SUMS: No such file or directory` |
| `sha256sum -c ../RUNTIME_SHA256SUMS` | 1 | `sha256sum: ../RUNTIME_SHA256SUMS: No such file or directory` |
| `python -m unittest -q test_engine.py test_extension.py` | 127 | `command not found: python` |
| `python run_turn4.py` | 127 | `command not found: python` |
| `python native_bridge.py` | 127 | `command not found: python` |

The archive search found no candidate. The named harness files and checksum manifests are also absent from the checked-out tree. No substitute inputs were created. Consequently the historical essay/control/graph digests and 81/43/29/84/36/3 results have not been freshly reproduced here.

The recovered Rust runtime at `artifacts/recovered/Machine/dual-ring-research/codex/rust-runtime` was independently run with `CARGO_TARGET_DIR=/private/tmp/gi-prose-p2-target`:

- `cargo test --locked`: exit 0; 13 passed, 0 failed.
- `cargo build --locked`: exit 0.
- Fresh executable SHA-256: `acd384c2e7e70690377d303dfaac52302507e28cefe64b5bb7ff7b86fdb3a328`; does not match recorded `bbb428ab9bbf60a26e6b67610bf54567b0bc3b85ac87badbd0f804a49844b0cd`.
- `/private/tmp/gi-prose-p2-target/debug/codex-native --help`: exit 1, `missing --language`.

These results verify the existing crate tests and build on this host only. They do not resolve the binary mismatch or establish runtime equivalence, fixtures, v12 operations, or offline package acceptance.

## Production bindings and acceptance

The checked-out Manifold candidate has no `staging/` implementation tree. The local recovered material identified by Phase 1 contains the Rust runtime source, but this run did not bind Labyrinth, RMS, the production dictionary, codec, representations, or SR-CONTEXT adapters into it. The checkpoint TEST_MATRIX still lists CT01–CT11 as UNRESOLVED. No fresh-agent §IX demonstration or independent review was run. No package/release is asserted.

## P00–P07 coverage

| Requirement | Status | Exact remaining predicate |
|---|---|---|
| P00 | PARTIAL | Candidate archive absent from searched locations and tracked history; required SHA not verified; Linear extraction cannot be authenticated because CLI reports `Not signed in.` |
| P01 | PARTIAL | Checksum manifests, candidate harness, and archive absent; requested digest and historical counts are not reproduced. Rust crate test/build reproduced, binary hash mismatch remains. |
| P02 | BLOCKED — `S0_LATTICE.jsonl` and `RELATIONAL_CONFIGS.jsonl` production inputs are not present in the Manifold checkout or this candidate tree | Full corpus indexing, dictionary integration, parity, and negative cases not run. |
| P03 | BLOCKED — source-bound Labyrinth/RMS/codec interfaces and 36 reflection fixtures are not present in this checkout | No native bindings, full dispatch/corpus parity, reflection suite, or v12 bridge execution. |
| P04 | BLOCKED — verified native operators and bounded corpus-backed graph constraints are not bound | No pre-generation typed graph, constrained composition, or native witness verification. |
| P05 | BLOCKED — production components/data and supported ABI matrix are not assembled | No portable release, offline install, adapter interface, checkpoint restart, or release hash. |
| P06 | BLOCKED — exact predecessor memo/demo fixtures and complete production package are unavailable | No §IX fresh-agent demonstration, CT01–CT11 execution, matched control, or independent acceptance. |
| P07 | PARTIAL | This receipt records actual commands and residuals; requirement mapping and immutable completed P00–P06 receipts cannot be closed until the execution predicates above pass. |

## Linear and transport

The absolute herdr-linear binary exists but `status --help` returned exactly `Not signed in.` No RAV-98 comment was submitted and no state was changed. No push/readback has yet been attempted for this receipt.
