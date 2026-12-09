# GI-RRJM-03 — Turn 4 execution receipt

**[Source-stated]** Turn 3 predecessor is Manifold `370b2845b3e00f314b96ea0faac6f9b5ca223ec4`. Suite draft PR #66 was observed open at `a992c82a42a96235a5b93957c4325be4d5c51942`. The Suite packet amendment is on `spec/gi-rrjm-03-turn-4-gk` at `3b730a9de6c0e942deb1d5f685ddcb9789ff18ac`. Existing draft and main refs remain separate from the amendment branch.

## Reproduction and execution

**[Source-stated]** Exit codes below refer to the recorded commands. All digests are SHA-256.

| Evidence | Executed command and exit | Observed result |
|---|---|---|
| **[Source-stated]** Turn 3 manifest | From Turn 3, `sha256sum -c SHA256SUMS` (0). | Eight entries matched. Manifest digest `acecae82b4265440c59c314ac69d92e26887499fd56f724d1b3547937c32feac`. |
| **[Source-stated]** Turn 3 interfaces | From Turn 3, `node check-interfaces.mjs /workspace/recursiverse > /tmp/turn4-t3.json` (0), then `cmp interface-results.json /tmp/turn4-t3.json` (0). | Byte-identical output with 6,721 assertions at the pinned Suite checkout. Output digest `677c1c09b3da6483cd333150a622ac5dd8c259a3f9a92b171ad6f00c06cc0759`. |
| **[Source-stated]** Existing Suite topology tests | From the pinned Suite root, `node --test integrations/rvc_master_20261029/native/rk3/tests/sacred_seal_geometry_v1.test.mjs >/tmp/turn4-seals.log` (0). | Four JS tests passed. [Retained log](suite-seals-test.log) digest `8bc428ef17e3bec43decd845ed36f2606104e18548c40ce27fab54cd43acf671`. |
| **[Source-stated]** New Suite groups C01–C09 | From the committed packet directory, `node campus-conformance.mjs > campus-conformance-results.json` (0), repeated to `/tmp/turn4-gk-repeat.json` (0) and compared with `cmp campus-conformance-results.json /tmp/turn4-gk-repeat.json` (0). | Byte-identical final output, 6,779 assertions. Digest `c3b919dd0ff0bfdb1869bda990aeea213953eab680fac5b695ec9d15d0f23ecb`. The first attempt caught a mismatched reference expectation for the membrane diagnostic; the fixture now checks the actual `unknown node` rejection. |
| **[Source-stated]** Suite governance | From the packet directory, `GOV_DIFF_BASE=a992c82a42a96235a5b93957c4325be4d5c51942 python3 ../../.governance/verify_governance.py` (0 on the final Suite commit). | The initial commit exited 1 because the generated JSON lacked a tier declaration. The amended commit passed. Final output digest `32de4976f3a45735c16fb2d6aba7936d58e4b85f36bdebdee7b1a4172b811683`. |
| **[Source-stated]** Image custody and measurement | From Turn 4, `python3 ../turn-3/measure-images.py "$d/critical-p310-embedded-002.png" "$d/critical-p379-embedded-003.png" >/tmp/turn4-images.json` (0), then `cmp ../turn-3/image-measurements.json /tmp/turn4-images.json` (0). Here `d` resolves to the isolated custody directory. | Rehashed both exact candidates and reproduced the prior image measurements byte-for-byte. Output digest `f40e00c68985c6c34d63065344b9876873637e18abbd65956f837103d5a60a66`. |
| **[Source-stated]** Manifold conservation baseline | From Manifold root, `node specs/001-geometric-inference-manifold/verify-conservation.mjs` (1) and `node specs/001-geometric-inference-manifold/infrastructure/verify.mjs` (1). | Pre-existing governance adapter and locked constitution differences. Combined stdout/stderr digests `5348b409d0b6c7618e1e2d4369590be4aafaab8e7919e176e281e2a70da9cfe4` and `dd6038b0c6c59ab8dd803f6b8fa9a81ac885e0b765824e2cdded9ace4b63170b`. |

**[Source-stated]** Both Manifold conservation commands also exited 1 on the committed Turn 4 artifact tree before this receipt addendum. Compared each combined output byte-for-byte with its predecessor baseline (both comparisons exited 0). The committed Suite C01–C09 fixture re-run likewise matched the recorded JSON byte-for-byte.

**[Source-stated]** Authored the [Campus requirements amendment](CAMPUS_AMENDMENT.md) and the [Suite conformance crosswalk](https://github.com/johnstobey/Recursiverse-Suite/blob/3b730a9de6c0e942deb1d5f685ddcb9789ff18ac/contracts/GK-RMS-INTEG-01/CAMPUS_CONFORMANCE.md). Reused CoordinateEnvelope, RMS dispatch, seal route/topology, RK3.0 role lookup and RIV. The role round trips use a reference JSON encoding; the lift fixtures exercise a reference lift contract with the existing RIV codec. No Lean build, Rust build or PV/1 runtime test ran.

**[Open]** Alien-math-decoded-2 PR #10 was observed open and draft at `93e3c8187787fafa355fc70b2d450aeca2bfd0dd`, with no merge commit. Landed proof/replay, native runtime qualification, constitution review, independent acceptance, and exact 14-image packet membership remain open. Image A's local inner-diamond fit and Image B's unresolved depth and pitch retain their prior scope. Source custody remains private.

**[Proposal]** Continue with the [Turn 5 terminal contract](EXTENSION-05.md).
