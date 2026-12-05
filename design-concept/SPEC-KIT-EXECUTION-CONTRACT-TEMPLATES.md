# Bounded execution contract and receipt templates — v1.1.0

Normative basis: Article XIII of the common Spec Kit constitution. Fill every field; use explicit UNKNOWN/NOT_APPLICABLE with reason and recovery action where warranted. Copy the complete contract into the executing chat; the returned receipt and next contract are separate artifacts. These are templates, not proof of installed automation.

## Execution contract / extension contract
- Schema: GI-EXEC/1
- Contract ID / root ID / kind ROOT or EXTENSION:
- Turn / maximum turns:
- Activation: EXECUTE
- Authority source / executor role / claim status:
- Repository / branch / base commit:
- Allowed reads / exact allowed writes / prohibited operations:
- Canonical requirement IDs, acceptance IDs, immutable pins:
- Input artifacts / expected identities:
- Predecessor receipt ID, location, digest (ROOT: N/A):
- Current frontier / carried accomplishments / residual obligations:
- Task atoms (repeat):
  - ID / requirement IDs / acceptance IDs / dependencies:
  - Preconditions and input identities:
  - Operation / executable entrypoint:
  - Write-set and expected output path/schema:
  - Success predicate and failure predicate:
  - Actual verification command or precise method:
  - Evidence destination and disposition on failure:
- Execution budget / stop conditions:
- Receipt destination / independent acceptance authority:
- Linear ID / synchronization rule:
- Continuation: execute ready atoms now; receipt plus one next extension if incomplete and within ceiling; no extension at terminal turn.

## Execution receipt
- Schema: GI-RECEIPT/1
- Receipt ID / root and contract ID / executed turn and ceiling:
- Authority and source pins / start and end frontier:
- Per atom: ID, disposition, actual operation, command, exit status, evidence path/ref/hash, counts, output, failed predicate and dependency impact:
- Negative controls / contradictions / changed and conserved artifacts:
- Commit/ref or no-write disposition:
- Acceptance predicate coverage / verifier and sealing state:
- Linear ID and actual synchronization result:
- Overall status COMPLETE / CONTINUE / BLOCKED / TERMINAL_INCOMPLETE:
- Remaining ready atoms / next concrete action:
- Receipt location and digest or explicitly chat-only:

## Enforcement cases
Positive: valid root, valid predecessor extension, early completion, partial independent progress, final-turn incomplete receipt. Negative: missing atom field, changed scope/pin, stale predecessor, duplicate replay mutation, false success, unauthorized write, turn beyond ceiling. Run actual checks; do not claim template presence as operational enforcement.
