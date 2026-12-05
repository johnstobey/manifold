# GM-01 specification and Linear setup — partial execution receipt

Date: 2026-12-04 (America/Chicago).
Contract: [GM-01-SPEC-LINEAR-EXEC-01](../../design-concept/GM-01-SPEC-LINEAR-EXECUTION-CONTRACT.md).

| Obligation | Disposition |
|---|---|
| Repository planning artifacts | PASS — six additive files at a4126b76b1b883686f1ac37af98d7ba785d99fb0; source-bound specification, plan, tasks, lock, governance adapter and contract. |
| Conservation | PASS — direct committed tree comparison: all 70 publication-baseline blobs unchanged, including 47 predecessor blobs, 22 design/experiment blobs and publication receipt. |
| Official Spec Kit release pin | PASS — v1.4.8 annotated tag c205618db54b2b99ede5395386bc093dc430177b resolves to 4ffb98d96e958f51492544e31a6edeee2f029cfd. |
| Linear | PASS — project P-RAV-3, four milestones, RAV-85–88 Done for bounded evidence, RAV-89–97 Backlog, 12 internal prerequisite edges, no mismatch against tasks.md. Shared adoption RAV-22 remains Todo and includes manifold. |
| Drift detector | PARTIAL — read-only verifier published; same pure check function exercised against actual connector-read committed tree/spec/task/lock/governance inputs and mutations, 8/8 checks passed. Node/Git wrapper execution on a checkout and CI integration not performed. |
| Actual Spec Kit CLI installation, agent command generation, workflow execution | BLOCKED pending authorized connected-host access. Hand-authored compatible artifacts are not official initialization. |
| Automated Linear synchronization, saved visual views | OPEN; shared RAV-46/47. Native project milestone/issue state verified; rendered UI not inspected. |
| Prototype activation, runtime/GPU/Ollama experiments, EDP sealing | NOT ACTIVATED; original contract unchanged. |

## Verification cases

- PASS — intact pinned repository
- PASS — deleted evidence
- PASS — removed requirement
- PASS — weakened acceptance
- PASS — changed dependency task
- PASS — changed source lock
- PASS — changed governance
- PASS — checkbox update permitted

## Dependency read-back

RAV-89, RAV-90, RAV-96: independent roots (no internal blockers); RAV-91 ← 89; RAV-92 ← 89,90; RAV-93 ← 89,90,92; RAV-94 ← 93; RAV-95 ← 89,94; RAV-97 ← 91,95,96. Compression benefit is a conditional prerequisite only for structured fusion, not independent streaming. No schedule estimates or dates fabricated. All prototype issues remain Backlog.

## Continuation

Execute the original adoption contract; run the verifier on the actual checkout before and after changes, verify official initialization and integrate drift checking with existing EBD/RECA and CI, and preserve evidence. No automatic gate closure or prototype activation. This receipt is not an EDP seal or production certification.
