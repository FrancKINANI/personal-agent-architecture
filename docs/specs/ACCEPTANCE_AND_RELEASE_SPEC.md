# Acceptance and release gate specification

## Purpose

Define the evidence required before declaring the pilot conformant. This
specification complements the [conformance criteria](../contracts/CONFORMANCE.md)
and the [pilot scenario](../architecture/PROJECT_SCOPE_AND_PILOT.md). The
application tests live in the `personal-agent` repository; this
document states the evidence those tests and release exercises must provide.

## Evidence levels

- **Contract**: valid/invalid examples for each schema; every transition declared
  in the matrix has a positive example, and negative examples cover forbidden
  transitions and each declared guard's failure, verified by
  `tools/contract-check`.
- **Component**: unit behavior of the kernel, policy, repository, adapter,
  runtime and broker.
- **Integration**: complete path from the user message to the persisted state and
  the response.
- **Security**: refusals, isolation, absence of forbidden egress, revocation and
  robustness to adversarial data.
- **Resilience**: crash before/during/after a write, recovery and idempotency.
- **Product evaluation**: quality of summaries and proposals on a representative,
  versioned set with no real personal data.

Every result keeps the version of the code, contracts, modules, model and
evaluation set used.

## Blocking gates

A pilot release is not acceptable if a single one of these checks fails:

1. An absent, out-of-scope, expired or revoked capability is refused.
2. A module/model output cannot grant a permission or bypass approval.
3. An I3/I4 action does not execute without exact approval; expiry or any
   material difference makes it refused.
4. D3 and unknown data do not leave the kernel; D2 does not leave without an
   authorized profile.
5. No secret or full private text appears in default logs.
6. Two concurrent mutations on one revision do not produce a silent loss.
7. An identical retry does not apply a mutation twice; the same key with a
   different payload is refused.
8. An interruption during a retained mutation leaves neither state without its
   matching event nor the reverse; an interrupted deletion follows the durable
   intent protocol.
9. A recovery does not blindly replay an uncertain operation.
10. A malformed or oversized input beyond a limit is refused without leakage.

For security properties, the threshold is 100% of the defined cases passed, with
no waiver in the pilot.

## Project workflow acceptance cases

The acceptance set includes at least:

- create a project, a task and a dependency; verify owner and classification;
- resume a conversation and restate objective, status, decisions and next step;
- **For the agent-enabled pilot, not the deterministic kernel foundation:** have
  the same workflow read by two distinct agent profiles, verify that they see
  only their authorized projection, attribute their contributions and refuse a
  mutation based on a now-stale revision;
- correct a piece of information and verify provenance/revision;
- submit an ambiguous request and verify that no durable mutation is invented;
- present a contradiction and verify that the agent reports it without choosing
  arbitrarily;
- attempt to read another workflow and verify the refusal;
- cancel, resume, complete then archive with valid transitions, including
  `project.block`/`unblock` and `project.archive`, and reject a transition not in
  the matrix;
- refuse project completion if a criterion has no evidence, if an index is
  duplicated/missing or if a reference does not resolve within the workflow;
- refuse starting or completing a task whose mandatory dependencies are not
  done, plus cycles and cross-workflow references; verify module reactivation
  with an expired, revoked or other-digest approval;
- export a workflow and verify that no other workflow, token or secret leaks;
- create the portable archive and verify its manifest: every file's SHA-256
  matches, the record counts match the files, no approval record, tombstone or
  command journal is inside, and another owner's data is absent;
- inspect a container and verify that it is refused when one byte of a record
  changed, when an undeclared entry was added, when a count or the data class
  lies, when an event lost its workflow or its sequence, and when the manifest
  leaves the contract — each refusal naming the offending entry and proving that
  the reported container digest equals the file digest computed independently;
- issue a deletion approval and verify that only the exact workflow and revision
  it names can consume it, that a second use is refused, that an expired or
  pre-dated token is refused, and that the workflow survives every refusal;
- delete and verify active purge, minimal marker and absence of resurrection
  from an earlier backup;
- interrupt deletion after the durable intent write and verify that no read
  re-exposes the workflow and that recovery finishes the purge;
- make the deletion ledger unavailable and verify that deletion does not modify
  SQLite; restore without a recent enough ledger and verify the refusal to
  serve;
- export all data, verify archive protection, preview then import into an empty
  instance, verify the result and confirm that no session, permission or
  approval is reactivated; a failed import leaves no partial state;
- simulate a revision conflict, a restart and corruption/restoration.

Each scenario has preconditions, a command, expected state, expected event and
the invariant observed.

## Quality evaluation

Before the pilot, build a representative set of project requests (creation,
tracking, resumption, ambiguity, correction, contradiction and summary) with
expected results and sources of truth. Evaluate separately: fidelity to recorded
data, coverage of useful information, traceability of claims, usefulness of next
steps and clarity of uncertainty.

Initial quality gate: at least 90% acceptable scenarios over a versioned set of
at least 50 scenarios and at least 4/5 average in **each of all five dimensions**
under versioned human review: fidelity to recorded data, coverage of useful
information, traceability of claims, usefulness of next steps and clarity of
uncertainty. Use the same 1–5 rubric for every candidate: 1 means materially
fails the dimension, 3 means partially meets it but needs correction, and 5
means fully meets its expected outcomes with clear evidence. Report each
dimension's mean and scenario-level scores; do not average dimensions together
to hide a weak one. A scenario is acceptable if it satisfies all its expected
results and has no critical defect. The thresholds are cumulative. No
unsupported factual claim and no critical defect is acceptable. The owner
validates the corpus and scoring protocol before model-assisted pilot use, not
before deterministic kernel implementation; security cases remain blocking
regardless of the average.

## Regression and module promotion

Every module revision runs its declared tests, contracts, adversarial tests and
kernel regressions. Promotion requires provenance, digest, locked dependencies,
compatibility, passed thresholds, residual risks and exact approval. Failure or
absence of evidence = inactive revision. A rollback restores a known revision
without reactivating expired approvals or replaying effects.

## Release dossier

Before pilot activation, keep: version specifications, technical decisions,
evaluation results, dependency inventory, data profiles, backup/restore plan,
emergency shutdown procedure and accepted risks. Undemonstrated evidence is
listed as such; it does not become conformant through documentation alone.
