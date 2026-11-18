# Interfaces and module protocol specification

## Status

The conceptual format becomes a transport-agnostic exchange contract. The
canonical representation is a UTF-8 JSON object validated by [JSON Schema Draft
2020-12](schemas/core-contracts.schema.json). The validator must enforce the
`date-time` format, not merely annotate it. Unknown fields are rejected in
control messages; extensions go through an explicitly versioned `extensions`
space. The transport between kernel and components remains a technical choice,
but it does not change the semantics below.

Identifiers are opaque, unique and never reused. Timestamps are UTC with an
explicit zone. Non-finite numbers, duplicate keys, content beyond the configured
limit and invalid messages are rejected.

## Request envelope

The canonical schemas of the main structures are in
[`schemas/core-contracts.schema.json`](schemas/core-contracts.schema.json); the
rules below specify their semantics. Required fields:

| Field | Conceptual type | Rule |
|---|---|---|
| `protocol_version` | string | Supported major/minor version |
| `request_id` | identifier | Identifier created by the kernel for the user request |
| `invocation_id` | identifier | Unique for this module invocation |
| `module` | object `{id, version, digest}` | Exact revision authorized by the registry |
| `operation` | string | Operation declared in the manifest |
| `input` | JSON object | Input validated against the versioned operation schema; payload only, no target or revision |
| `context` | array of references/values | Each element carries `ref`, `class`, `source` and minimal content |
| `workflow` | object or `null` | `{id, revision}`; required if the operation concerns a project |
| `granted_capabilities` | array | Kernel-issued grants, limited to the invocation |
| `deadline_at` | timestamp | Absolute deadline; the module cannot extend it |
| `trace_id` | identifier | Correlation of internal events without exposing private content |
| `extensions` | object | Absent by default; each extension names its owner and version |

An interrupted invocation receives a cancellation signal from the runtime; the
module controls neither the signal nor the deadline. The kernel invalidates the
call at the deadline even if execution continues.

## Grant object

An element of `granted_capabilities` contains: `grant_id`, `capability_id`,
`resource_scope`, `purpose`, `allowed_data_classes`, `impact_ceiling`, `limits`,
`issued_at` and `expires_at`. It identifies the kernel's decision; the module
cannot modify it or reuse it in a later invocation.

## Response envelope

Required fields: `protocol_version`, `request_id`, `invocation_id`, `module`,
`status`, `result`, `proposed_actions`, `evidence` and `errors`.

`status` is exactly one of: `succeeded`, `failed`, `cancelled`, `timed_out`,
`partial`, `uncertain`. `result` is absent/null on complete failure and cannot be
interpreted as an authorization. `partial` explicitly lists the valid
sub-results and the missing elements. `uncertain` forbids an automatic repeat of
an effect.

Each evidence reference contains `source_ref`, an optional `claim_ref`,
`provenance`, an optional `observed_at` and a limitation note. Evidence supplied
by a module remains untrusted and is verified by the caller according to the
domain.

## Proposed action

Each proposed action contains:

- a `action_id` unique within the response;
- a declared `capability_id` and target resource;
- complete, versioned parameters;
- the data classes read and sent;
- an impact level I0–I4 and its justification;
- expected effects, consequences, risks and reversibility;
- preconditions, dependencies and a deadline;
- an `idempotency_key` if the service supports one;
- the data/provenance reference used.

A proposal is never an execution command. The kernel recomputes classes, impact,
target and permissions; the module's values are indications, not authority.

## Error format

Each error has `code`, `message`, `retryable`, an optional `details` and a
`correlation_id`. Normalized kernel codes:

- `invalid_envelope`, `unsupported_version`, `schema_violation`;
- `unauthenticated`, `forbidden`, `capability_denied`, `scope_exceeded`;
- `data_classification_unknown`, `route_not_allowed`, `provider_unavailable`;
- `module_inactive`, `module_integrity_failed`, `dependency_unavailable`;
- `revision_conflict`, `idempotency_conflict`;
- `approval_required`, `approval_expired`, `approval_mismatch`;
- `deadline_exceeded`, `cancelled`, `resource_limit_exceeded`;
- `storage_unavailable`, `state_uncertain`, `internal_error`.

A user-facing message contains no secret. `retryable=true` never implies an
automatic retry; the repetition policy must be safe and explicit.

## Adapter contracts

### Communication adapter

Normalized input: `principal_id`, `session_id`, `message_id`, `received_at`,
`text_or_attachment_refs`, filtered `channel_metadata`. Output: `response_id`,
presentable text/elements, workflow references, separate approval requests. The
adapter authenticates the principal and transmits minimal transport metadata; it
decides neither access nor agreement.

### Model adapter

Input: `provider_profile_id`, `purpose`, classified `prompt_parts`, expected
output schema, limits and deadline. Output: generated content, references to
inputs, technical usage and status. The adapter receives no D3 secrets. All
output is untrusted. The kernel verifies the profile before the call.

### Module runtime

Operations: `describe`, `invoke`, `cancel`, `health`. `describe` must match the
approved manifest. `invoke` receives only a kernel envelope. `cancel` is
idempotent. `health` grants no privilege.

### Capability broker

Operations: `authorize`, `execute`, `reconcile`, `revoke`. `execute` requires a
grant reference and, if necessary, an unconsumed approval bound to an action
fingerprint. The broker never receives an arbitrary module instruction without a
policy check.

## Manifest and versioning

The manifest binds each entry to an identifier, version, input schema, output
schema, declared capabilities, data classes, dependencies, evaluations,
provenance and artifact digest. An incompatible major version requires a new
evaluated and approved revision. Minor versions add no permission by default. A
dependency or permission added is a material change even if the declared number
claims otherwise.

## Limits

No size, duration or consumption is unlimited. The execution profile fixes
global and per-module ceilings before activation; the manifest may request
stricter limits, never raise a global ceiling. The runtime returns
`resource_limit_exceeded` if a limit is exceeded. Numeric values are a documented
deployment parameter, to be approved before the first executable module.

## Normalized owner command

The adapter hands the kernel a `UserRequest` comprising:

| Field | Conceptual type | Rule |
|---|---|---|
| `request_version` | string | Version of this contract |
| `request_id` | identifier | Unique; deduplicates transport retries |
| `principal_id`, `session_id` | identifiers | Authenticated references; never supplied by free text |
| `channel_id` | string | Identifier of the declared adapter |
| `received_at` | timestamp | Issued by the trusted adapter |
| `message` | object | Text and attachment references, no implicit binary content |
| `workflow_ref` | identifier or `null` | Concerned workflow if resolved; otherwise the kernel may ask for clarification |
| `expected_revision` | integer or `null` | Mandatory for a resolved mutation command |
| `locale` | string or `null` | Render preference, does not change policy |
| `trace_id` | identifier | Internal correlation |

The kernel produces a `CommandDecision` with `request_id`, `status`, `intent`,
`workflow_ref`, `base_revision`, `proposed_changes`, `questions`, `response`,
`provenance_refs` and `errors`. `status` is `completed`,
`needs_clarification`, `proposal_ready`, `rejected` or `failed`. A clarification
request or proposal does not modify authoritative state. A `completed` response
includes the new revision and the persistent event, where applicable.

If a command's commit outcome cannot be returned with certainty, the kernel
returns `status: failed` with an `Error` whose code is `state_uncertain`. The
caller resolves this outcome with one lookup by the same `command_id`. If a
committed record exists, the caller returns its stored outcome. For an ordinary
local transaction, if no record exists, the caller may retry the exact command
with the same `command_id`; for deletion, it must first consult and reconcile
the independent deletion ledger. Never use a new `command_id` or blindly replay
the mutation. A resolved replay returns the original stored outcome.

`project.complete` requires a `completion_evidence` per current criterion:
`criterion_index` (the index in the expected revision's criteria array) and at
least one `source_ref`. The indexes must form exactly `0..N-1` without
duplicates; every source must resolve within the workflow. The operation is an
explicit owner confirmation that the sources satisfy the criteria; the kernel
verifies completeness and reference scope, not the truth of an external source.

Attachments are first represented by a controlled reference and a class; the
adapter does not give an arbitrary file path to a module. The importer verifies
type, size, provenance and class before extraction.

## Conceptual manifest structure

The module manifest must contain:

- `manifest_version`, `module_id`, `name`, `summary`, `module_version`;
- `protocol_versions` and `contract_versions` supported;
- `component_types` among knowledge, tool, procedure and evaluation;
- `owner` and `provenance` (creator, sources, dates, licenses/transformation
  where relevant);
- `artifact_digest` and an immutable artifact reference;
- `dependencies` (id, version range, nature, optional/mandatory, behavior if
  absent);
- `operations[]` where each entry provides `operation_id`, summary,
  `input_schema`, `output_schema`, requested limits and required capabilities;
- `data_handling` (classes read/produced, purposes, destinations and requested
  retention);
- `model_requirements`, if applicable;
- `evaluations` (identifier/version, command, criteria/thresholds and expected
  results);
- `failure_modes`, suspension conditions and fallback behavior;
- `approval_scope` indicating activation, new permissions and material changes.

Schema references are immutable and included in the revision. An externally
distributed executable module requires a signature verifiable by a trusted key;
in the pilot, no third-party executable module is activated. A module bundled
with or supplied directly by the owner must have a pinned, reviewed digest kept
in the kernel registry. `retention_days: 0` means the module requests no
persistent retention; the duration is a maximum request, and kernel policy may
impose a shorter duration or refuse activation. A missing required field, a
circular or unresolved dependency, a divergent digest, an operation without a
schema or an unjustified capability makes the revision invalid. The kernel
registry keeps the approved manifest; a module's execution response cannot
replace it.

## Module activation cycle

States: `proposed`, `prepared`, `evaluated`, `awaiting_approval`, `active`,
`suspended`, `rejected`, `failed`, `retired`.

Allowed transitions:

- `proposed` → `prepared`, `rejected`, `failed`;
- `prepared` → `evaluated`, `rejected`, `failed`;
- `evaluated` → `awaiting_approval`, `rejected`, `failed`;
- `awaiting_approval` → `active` only after a valid approval, unexpired,
  unrevoked and bound to the exact digest, permissions and revision; otherwise
  `rejected`/`failed`;
- `active` → `suspended`, `retired`;
- `suspended` → `active` after fresh verification; a new valid approval is
  required if the revision or the material risk changed. The revision may also
  move to `retired`;
- `retired`, `rejected` and `failed` are terminal for that revision.

Only the kernel applies a transition. Any correction creates a new revision
linked to the original; the `active` state of one version does not imply
approval of another.

## Approval object

An approval request contains `approval_id`, `principal_id`, `request_id`,
`workflow_id`, `action_id`, `action_fingerprint`, `capability_id`, `target`,
`parameters_summary`, `outbound_data_classes`, `destination`, `impact_level`,
`consequences`, `reversibility`, `expires_at` and `status`. The kernel generates
the fingerprint from the complete canonical parameters, not from the visible
summary alone.

The adapter shows the owner the exact summary before collecting its decision. It
returns only the authenticated choice `approve` or `reject`, the `approval_id`
and the session identity. The kernel compares fingerprint, target, classes,
deadline and status before consumption; it does not trust an `approved=true`
value sent by an adapter or module.

In the current local profile the kernel issues approvals for one action,
`project.delete`, on the owner's direct command. The issued approval is
`pending`; the owner's `project.delete` carrying that `approval_id` is the
approval act, and the store consumes the row atomically with the purge. There is
no separate approve/reject command yet, so an unused token simply expires; it
cannot be revoked explicitly. `capability_id` is `kernel`,
`outbound_data_classes` is empty and `destination` is null because nothing
leaves the host. The `action_fingerprint` covers the owner, the action, the
workflow and its revision.

## Canonicalization and validation

Control objects have an explicit version, UTF-8 encoding and documented required
fields. Additional fields are refused, except under a versioned `extensions`
space. Size, item-count, duration, frequency and resource limits are finite and
declared in the execution profile. A component can never request a limit above
the kernel ceiling.

## Schema version and evolution

Version `1.0` is the initial contract. Required fields do not change meaning
within the same major version. An incompatible evolution increments the major
version and keeps old validators identifiable; an additive evolution requires a
new minor version and an explicit entry in `protocol_versions`. Control objects
keep rejecting unknown properties for a given version. No module silently
negotiates a different schema.

## Validated kernel command

After interpretation, the kernel handles a `KernelCommand` comprising
`command_version` (`1.0`), `command_id`, `request_id`, `principal_id`,
`operation`, `workflow_id` (or `null` for creation/list), `expected_revision`
(or `null` for reads), `input`, `source_refs`, the optional `origin`, `trace_id`
and the optional versioned `extensions`. Its machine schema is in
`schemas/core-contracts.schema.json`. The kernel validates the schema, then the
authorization, state, revision and class invariants before any read or
mutation.

The **envelope** is the single source of truth for the target and the
concurrency precondition: `workflow_id` and `expected_revision` live on
`KernelCommand` and are never repeated in `input`. `origin` attributes the
command's author when it differs from the owner principal (for example an agent
proposal converted into a command). It is optional: an omitted `origin` means
the owner acts directly, and an explicit `{"actor_type": "owner"}` is equivalent.
A non-owner origin must be complete — `actor_id` and `actor_version` are
required, and an agent origin additionally requires `proposal_ref`; the kernel
rejects an incomplete or unknown origin before touching storage.

`trace_id` and `origin.proposal_ref` are written to the attributed
`workflow_event` row in the same commit as the state change, so the audit trail
keeps the correlation and the proposal that produced each mutation. On replay,
the stored event is returned unchanged and no second event is written.

The exact inputs of each operation are defined in [the system
specification](SYSTEM_SPEC.md). No generic `patch` is accepted: each mutation has
its own operation and its own list of modifiable fields. `project.delete`
requires a separate `confirmation_id`: the `approval_id` of a kernel-issued
approval for that workflow and revision. `approval.issue` returns the approval
the adapter must present before the owner confirms.
