# Transaction and recovery protocol

- **Status:** Design note that instantiates
  [`STATE_AND_PERSISTENCE_SPEC.md`](STATE_AND_PERSISTENCE_SPEC.md) for the
  single-host SQLite profile chosen in ADR 0005. A PostgreSQL adapter is also
  available and preserves the logical mutation invariants below, using native
  transactions, a workflow-row lock and a transaction-scoped advisory lock on
  `command_id` instead of SQLite pragmas and `BEGIN IMMEDIATE`. It adds **no**
  new invariant:
  any other mechanism that preserves the same observable properties is
  admissible. It exists because the current specifications state the properties
  ("state and event are written in one logical transaction") without fixing a
  shape, and that shape determines the repository, the event model and the
  kernel API.

## 1. Tables

Minimum set. Workflow, task, decision and event fields correspond to the
canonical contracts (`docs/specs/schemas/core-contracts.schema.json`).
`deletion_tombstone` and `command_log` are persistence metadata, not wire
documents; storage types are omitted.

| Table | Key | Notes |
|---|---|---|
| `workflow` | `workflow_id` | Holds `revision`, `status`, `maximum_data_class`, `updated_at`. |
| `task` | `task_id` | Foreign key to `workflow_id`; carries a task-local `revision`, dependency IDs and source references. |
| `decision` | `decision_id` | Foreign key to `workflow_id`; append-only. `author_type` distinguishes owner, agent and imported source. `decision.record` bumps the workflow revision and appends a `decision.recorded` event in the same commit. |
| `workflow_event` | `event_id` | Append-only during workflow lifetime. `UNIQUE(workflow_id, sequence)`; owner deletion purges its events. Carries `trace_id` and, as persistence metadata, the optional `proposal_ref` next to the acting `actor_type`/`actor_ref`, so attribution survives without replaying the command. The wire `WorkflowEvent` contract currently exposes `trace_id` and not yet `proposal_ref`; that projection is deferred with the event read/export path. |
| `deletion_tombstone` | `workflow_id` | No foreign key to the purged workflow. Holds only `workflow_id`, `command_id`, `deleted_at`, `final_revision`. |
| `approval` | `approval_id` | Kernel-issued confirmation. No foreign key to `workflow`: it outlives the purge it authorized and keeps no business text. Holds the owner, action, target, scope fingerprint, summary, impact level, dates and status. |
| `command_log` | `command_id` | Idempotency and recovery record. Stores `workflow_id`, request fingerprint, minimal outcome, resulting revision, optional `event_id` (`NULL` for deletion) and the optional `approval_id` an issuance produced; no raw command payload or rendered response. |

`command_log` is the one table the specifications imply but never name. It is
what makes idempotent replay and post-crash resolution a primary-key lookup.

### Schema migrations

Both adapters open through an ordered, checksummed, forward-only migration
runner backed by a `schema_meta` table (`version`, `name`, `checksum`,
`applied_at`). Opening a store applies every migration after the recorded
version inside one transaction per entry, then verifies integrity. An applied
migration is never edited: a changed checksum, a missing intermediate version or
a database newer than the build is refused instead of being served. A database
created before `schema_meta` existed replays migration `0001` idempotently
(`CREATE TABLE IF NOT EXISTS`) and then the additive `0002`, preserving rows.
Backup-before-migration and restore rehearsal remain operational gates.

## 2. The single write path

Every mutation — and only mutations — enters one mutation handler. Local state,
workflow events and command results are written in one database transaction;
deletion also uses the separately durable intent step described below. Reads
(`project.get`, `project.list`, `project.export`) use a separate read path.
`project.export` holds a consistent read snapshot for the full export so records
cannot come from different committed revisions.

`project.list` is owner-scoped, orders by `workflow_id`, applies the optional
status and literal substring filters before an exclusive keyset cursor, and
reads at most `limit + 1` rows to determine whether to return `next_cursor`.
Each page is internally consistent as one statement; pagination across separate
requests is not a shared snapshot.

`project.export` and `archive.create` are reads, not mutations: they open one
read transaction that returns a single snapshot of the owner's history, append
no event and write no `command_log` row, so their `command_id` buys no
idempotency. In SQLite the deferred transaction is the snapshot; in PostgreSQL
the adapter sets `REPEATABLE READ` for the same guarantee. An archive taken
while another process mutates the store reflects the instant its snapshot
began, never a half-applied revision.

1. `BEGIN IMMEDIATE`. Take the write lock up front, before reading. In deferred
   mode a read-then-write transaction can fail on lock upgrade, and the
   retry logic that results is exactly where lost updates come from. The profile
   is single-writer, so this costs nothing.
2. **Idempotency check.** Select `command_log` by `command_id`.
   - Present and fingerprint equal → return the **stored** result and stored
     revision. No state change. This is the replay path.
   - Present and fingerprint different → `idempotency_conflict`, roll back.
   For `project.delete`, if the local row is absent, also query the independent
   deletion ledger: same fingerprint and committed → return its minimal receipt;
   same fingerprint and pending → reconcile the purge; different fingerprint →
   `idempotency_conflict`. If the ledger cannot be reached for this lookup,
   fail closed; do not treat the command as new.
3. **Revision check.** For operations targeting an existing workflow, load its
   row and compare `revision` with `expected_revision`. Different →
   `revision_conflict`, roll back. `project.create` has no target workflow or
   expected revision; it inserts a new workflow at revision 1.
4. **Domain transition.** Apply only the fields the operation whitelists
   (`project.update` touches title, objective and completion criteria and
   nothing else; status is changed only by an explicit transition operation —
   never by a generic patch).
5. **Guarded write.** For existing-workflow mutations other than deletion,
   `UPDATE workflow SET ..., revision = revision + 1, updated_at = ? WHERE
   workflow_id = ? AND revision = ?` and require exactly one row changed.
   A task mutation also updates the target task with
   `WHERE task_id = ? AND revision = ?`, increments its local revision, and
   requires exactly one row changed. `expected_revision` is always the
   workflow's aggregate revision; `Task.revision` is an additional row guard
   and representation version, not a second client-supplied precondition.
   `project.create` inserts the initial workflow instead. These guarded writes
   make a lost update impossible even if a read raced, so correctness never
   rests on the lock alone.
   `task.add` starts the task in `proposed`, increments the workflow aggregate
   revision, and writes the task, `task.proposed` event and idempotency record in
   the same transaction. Dependency IDs and source references must resolve
   inside that workflow.
   `task.update` and every task transition increment both the task-local and
   workflow aggregate revisions, then persist the task snapshot, event and
   idempotency record atomically. Dependency changes are checked for
   same-workflow membership and cycles; guarded transitions re-read dependency
   statuses under the write transaction.
6. **Deletion branch.** After the idempotency and revision checks, but before
   deleting any SQLite rows, `project.delete` consumes the named approval with a
   single conditional `UPDATE` (`status = 'consumed'` only where the owner,
   action, target workflow, scope fingerprint and `pending` status still match
   and the deadline has not passed). Zero rows changed → `forbidden`, rollback;
   a rolled-back attempt leaves the token pending. The consumption shares the
   transaction with the purge, so an approval authorizes exactly one deletion.
   Then `project.delete` appends a minimal, durable
   deletion intent to the independent deletion ledger. The command requires a
   configured off-host mirror, and the intent must be copied there with an
   atomic, `fsync`ed replace before any row is purged; if the mirror is missing,
   unwritable or records a deletion the local ledger does not, roll back and do
   not delete. The intent
   contains only `workflow_id`, `command_id`,
   the canonical request fingerprint, `expected_revision` and ledger sequence.
   Once written, the intent is irrevocable: the service must not expose that
   workflow again, even if the SQLite transaction fails. The kernel marks the
   workflow unavailable to concurrent reads immediately; after restart, it
   loads the ledger before opening listeners and refuses to open while a
   pending intent is absent from the mirror. Inside this same
   transaction, purge active child rows, all workflow events, the workflow and
   its earlier `command_log` rows, then write the minimal tombstone
   (`workflow_id`, `command_id`, `deleted_at`, `final_revision`) and command
   result with `event_id = NULL`. The tombstone and deletion command-log row
   have no foreign key to the deleted workflow. It does not retain a business
   event. After commit, append a completion record to the ledger.
7. **Event.** For create, assign sequence 1. For other successful mutations that retain a
   workflow, `sequence` is computed inside the transaction (`MAX(sequence) + 1`
   for that workflow) and the `workflow_event` row is inserted.
   `UNIQUE(workflow_id, sequence)` is the backstop; the write lock from step 1
   is what makes computing it by `MAX` safe. Deletion is the explicit exception:
   privacy purge takes precedence over retaining an append-only event after the
   workflow itself has been deleted.
8. **Command log.** Insert the `command_log` row as committed, with the
   fingerprint, `base_revision`, `new_revision`, `event_id` and, for
   `approval.issue`, the new `approval_id`.
9. `COMMIT`.

`approval.issue` is the one write that appends an event without changing
workflow state: it verifies ownership and `expected_revision`, inserts the
pending approval and its `approval.issued` event, and records the command with
`approval_id` set. It does not bump the revision; a replay returns the stored
approval and writes no second event.

For operations that retain a workflow, the ordering property is: **no reader can
observe a revision without its event, or an event without the revision it belongs
to**, because both become visible at the same commit. Create writes its initial
state and event in that commit. Deletion atomically replaces the workflow and
its event history with the minimal tombstone and idempotency receipt. A rollback
at any step leaves nothing behind.

### Why the state is written first and the event is not the source of truth

The specifications state that full event sourcing is not required. The event
payload is deliberately minimal — no secrets, no full conversation content — so
the event log alone could not reconstruct the state. State is authoritative,
events are the attributed audit trail, and derived indexes and summaries are
rebuildable from state plus events.

## 3. Idempotency, precisely

- **Key:** `command_id`, which the specification already requires of every
  mutation.
- **Fingerprint:** SHA-256 over the canonical serialisation of
  `{principal_id, origin, operation, workflow_id, expected_revision, input,
  source_refs, extensions}` — computed **after** schema validation, so key order
  or formatting differences do not produce a spurious conflict. `source_refs`,
  `origin` and `extensions` are included because they are semantically part of
  the command: omitting them would let two commands that differ only in
  provenance or versioned extension replay as if identical, silently dropping
  attribution, sources or extension data.
- **Target and revision live on the envelope.** `workflow_id` and
  `expected_revision` come from `KernelCommand`; operation `input` carries
  payload only. There is exactly one place that decides the target and the
  precondition, so no reconciliation between two copies is needed.
- **Replay returns the stored outcome**, never a re-execution: same
  `new_revision`, same `event_id`, and no second `workflow_event` row.
- **Retention:** command records live as long as their workflow. On workflow
  deletion, the minimal deletion receipt and tombstone are retained for the
  full backup window (30 days in the initial profile); after that, a stale retry
  cannot recreate the workflow but may receive `not_found` rather than the
  original receipt.
- **Scope, stated honestly:** this makes duplicate *delivery* harmless. It does
  not make two different concurrent commands safe — that is the revision
  conflict of step 3. The two mechanisms cover different failures and neither
  replaces the other.

## 4. Crash windows, exhaustively

SQLite's commit point is the journal record; its own recovery makes each local
transaction outcome binary. Ordinary mutations have the first, third and fourth
windows below. Deletion has its additional durable intent window:

| Window | Durable outcome | Resolution |
|---|---|---|
| Before a deletion intent is durable | No local state change and no ledger record. | Caller may retry with the same `command_id`. |
| After deletion intent is durable, before local commit | Ledger contains an irrevocable pending intent; SQLite may still contain the workflow. | Keep the workflow unavailable. On restart, finish the purge and record completion; do not cancel the intent or restore the workflow. |
| During local commit | For ordinary mutations SQLite recovers to fully committed or fully rolled back. For deletion, the pending intent remains authoritative across either outcome. | Ordinary mutation: no application-level action. Deletion: reconcile the intent by completing or confirming the purge. |
| After local commit, before the caller sees the response | Ordinary mutation has state, revision, event and `command_log`; deletion has tombstone and minimal receipt, while ledger completion may still be pending. | Resolve by `command_id`; finish any pending ledger record and return the stored result. **Do not repeat the mutation.** |

The important consequence: `state_uncertain` is a **caller-visible state resolved
by one primary-key lookup**, not a repairing scan over the database. The
specification's rule that an uncertain operation is never blindly replayed is
therefore satisfied structurally, not by discipline.

### Durability settings

- Use WAL mode. `synchronous = NORMAL` in WAL mode can lose the most recent
  committed transactions on power loss; `synchronous = FULL` costs throughput
  this profile does not need (one owner, low write volume) and is the setting
  consistent with the register's stated preference for coherence over
  availability.
- Pick the setting explicitly and record it. "The default" is not a decision.

## 5. Startup recovery

1. Open the database; run an integrity check (`quick_check`, or `integrity_check`
   if the cost is acceptable on this host).
2. **If the check fails, refuse to serve.** Fail closed and require a restore.
   Serving from a store of unknown integrity is the one outcome the data
   classification rules forbid, because routing decisions would rest on state
   that may be wrong.
3. SQLite recovers any hot journal or WAL automatically.
4. Scan `command_log` for rows that are not in a terminal state; none should
   exist because each local entry commits with its mutation. Separately,
   reconcile every pending deletion-ledger intent before serving; this is the
   pilot's only external durable side effect. A pending intent must already be
   present on the configured off-host mirror, or the store refuses to open and
   the operator restores the medium first; a restore uses the ledger supplied to
   it as that evidence and does not require a second mirror.
5. Revoke live grants and re-evaluate approvals against expiry and identity.
   A grant or approval found in a backup is not a current authorisation.
6. On backup restore, merge the deletion ledger with the snapshot and complete
   all pending intents before opening the service. The snapshot manifest records
   its ledger high-water sequence; each backup generation and the independent
   target ledger must acknowledge the same high-water mark before the generation
   is considered restorable. If the ledger is unavailable, corrupt or older than the
   snapshot's required sequence, fail closed; do not serve a snapshot that may
   resurrect a deleted workflow.
7. Record the restart outcome in the bounded operational log, not in the
   workflow event stream. Recovery does not mutate a workflow revision, so it
   must not append a business event that would break the revision/event
   correspondence.

### Local backup container

The local profile implements a backup generation as one client-side encrypted
file. `backup.create` snapshots the database with `VACUUM INTO`, then reads the
deletion ledger, and seals a manifest plus the two blobs with
ChaCha20-Poly1305; the key comes from an Argon2id derivation of a 15-character
passphrase read from stdin. The manifest records the SHA-256 of each blob and
the ledger high-water sequence. The ledger is read after the snapshot on purpose:
an intent is durable before its purge, so a ledger read at or after the snapshot
always explains any absent workflow the snapshot shows. The snapshot and the
final container are each capped at 1 GiB because the profile holds them in
memory.

`backup.restore` verifies the digests and sequence before writing anything,
refuses an existing database or ledger. `--newest-ledger` supplies a ledger at
least as new as the manifest sequence that contains every intent the backup
records; otherwise the restore fails closed. The embedded ledger is accepted
only with an explicit `--accept-embedded-ledger`, because it predates any
deletion after the backup. It
then opens the store, which reapplies every intent, revokes all sessions and
expires all pending approvals found in the snapshot, and only then serves. The
container is written to a private temporary file and published with a hard link,
which refuses an existing target atomically; a filesystem without hard links
falls back to a checked rename under the single-owner assumption.

### Ledger write coordination

The ledger is a separate file, so SQLite's write serialization does not cover
it. Each append takes an exclusive advisory lock on `<ledger>.lock`, reloads the
file, checks the command id and sequence, appends, and `fsync`s before releasing
the lock. Two processes opened on the same ledger therefore cannot reuse a
sequence or lose each other's records. A record is always newline-terminated; a
trailing fragment without a newline is an append that never completed, so the
reader ignores it and the next writer truncates it before appending. A failed
append therefore cannot stop the store from opening.

When a mirror is configured, the local file remains the authority and every
append is copied to the mirror while the lock is held: a private temporary file
with mode `0600`, `write_all`, `sync_all`, an atomic `rename` over the target,
then a best-effort `fsync` of the parent directory. A crash leaves either the old
or the new complete mirror, never a partial one. A mirror that records a command
the local ledger does not is refused rather than overwritten, since overwriting
it would destroy evidence. The append-only property
is logical, not cryptographic: a local attacker with write access to the
directory can rewrite history undetected. The current threat model assumes
filesystem permissions and the protected backup medium; a local write adversary
would require hash-chaining with a separately held key or an external
append-only store. The physical medium, its separation from the primary disk and
the retention window remain deployment evidence.

## 6. Concurrency

Single writer, many readers. The profile is one owner but may have several open
sessions, so two mutations can genuinely race. The `WHERE revision = ?` guard on
step 5 decides the winner; the loser receives `revision_conflict` and must reload
and present the difference. The kernel never merges contradictory changes.

## 7. Deletion, and one honest limitation

`project.delete` records an irrevocable, minimal intent in the separately
durable deletion ledger and requires that intent to be mirrored to the protected
medium, then purges tasks, decisions, indexes, events and the
workflow row in one SQLite transaction. It writes the minimal tombstone plus its
`command_log` entry, so the deletion is idempotent without retaining the event
payload or project content. The command log stores a canonical request
fingerprint, not the raw command payload; its outcome is a minimal deletion
receipt. If the SQLite transaction fails after the ledger intent is durable,
the workflow stays unavailable and startup recovery completes the purge.

The limitation must be stated rather than buried: **SQLite does not securely
erase pages.** Deleted rows can remain in free pages and in the WAL until
overwritten or vacuumed. The specification's requirement is purge of active
copies plus expiry of backups, and the retention decision already asks the owner
to explain the backup window before confirming deletion. For genuinely sensitive
D2 content, the physical-residue question needs an explicit answer (for example a
post-delete `VACUUM`, or full-disk encryption) **before** real D2 data is
stored. This is an open decision, not a solved problem.

## 8. Choices made outside this note

The local implementation selects WAL with `synchronous = FULL` and foreign keys
enabled, and builds backups with `VACUUM INTO` sealed in the `PADBAK01`
Argon2id/ChaCha20-Poly1305 container, including the deletion ledger; these are
specified in [System specification](SYSTEM_SPEC.md) and [State and
persistence](STATE_AND_PERSISTENCE_SPEC.md), not by this logical protocol. The
physical backup and ledger medium and the production-size restore evidence
remain gate 2 in ADR 0005. Logical deletion and anti-resurrection are defined
here; guaranteed physical erasure of SQLite pages or flash storage is not
promised. Before real D2 storage, the owner must accept that limit and the
configured disk-encryption and backup-expiry controls.

## 9. Verification

The acceptance specification's resilience level requires the following. Some
properties are covered today; the gaps are stated explicitly rather than
implied.

Implemented in the store adapters:

- migration of an existing database without `schema_meta`, preserving rows and
  adding the event attribution columns;
- refusal to open a database whose recorded migration checksum does not match
  the build;
- duplicate delivery of one command, asserting a single event and an identical
  replayed result;
- the same `command_id` with a different payload, asserting
  `idempotency_conflict` and no state change;
- two mutations on one revision, asserting one winner and one
  `revision_conflict`;
- `quick_check` on open, refusing to serve a store that fails it.

Still open:



- crash injection before intent, after durable intent, during commit and after
  commit, asserting all four deletion/mutation windows
  of §4 and, for each retained workflow, that every committed revision change
  has exactly one corresponding business event (with creation at revision 1);
- restart with an unknown `command_id`, then the same `command_id`, asserting a
  single applied mutation;
- a deliberately corrupted store file, asserting refusal to serve rather than
  degraded service (the integrity check exists but has no failure-injection
  test yet).
