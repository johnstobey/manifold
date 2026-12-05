# Native interface contracts
Status: proposed interface obligations for existing functions; names here are logical roles, not fabricated APIs. Bind real signatures and refs in T003.
## H1 — source to canonical representation
Input: exact English or supported profile source + context, lexical identity and frame. Output: canonical witnessed configuration or explicit typed unresolved constraint. Preserve scope, roles, polarity, exceptions, original bytes/order and source IDs. Reject unsupported promotion. Existing corpus, graph and frontend paths; no classifier.
## H2 — Labyrinth execution
Input: canonical state, ordered actual operator IDs, profile, frame, precision, cap, authority as applicable. Output: final state, ordered replayable transition witness, fixed-point/cycle/exhaustion/rejection status and resource accounting. Historical reiteration variant only under explicit version; no new engine. Inverse transforms checked against exact frame. Test malformed, ambiguous, wrong frame, fixed point/cycle, cap and interrupted path. No success on projection coincidence.
## H3 — native representation and reconstruction
Input: canonical source and typed state + trace. Output: existing Dewey/Omega/OMNI envelope and source/meaning inverse witness. Encode → decode must recover exact source bytes, identities, context, ordered relationships and supported operation effects. Run independent checker with original source file absent; provenance retained in native object. Test neutral/apex collision, leading zeros, context conflict, wrong version/digest, missing inverse witness.
## H4 — Recursiverse profile binding
Input: profile source/version. Output: H1/H2/H3 (or typed read-only observation), profile projection and evidence. One kernel and codec across all profiles; source-qualified semantics, no silent lowering to unrelated JS/Python fallback; test native action, inverse and cross-profile parity. Domain-specific type checks retained. Audit is restricted read-only, Law authority independent of Proof validity. H4 implementation against accepted boundary depends on G-INFRA; preparatory recovery and tests may proceed.
## H5 — bootstrapping and release
Input: accepted suite, compiler representation and trusted native runtime. Output: independently rebuilt supported compiler, parity and provenance; fail closed on mismatch. No autonomous unreviewed code promotion.
