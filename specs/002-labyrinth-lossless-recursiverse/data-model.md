# Canonical information and execution model
These are logical contract entities mapped onto existing schemas, not new classes or stores.
- SourceIdentity: repository/ref/blob or corpus ID, source span, exact bytes or canonical reconstructable source payload, digest, version. Equality requires exact identity; digest collision is checked, never semantic equality.
- LexicalOccurrence: stable lexical form ID, sense candidates, relation endpoints, occurrence path and source evidence. Spelling and coordinate are not identity.
- SenseConstraint: typed relation, role, scope, context, polarity, ambiguity, source rule/operator reference, calibration, status (VERIFIED/CANDIDATE/UNPLACED/CONFLICT). Unresolved values stay unresolved.
- CanonicalGeometricState: existing RUK/GeometryIR typed state, Color-Solid h,s,l and d (compositional depth), frame and precision, parent/refinement paths, context and typed incidences; exact rationals/tagged endpoints, retained neutral parent and inverse. No independent fourth spatial axis or silent angle wrap.
- NativeOperation: source/operator identity/version, ordered operands, signed transform/frame, typed preconditions and effect, authority scope where relevant.
- LabyrinthTrace: ordered pre/post states and operations, source/operator/frame witnesses, complete-state recurrence boundary and disposition, separate resource ledger and exact cap; historical traces mapped version-wise; rejected or exhausted path not a fixed point.
- ReversibleEnvelope: existing OMNI-NATIVE/3 + Dewey/Omega witnesses and canonical source, typed relations, ordered path and inverse. Byte identity, semantic equivalence and execution equivalence each independently adjudicated.
- ProfileProjection: profile/version, source spans, canonical terms/relations and operations or read-only query, explicit unsupported/ambiguity status. No independent canonical truth.
- EquivalenceWitness: two representations, source and operation scope, preserved fields and exact comparisons, positive/negative evidence, checker version; must not conflate equality of projection with equality of underlying state.
- AdmissionDisposition: candidate/accepted/held/rejected at named scope, reason, provenance and authorized admission; no deletion of antecedents and no implicit mutation.
