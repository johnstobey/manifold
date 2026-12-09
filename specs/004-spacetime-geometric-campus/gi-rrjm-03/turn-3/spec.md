# GI-RRJM-03 Turn 3 — Campus incidence and mixed-angle interfaces

**[Proposal]** Add this candidate amendment to SGT-03, SGT-07, and SGT-08. Preserve [Turn 2 typed operator refinement](../turn-2/spec.md) and the existing native IR. The executable checks in this directory are reference witnesses for the proposed boundary.

## Incidence and role boundary

- **[Proposal]** A support view contains orbit kind and a canonical set of sectors. It accepts compatible observations and returns the unordered missing set. Use it for membership and lookup.
- **[Proposal]** An ordered incidence witness binds that support to operator ID, origin, ordered sectors, input observations, source reference, and frame. Dispatch rejects incompatible sectors and replay preserves order. Evaluate angular peripheral relations with distinct directed endpoint witnesses. Retain authority evidence separately.
- **[Proposal]** A hub link contains a dedicated Unity endpoint, a peripheral endpoint and a typed nonangular integration relation. Reject it at angular dispatch. The membrane remains separate from both endpoint families.

**[Proposal]** A sector witness can carry two explicitly profiled roles: the Campus floor index and the RK3.0 anchor-label annotation. Canonical input is an integer in 0..11. Retain the original profile and values on round trip. An adapter may compare the three common anchor assignments. Preserve the nine Unassigned RK3.0 cases.

## Lift and occurrence boundary

**[Proposal]** Obsidian supplies the exact coordinate chart and frame. Omega accepts a canonical base affine pair (a,b), an exact C24 tick, and a lift bit ε∈{0,1} under a declared convention. Its operation is t↦(a+12ε)t+2b mod 24, where a is represented in {1,5,7,11}. For an exact-map receipt one bit is sufficient and necessary once the base pair and convention are known. An odd observation separates the alternatives. The lifts agree in even-only categorical comparisons.

**[Proposal]** Encode angle independently of occurrence. The reference profile accepts exact C24 angles at depth 2 or higher using N=t·12^d/24 and verifies the inverse exactly. Angle re-encoding at the next depth scales N by 12 and preserves angle. Leave operations between embedded ticks explicitly outside this domain. Keep occurrence paths, leading zeros, parent reference, and exact angular depth intact. Reject an absent or invalid lift bit in exact replay and reject off-grid values at the C24 operation boundary.

**[Proposal]** Triadic Core owns Rust execution. Admission through existing Labyrinth/RK-3 paths requires the declared chart, exact ordered transition, and independently checked authority. Bind the chosen lift to the replay receipt whenever full mixed-angle action is claimed.

## Image evidence and next measurement

**[Source-stated]** Candidate A's inner-diamond tip annotations are (256,234), (279,256), (256,278), and (233,256) in the 512×512 raster. In a five-pixel band at luma threshold 160, the joined-stroke model has IoU 0.803841 and the six-pixel trimmed model has IoU 0.637500. The ranking holds across thresholds 128, 160 and 192.

**[Inference]** This supports visual closure for that inner diamond at the measured scale. Separate strokes could overlap in the raster. Fit the outer circular boundaries and trace junction connectivity before claiming an underlying clipped-line generator or a system-wide nesting rule.

**[Source-stated]** Candidate B's 382×346 raster yields a bright-core centroid of approximately (170.805,153.585) at luma threshold 210 in the declared ROI. Four manually annotated candidate rail lines have disparate pairwise intersections. Constant-depth and varying-depth countermodels reproduce the same four screen samples exactly. Under the illustrative translated camera, the models differ by normalized horizontal offsets 0, 1/20, 1/15, and 3/40.

**[Inference]** The hand annotations do not qualify a single calibration, and the screen samples do not constrain native depth or identify a helix. Obtain a calibrated second view or source parameters to test pitch and depth. [Measurement data](image-measurements.json)

**[Open]** The exact 14-image packet, source-specific measured outer incidence, chart acceptance, full mixed-angle runtime replay and independent promotion remain open. **[Source-stated]** The Z/12Z core remains independent of unrequested Mathlib dependencies. Governance Language and Recursive Auditing Language remain **FROZEN** under RAV-10, RAV-37, RAV-69, and Issue #60.
