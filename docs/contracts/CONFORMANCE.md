# Architectural conformance criteria

## Purpose

This list lets you check a design, a future implementation or a module against
the repository's contracts. Operational criteria and release scenarios are
detailed in [Acceptance and release](../specs/ACCEPTANCE_AND_RELEASE_SPEC.md).
It does not certify a system and does not replace tests, security analysis or
human review.

## Verification levels

- **Architecture**: documents, diagrams and decisions describe the required
  properties.
- **Module**: a manifest and its evaluations demonstrate compliance with the
  contract.
- **System**: checks and evidence demonstrate that the kernel enforces the
  controls at runtime.

A property declared without a mechanism or evidence is "undemonstrated", not
conformant.

## Mandatory criteria

### Kernel authority and protocol

- [ ] Only the kernel grants and revokes permissions; authorizations are bounded
  to the invocation, and a module cannot self-authorize or delegate its rights.
- [ ] Every invocation is versioned, identified and bound to an envelope with a
  defined scope, classification and deadline.
- [ ] Module inputs, outputs and evidence are validated and treated as untrusted.
- [ ] All module code runs in a worker separate from the kernel; untrusted code
  is launched only in a verified OS sandbox.
- [ ] Incompatibilities, out-of-scope requests, late responses and errors fail
  closed.
- [ ] Module-to-module communication passes through explicit contracts and does
  not expose private state.

### Security and data

- [ ] Requested capabilities are named, justified and minimal; installation
  grants no privilege and preparation is distinct from executing external
  effects.
- [ ] Data classes D0–D3 and unknown data are handled per an explicit policy;
  mixtures inherit the most restrictive class.
- [ ] Context is minimized and routing respects destination profiles, purpose,
  retention and provider limits.
- [ ] Secrets are not exposed to models, modules, manifests, ordinary logs or
  public content; a dedicated broker is required to use them.
- [ ] Isolation, resource limits, stop, suspension and revocation are described
  and verifiable.
- [ ] External effects pass through kernel control; approval matches the exact
  parameters and target.
- [ ] Imported content cannot modify policy or control instructions.

### Persistence and recovery

- [ ] Transitions and events are durable, attributed and coherent.
- [ ] Recovery re-reads authoritative state and revalidates permissions and
  approvals.
- [ ] Repetitions are idempotent or preceded by reconciliation; uncertain states
  are not blindly replayed.
- [ ] Backups are protected and their restoration is demonstrated.
- [ ] A complete portable export can be validated and imported without partial
  state; no imported session, permission or approval becomes active.
- [ ] Availability, retention and recovery objectives are stated for the
  deployment.

### Learning and activation

- [ ] Knowledge, tools, procedures and tests are distinguished and traceable.
- [ ] Provenance, dependencies, versions, limits and failure modes are
  documented.
- [ ] Declared evaluations are reproducible and their thresholds justified.
- [ ] A failed or unapproved revision cannot be activated.
- [ ] Rollback, suspension and handling of active workflows are defined.

## Expected evidence dossier

For each criterion, state the status (conformant, non-conformant, undemonstrated,
not applicable), the evidence or reference, the evaluated version, the date and
the known limits. An exemption must have a justification, an owner and a
re-review deadline. No criterion may be declared conformant on documentary
intent alone.

## Versioning

Criteria evolve with the contracts. Any incompatible change must identify the
affected versions and plan a new evaluation. Per-domain evaluation thresholds,
the evidence format and the validation authority remain to be decided before any
certification or real deployment.
