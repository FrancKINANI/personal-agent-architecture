# State and persistence specification

## Authoritative entities

| Entity | Required fields | Rules |
|---|---|---|
| Principal | `principal_id`, state, creation/revocation dates | One owner in the pilot; stable identifier; no anonymous identity may approve |
| Agent/agent profile | `agent_id`, version, state, provenance, declared capabilities, evaluations | Identity distinct from the owner, the model and the package; holds no separate authority or authoritative history |
| Session | `session_id`, principal, adapter, creation, expiry, revocation | Bound to the owner; a revoked session authorizes no further command |
| Workflow/project | `workflow_id`, owner, title, objective, completion criteria, state, maximum class, revision, dates | One owner; monotonic revision; exportable and deletable |
| Task | `task_id`, workflow, title, description, state, priority, dependencies, optional due date, revision | Dependencies stay within the same workflow in the pilot |
| Decision | `decision_id`, workflow, content, author, timestamp, provenance, revision | Distinguishes a user decision, an observed result and an agent suggestion |
| Event | `event_id`, workflow, sequence, type, author, date, `command_id`, minimal payload | Append-only; agent identified/versioned if it is the actor; no secret or full conversation content by default |
| Module/revision | identifier, version, digest, manifest, state, evaluations, provenance | An approved version is immutable; update = new revision, see [activation cycle](INTERFACES_AND_PROTOCOL.md) |
| Grant | id, capability, scope, principal/module, invocation, classes, limit, expiry, revocation | Not reusable between invocations |
| Approval | id, approver, proposal fingerprint, target, outbound classes, impact, dates, state | Single-use; consumed atomically with the effect, or expired. A consumed row outlives the workflow it authorized and holds no business text |
| Destination profile | id, provider, authorized purposes/classes, region, retention, version, state | Disabled by default until owner review and approval |

Several authorized agent profiles may consult the same authoritative history on
the owner's behalf. The kernel assembles a per-invocation projection according
to the task, scope and maximum class; it does not automatically send the whole
history to every agent. Any memory or index specific to an agent is derived,
marked by version and source, and rebuildable or invalidatable without losing
authoritative state.

## Transactional state

Storage keeps a current state and an append-only event history for the lifetime
of the workflow. Full event sourcing is not required. For any retained mutation,
the new state, the revision increment and the corresponding event are written in
one logical transaction. If an atomic transaction is unavailable, a recovery
journal protocol must guarantee the same observable result. Explicit deletion of
a workflow also purges its events; append-only does not prevent this controlled
purge.

All mutations of an existing workflow require the aggregate `expected_revision`
and a `command_id`; `project.create` requires only a `command_id`. A concurrent
revision returns `revision_conflict`; the kernel does not automatically merge
contradictory changes. A repeated identical command returns the earlier result
while its idempotency entry is retained; the same identifier with a different
payload returns `idempotency_conflict` during that period.

The `workflow_id` and `expected_revision` used by a mutation come from the
command envelope, not from the operation payload, so there is a single source of
truth for the target and the precondition.

Storage is the authority for state; a cache, a channel or a model context never
is. Derived indexes and summaries can be rebuilt from the source state and
events.

## Transitions

Project and task transitions are those of [the system
specification](SYSTEM_SPEC.md). An unauthorized command creates neither a
business event nor a side effect. Security-refusal events may be logged
separately with minimized content.

Text fields can be modified with a revision; the history states the author, the
agent identity/version where applicable, the initiating request and the source of
the change. Agent suggestions are recorded as proposals until accepted if they
durably change state. Two agents working on the same revision meet the
`expected_revision` check; the kernel returns a conflict and does not silently
merge their proposals.

## Durable approval and consumption

An approval stores the fingerprint of the exact action (capability, target,
parameters, outbound classes, impact, workflow and module version), the owner
identity, the expiry time and the state `pending`, `approved`, `rejected`,
`expired`, `revoked` or `consumed`.

At the moment of an external effect, the broker rechecks all conditions and
marks the approval consumed in the same logical operation as the idempotent
emission of the effect. A modified or consumed approval cannot be reused. The
pilot has no external effects; this rule is required before adding a connector.

## Export, deletion and retention

- A workflow export includes its current state, tasks, decisions, useful events,
  versions and classes; it excludes secrets, session identifiers and the content
  of other workflows.
- `project.export` produces that readable document in Markdown or JSON without
  mutating state or appending an event; it is an explicit owner action and is
  scoped to one workflow. The portable, versioned archive below is a distinct
  management operation.
- A complete export must allow moving the data to another instance or engine. It
  follows the format defined in [ADR 0005](../adr/0005-initial-implementation-profile.md)
  and specified in [the system specification](SYSTEM_SPEC.md#portable-archive):
  a versioned ZIP archive, a UTF-8 JSON manifest, structured records conforming
  to the schemas, attachments with SHA-256 sums (none exist in this slice) and no
  secret/session/active grant. The sums detect corruption; they do not prove the
  sender's identity.
  Transformations required by a migration are versioned and documented. The
  archive is produced from one consistent read snapshot and holds no approval,
  tombstone or command journal, so a restore cannot reactivate a confirmation.
- The archive may contain D2 data; it must be protected during generation,
  download and storage. The encryption format or mechanism is a gate before
  storing real data; no proprietary cryptography will be designed.
- An import treats the archive as untrusted input: size/expansion limits, no
  path traversal, no symbolic links, and integrity and per-schema validation
  before writing. It reports unknown versions and collisions, then asks for
  confirmation of the scope. The import is applied only to an empty instance;
  historical approvals are traces only. The restored workflows belong to the
  importing principal, and the import's own idempotency is recorded in the
  command journal, not in a business event. A failed import leaves no partial
  state and never reactivates a session, grant or approval.
- Owner-initiated deletion purges the workflow, its tasks, decisions, indexes and
  active events in one transaction. A tombstone without a foreign key keeps only
  the opaque workflow identifier, the deletion command identifier, the date and
  the final revision; it keeps no business text and no deletion event. The
  consumed approval row also survives, with its action, target identifier,
  scope fingerprint, summary and dates, so the confirmation that authorized the
  purge remains auditable; the summary names the workflow and the counted
  objects, never their content. The command journal keeps just enough
  fingerprint to make the same command idempotent. Residual SQLite pages are not
  considered a guaranteed physical purge.
- Deletion first writes a minimal intent into an independent, durable deletion
  ledger before the local commit. In the current local profile the ledger is an
  append-only JSONL file beside the database (`<db>.deletion-ledger`, overridable
  with `--ledger`). `project.delete` additionally requires an off-host mirror
  (`--ledger-mirror`, or `PAD_LEDGER_MIRROR`), which lives on the protected
  backup medium: the local append is copied there with a private temporary file,
  `fsync` and an atomic rename before any row is purged. A missing, unwritable
  or ahead-of-local mirror fails the command closed and leaves the workflow
  intact. The mirror is never read as the store's authority; the local ledger is
  replayed on open, and a pending intent that the mirror does not hold prevents
  the store from opening. A mirror that records a deletion the local ledger does
  not know about is never overwritten, because that would destroy evidence a
  restore needs; the operator must reconcile it first. Restoring finishes a
  pending intent without a second mirror, because the ledger supplied to the
  restore is itself the protected evidence.
  Each backup generation must include this ledger and its sequence number,
  encrypted at rest and accessible only to the restore path. Every store open
  reapplies all recorded intents (completed and pending) before serving, so a
  restored snapshot cannot resurrect a deleted workflow. Each append takes an
  exclusive advisory lock on `<ledger>.lock` and reloads the file first, so two
  processes cannot reuse a sequence. A trailing fragment without a newline is an
  append that never completed: the reader ignores it and the next writer
  truncates it. If the required ledger is missing or unreadable, deletion and
  restore fail closed. The append-only property is logical, not cryptographic:
  an attacker with write access to the ledger directory can rewrite history
  undetected. The current threat model assumes the owner's filesystem
  permissions and the protected backup medium; a local write adversary would
  require hash-chaining with a separately held key or an external append-only
  store, and neither makes the ledger immutable if the key is compromised with
  it. The mirror closes the "database disk dies and takes the only record of an
  authorized deletion with it" gap, not the local-tamper gap. A deletion receipt
  and its tombstone are retained for the whole backup window, 30 days in the
  initial profile.
- The local profile implements a generation as one encrypted file:
  `backup.create` takes a consistent `VACUUM INTO` snapshot, the ledger and a
  manifest with both SHA-256 digests and the ledger high-water sequence, then
  encrypts them with ChaCha20-Poly1305 under an Argon2id-derived key.
  `backup.restore` refuses a non-clean target, verifies the manifest, and
  applies the supplied newer ledger before serving; the embedded ledger requires
  an explicit acknowledgement because it can predate a deletion. It then revokes
  snapshot sessions and expires pending approvals. The plaintext snapshot is
  private (`0700` directory, `0600` file) and the sealed file is renamed into
  place, so no step exposes a partial plaintext or target. The physical medium
  and retention remain deployment evidence.
- Backups expire according to the configured retention period. Deletion is
  considered complete after purging active copies and the expiry/purge of
  applicable backups; the state says so clearly. As long as a backup may still
  contain the workflow, every restore reports the remaining delay and applies
  the tombstone before serving.
- The local profile expires daily generations by the date in their file name.
  `backup.prune --backup <dir> --keep-days <n>` is a preview; `--apply` removes
  the expired files. The window is inclusive, only regular files named exactly
  `YYYY-MM-DD.padbak` are candidates, symlinks and other names are never
  followed or touched, and the newest generation always survives so a long pause
  cannot leave the owner with no backup. Pre-upgrade copies use another name and
  are pruned by an explicit operator decision, not by this window.
- The system must inform the user of the export scope and the backup purge delay
  before confirmation.
- The retention duration of active and completed workflows, events and backups
  is an explicit deployment parameter; no unlimited duration or immediate backup
  deletion is assumed.
- The initial profile is defined in [ADR 0005](../adr/0005-initial-implementation-profile.md):
  workflows kept until explicit deletion, operational/security logs kept 30 days
  and encrypted daily backups kept 30 days. These values must be confirmed for
  the host before going live; the user is informed of the backup purge delay.

## Recovery and consistency after a failure

At restart, commands whose result is not recorded are marked `state_uncertain`.
Internal commands can be resolved by `command_id` and the last transactional
event. Future external effects require reconciliation through the broker; no
non-idempotent repetition happens automatically.

Restoring a backup resumes a consistent point, invalidates active sessions and
grants, re-evaluates approvals against expiry and identity, then reconciles
commands. An approval recorded in a backup is not current authorization.

## Concurrency

The pilot has one owner but may have several open sessions. Mutations use
optimistic control by revision. The first write wins; the others get a conflict
and must reload and present the differences. A deletion or archiving action
invalidates concurrent commands on the old revision.
