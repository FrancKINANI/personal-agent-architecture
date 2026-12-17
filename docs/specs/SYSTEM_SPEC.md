# System specification — first vertical slice

## Status and scope

This specification turns the conceptual architecture into functional
requirements for the first vertical slice. It does not describe every functional
domain the system may host, and it does not choose a language, database, model
provider, or user channel. Owner-specific choices and selection criteria live in
[the decision register](../architecture/DECISION_REGISTER.md).

The software is a private, single-owner system governed by a central kernel. It
may host several specialized agents and capabilities attached to the same
kernel. Persistent project tracking is the first vertical slice, not the full
definition of the product. The authoritative history is shared by the kernel;
each agent receives a projection limited by its task and permissions. The
document repository and the future distribution of the software are two
distinct decisions; the owner does not plan to release the software as open
source.

## Actors and authorities

- **Owner**: the single human principal in the pilot; creates workflows,
  corrects their state, and grants the applicable approvals.
- **Agent**: an execution profile identified distinctly from the owner, the
  model and the plugin; proposes commands or capabilities but holds no authority
  of its own.
- **User adapter**: authenticates and associates a session with the owner and
  translates inputs and outputs; it is never the storage or policy authority.
- **Kernel**: the single authority for session identity, workflow state, policy,
  routing, permissions, approvals, orchestration and audit.
- **Module**: provides knowledge, procedures, bounded tools or evaluations; it
  cannot choose its own permission or cause an external effect directly.
- **Model provider**: optional and replaceable; receives only the context
  authorized by the kernel and returns an untrusted suggestion.
- **Capability broker**: the kernel's control point for every data access and
  capability operation; the pilot configures no externally acting tool.
- **Storage**: persists workflows, revisions, events and minimal evidence; it
  does not hold policy.

## Mandatory invariants

1. The kernel owns the common authoritative state and history; a channel, agent,
   plugin or provider cannot replace it.
2. Every request is bound to an owner session, a request identifier and, where
   applicable, a workflow revision.
3. Every read and mutation is authorized by the kernel with minimal scope. An
   absent resource and a resource belonging to another principal return the same
   visible response, to prevent identifier enumeration.
4. An output from a model, module, file or tool is untrusted data, never a
   control instruction.
5. Declared capabilities are worth neither permission nor approval.
6. External operations require a broker and the approval defined by their
   impact; the pilot executes none.
7. Every durable mutation and its audit event are recorded coherently.
8. Uncertain, incompatible or unclassified states fail closed.
9. Activation, replacement or elevation of a module never happens silently.
10. Several agents of one owner use the same source of truth, but each receives
    only the context projection authorized for its task.
11. Every agent contribution is attributed to its identity/version and to the
    owner request that triggered it; agent memories and caches remain derived
    and non-authoritative.

## Components and responsibilities

| Component | Responsibilities | Prohibitions |
|---|---|---|
| Communication adapter | Authenticate the session, normalize the message, display the response and approval request | Write directly to storage, grant a permission, interpret agreement on its own |
| Kernel / application API | Control identity, validate the command, load state, invoke policy, apply transitions and response | Delegate its decision to a module or provider |
| Orchestrator | Build the step plan, select compatible modules, manage cancellation, deadline and resumption | Execute an external tool directly |
| Harness / agent runtime | Run an agent profile within budgets and limits; prepare a context projection; relay proposals to the kernel | Hold authoritative state, grant its own permissions or call a tool directly |
| Access and data policy | Decide read/transfer/capability from principal, scope, classes, purpose and profile | Accept a module's decision as proof of authorization |
| Module registry | Index manifests, versions, integrity, dependencies, evaluations and lifecycle state | Automatically load an unapproved artifact |
| Module runtime | Validate the envelope, execute within limits and return a response/proposed actions | Access ambient secrets, files or network |
| Model adapter | Apply a provider profile, transmit a minimized context and render output labeled untrusted | Choose the provider or the data authorization |
| Workflow repository | Apply conditional mutations, keep revisions and events | Decide policy or produce a permission |
| Audit log | Keep actor, decision, versions, references and minimal result | Record secrets or complete private content by default |

## Path of a project command

1. The adapter establishes an authenticated owner session and produces the
   `UserRequest` defined in [Interfaces and protocol](INTERFACES_AND_PROTOCOL.md).
2. The kernel validates the envelope, identity, size, date and schema.
3. For a mutation, the kernel checks `expected_revision`; a stale revision
   returns a conflict without overwriting.
4. The kernel classifies the data and checks access and purpose.
5. The orchestrator selects the authorized agent profile and builds, from the
   kernel's shared history, a minimal projection for this invocation.
6. If a model is configured, the router selects only an approved profile;
   otherwise the operation stays local or returns `provider_unavailable`.
7. The proposed result is validated, linked to its sources and attributed to the
   agent and its version; it is presented as facts, assumptions or suggestions.
8. The kernel applies only mutations explicitly covered by the command or an
   existing permission; the others become a proposal.
9. State and event are persisted together, then the result is rendered to the
   adapter.

The approval cycle for an external effect, outside the pilot, is described in
the impact and permission contracts.

## Pilot functional commands

The kernel exposes the following conceptual operations, independent of
transport:

- `project.create`: create a workflow with objective and scope;
- `project.get`: read an authorized workflow, including persisted tasks and
  decisions;
- `project.list`: list only the owner's workflows;
- `project.update`: change permitted fields from an expected revision;
- `project.activate`: `draft` → `active`;
- `project.pause`: `active` → `waiting` (owner-initiated pause);
- `project.resume`: `waiting` → `active`;
- `project.block`: `active`/`waiting` → `blocked` (requires a reason);
- `project.unblock`: `blocked` → `active`;
- `project.complete`: `active` → `completed`;
- `project.cancel`: `draft`/`active`/`waiting`/`blocked` → `cancelled` (requires
  a reason);
- `project.archive`: `active`/`completed`/`cancelled` → `archived`;
- `task.add`, `task.update`, `task.ready`, `task.start`, `task.wait`,
  `task.complete`, `task.cancel`: task mutations bound to a workflow;
- `decision.record`: record a decision attributed to its author and source;
- `project.export`: produce a readable export of the workflow;
- `project.delete`: delete working data and active events with a minimal
  content-free tombstone; backup purge follows the declared policy.

Every command maps to exactly one transition edge (or to none, for reads and
in-place mutations); the mapping above is normative. A transition not listed in
the state matrix is refused.

The current kernel implementation supports every operation above, the
`decision.record`, `project.export`, `approval.issue`, `archive.create`,
`archive.import` and `project.delete` commands, and the local identity, session,
backup and prune paths outside the command envelope. Project completion requires
exactly one evidence entry for every current criterion; each source reference
must resolve to an event or task retained in the same workflow. The optional
PostgreSQL adapter supports the same command operations except
`project.delete`, which it refuses because it has no deletion ledger; the CLI
refuses PostgreSQL because it has no session store. Task dependencies must be
distinct tasks in the same workflow, must not form a cycle, and must be
completed before a guarded ready/start/complete transition succeeds. `task.add`
creates a `proposed` task; its `source_refs` must resolve to retained events in
that workflow.

Natural-language commands are first interpreted into proposed commands. The
kernel does not turn an ambiguous suggestion into a durable mutation without
clarification.

## Durable data handling

Portability operations are explicit owner actions in the management interface,
never commands implicitly triggered by a model:

- **Export data** produces the complete versioned archive described in [State
  and persistence](STATE_AND_PERSISTENCE_SPEC.md), without secrets or sessions.
  The interface states the classification and scope of the archive before
  download; archive protection is defined before storing real data.
- **Preview an import** validates the archive and shows its version, contents,
  required migrations and conflicts without modifying state.
- **Apply an import** is permitted only after exact owner confirmation and into
  an empty instance prepared for migration/restoration. The operation is atomic
  from the user's point of view; it does not import sessions, grants or
  executable approvals.

Moving workflow data to a new instance relies on this portable mechanism, not on
manually copying tables or SQLite files.

## States and transitions

The canonical machine-readable matrix and its executable examples are in
[`schemas/state-transitions.json`](schemas/state-transitions.json) and
[`schemas/examples/transitions.json`](schemas/examples/transitions.json). The
matrix formalizes allowed arcs and boolean guard examples. The contract checker
verifies that examples match the declared edges and guard expressions; it does
not prove that the kernel derives guard facts correctly from stored approvals,
dependencies or completion evidence. Those are runtime acceptance requirements.

Project states: `draft`, `active`, `waiting`, `blocked`, `completed`,
`cancelled`, `archived`.

Allowed transitions:

- `draft` → `active`, `cancelled`;
- `active` → `waiting`, `blocked`, `completed`, `cancelled`, `archived`;
- `waiting` → `active`, `blocked`, `cancelled`;
- `blocked` → `active`, `cancelled`;
- `completed` → `archived`;
- `cancelled` → `archived`;
- `archived` is terminal; reopening requires a new explicit operation and a new
  revision (or a new workflow if the history was purged).
- Archiving an active project means permanently shelving unfinished work; it
  does not imply completion. Its state, tasks and history remain inspectable
  while archived. No unarchive operation is currently defined.
- `active` → `completed` requires every success criterion to be verified and its
  evidence recorded before the transition.

Task states: `proposed`, `ready`, `in_progress`, `waiting`, `completed`,
`cancelled`.

Allowed transitions: `proposed` → `ready`/`cancelled`; `ready` →
`in_progress`/`waiting`/`cancelled`; `in_progress` →
`waiting`/`completed`/`cancelled`; `waiting` →
`ready`/`in_progress`/`cancelled`. `completed` and `cancelled` are terminal;
reopening a task creates a new linked task. Any transition not listed is
refused. `dependency_ids` must reference distinct tasks of the same workflow;
unknown references and cycles are refused. The transitions `ready` →
`in_progress`, `in_progress` → `completed`, `waiting` → `ready` and `waiting` →
`in_progress` require every dependency to be `completed`; a `cancelled` task
does not satisfy a dependency. An unfinished dependency places the dependent
task in `waiting`; its resolution permits the explicit move to `ready`.

The command mapping is explicit: `task.ready` performs `proposed`/`waiting` →
`ready`; `task.start` performs `ready`/`waiting` → `in_progress`;
`task.wait` performs `ready`/`in_progress` → `waiting`; `task.complete` and
`task.cancel` perform their corresponding terminal transitions. `task.update`
changes only title, description, priority, due date or dependencies. Updating
dependencies is permitted only while a task is `proposed`, validates
same-workflow membership and rejects cycles.

The contract check also verifies the machine-readable guards of the matrix:
criteria verified before project completion, dependencies satisfied before the
protected task transitions, a valid approval before module activation, and
re-validation before reactivation.

## Mutation contract

Every mutation on an existing workflow carries `workflow_id`, the aggregate
`expected_revision`, `command_id`, the actor, the kernel-produced timestamp and
the payload. This aggregate revision increases for any mutation of the workflow
or a task. `Task.revision` is a task-local revision, increased only when the
task changes; it is returned with its state but does not replace the aggregate
precondition. `project.complete` requires, for each current criterion, exactly
one index and one or more references to retained sources of the workflow; every
reference must resolve before the transition. An ordinary success returns the
new revision, the created event and an up-to-date representation.
`project.delete` is the exception: it returns a minimal deletion receipt and
retains no business event. A conflict modifies nothing and returns the current
revision if the caller is authorized.

Repeated calls with the same `command_id` return the initial result without
reapplying the mutation as long as the idempotency entry is retained. For an
active workflow, the journal is kept with that workflow; after deletion, the
receipt and tombstone remain available for the whole backup window, 30 days in
the initial profile. The same identifier with different content is rejected as
an idempotency conflict during that retention. After expiry, an old retry cannot
recreate the deleted state, but may receive `not_found` instead of the initial
result.

## Assumed technical out of scope

This specification selects no interface, language, network transport, database,
framework, provider or deployment model. The decision register defines the
criteria and the moment each choice becomes blocking. No untrusted executable
module is activated until a verified isolation is specified.

## Command input schemas

Each operation is validated against its dedicated schema before touching
storage. Command objects follow `KernelCommand` in
`INTERFACES_AND_PROTOCOL.md`. The **envelope** carries the target and the
concurrency precondition: `workflow_id` and `expected_revision` live on
`KernelCommand`, and the operation `input` carries payload only. This keeps a
single source of truth for the target and the revision; an `input` never repeats
them.

| Operation | Required input (payload only) | Mutation |
|---|---|---|
| `project.create` | `title`, `objective`, at least one `completion_criteria`, `maximum_data_class` | Creates the initial `draft` revision; no implicit sharing or import. The contract accepts only `D0`, `D1` or `D2` for an authoritative workflow; `D3` and `unknown` are refused before persistence |
| `project.get` | none | None |
| `project.list` | optional filters `status`, `text_query`, `limit`, `cursor` | None; results limited to the owner |
| `project.update` | `changes` limited to title, objective or criteria | Updates the expected revision; status is not patchable |
| `project.pause` / `resume` | optional `reason` | Valid explicit transition |
| `project.block` / `unblock` | `reason` (required for `block`) | Valid explicit transition |
| `project.complete` | `completion_note`, `completion_evidence` | Completes only if every current criterion has exactly one evidence entry and every `source_ref` resolves to a retained source of the workflow |
| `project.cancel` | `reason` | Cancels without deleting history |
| `project.archive` | optional `reason` | Archives an active, completed or cancelled workflow |
| `task.add` | `title`, optional `description`, `priority`, `dependency_ids`, optional `due_at`; provenance in envelope `source_refs` | Creates a `proposed` task |
| `task.update` | `task_id`, non-empty `changes` to title, description, priority, due date or dependencies (dependencies only while `proposed`) | Updates the task and its workflow revision |
| `task.ready` / `task.start` / `task.wait` | `task_id`, optional `reason` | Applies the named allowed transition |
| `task.complete` | `task_id`, optional `completion_note` | Completes if mandatory dependencies are satisfied; otherwise returns `dependency_unavailable` with a reason |
| `task.cancel` | `task_id`, `reason` | Cancels the task; dependent tasks stay explicitly blocked |
| `decision.record` | `content` | Appends an owner-confirmed decision, bumps the workflow revision and records `decision.recorded`; every `source_ref` must resolve to a retained event or task of the same workflow. An agent proposal alone is not a decision: the current kernel refuses a non-owner origin until an approval mechanism for agent proposals exists |
| `project.export` | `format` (`markdown` or `json`) | No mutation and no event. Renders the single authorized workflow (state, tasks, decisions, versions, classes, events) for its owner; an agent-originated command is refused. This readable export is not the portable versioned archive |
| `approval.issue` | none | Owner-only. Loads the target workflow, requires the envelope `expected_revision` to match, binds an `approval_id` to that revision and records `approval.issued`; it does not mutate the workflow. The action approved in this profile is `project.delete` |
| `project.delete` | `confirmation_id` = `approval_id` | Local destruction. The approval must be pending, unexpired, owner-scoped and bound to this workflow and revision; the store consumes it atomically with the purge. A deletion ledger records a minimal intent before any row is purged, and the command requires `--ledger-mirror` (or `PAD_LEDGER_MIRROR`) pointing at the protected target: the intent is copied there with an atomic, `fsync`ed replace before the purge. A missing, unwritable or ahead-of-local mirror fails the command closed and the workflow survives. Every open replays the ledger, so a restored snapshot cannot resurrect the workflow. Keeps a content-free tombstone, the consumed approval and a minimal receipt. Encrypted backups are implemented; the 30-day purge on the physical medium remains deployment evidence |
| `archive.create` | none | No mutation and no event. Renders one owner's whole instance as the portable archive of ADR 0005: a ZIP container with a manifest and JSON records; refuses a non-owner origin. It is not a workflow export, and it names no target on the envelope |
| `archive.import` | `mode` (`preview` or `apply`), `sha256` of the container; the container bytes travel beside the command, like the session token | Owner-only. Re-runs the whole verification pass on the bytes, refuses a digest that disagrees with `sha256`, and reports the preflight summary. `preview` writes nothing; `apply` restores the records into an empty instance in one transaction, rebinds their owner to the importing principal, and refuses any identifier collision instead of overwriting. Imports no secret, session, grant or approval row, so archived `approval.issued` events stay history |

`approval.issue` is the only way to obtain a `confirmation_id`. It returns a
`pending` approval that describes the action, the target, the impact level and
the scope, with a deadline; the owner confirms by naming that `approval_id` in
`project.delete`. Any retained mutation bumps the workflow revision, so an
approval issued before a change no longer matches and is refused. A consumed
approval authorizes exactly one deletion and survives the purge as content-free
evidence of the confirmation. The object and its presentation rules are in
[interfaces and protocol](INTERFACES_AND_PROTOCOL.md#approval-object).

For `project.list`, results are ordered by `workflow_id` ascending. `cursor` is
exclusive and contains the last workflow ID from the preceding page; the
default page size is 50 and the maximum is 100. `text_query` is a literal
substring search over title and objective, using ASCII case-insensitive
matching in both available storage adapters. The result carries
`workflows` and `next_cursor`; a missing cursor means there are no more results.
Each page is a separate read and is not a snapshot across concurrent changes.

`project.create` and `archive.create` receive no target workflow and no expected
revision. Every other operation that acts on a stored workflow requires
`workflow_id`; mutations, `project.delete` and `approval.issue` also require
`expected_revision`, while reads ignore it. A natural-language command that
cannot be translated unambiguously into a valid input returns
`needs_clarification`; it never bypasses this contract.

### Portable archive

`archive.create` is the management operation that makes the owner's data
portable, distinct from `project.export`: the export is a readable document
about one workflow, the archive is the complete, re-importable instance.

The archive is a ZIP container holding a `manifest.json` conforming to
`ArchiveManifest` and one JSON file per record type, each an array of canonical
documents: `workflows.json` holds `WorkflowState` documents (state, tasks,
decisions) and `events.json` holds `WorkflowEvent` documents. The manifest
declares `archive_version` (`1.0`), the creation time, the producer, the record
counts, the highest data class present, and one `{path, sha256, bytes}` entry per
file. The sums detect corruption; they do not authenticate the sender.

The archive contains no secret, session, grant, approval *record*, deletion
tombstone or command journal, and this slice has no attachments. Tombstones are
deliberately absent: deletion evidence is the job of the independent ledger.
The record files are the workflow history verbatim, so an `approval.issued`
event archived while its approval was pending still describes that approval —
identifier, scope and deadline — inside `events.json`. That is history, not a
usable confirmation: nothing in the archive recreates a pending approval, and
consuming one also requires the owner, the matching revision and an unexpired
deadline. Import must preserve that distinction.

Creation reads one consistent snapshot of the owner's history and appends no
event; a repeated `command_id` therefore returns a fresh archive rather than a
stored result, like any other read. The produced name combines the creation
instant with a digest of the contents, so two different archives never collide
and a caller that trusts the suggested name cannot silently overwrite one with
the other.

### Archive verification

A container is untrusted input. Before any restore trusts it, one verification
pass derives every fact from the bytes instead of believing the manifest:

- `manifest.json` satisfies `ArchiveManifest`, including the version constant;
- the container holds exactly the entries the manifest covers, once each, and
  nothing else — an omitted entry is data no sum protects, a repeated path hides
  one of the two;
- every declared file is present, with the declared size and SHA-256;
- every record satisfies its canonical document, as bytes the kernel could have
  written itself;
- the declared counts equal the number of records actually held;
- every event belongs to an archived workflow, and each workflow's events are
  numbered `1..n` with no gap and no repeat, so the history can stand alone;
- every workflow, task, decision and event identifier is unique inside the
  container, and every task dependency resolves to a task of its own workflow
  without a cycle, so the restored state can be read and transitioned;
- the declared `maximum_data_class` is at least the class of the records: a
  class may be raised but never lowered, otherwise D2 content could be filed
  where D2 is not allowed.

Verification is a local check, not a protocol command: it concerns bytes on a
filesystem, needs no principal, revision or stored state, and the kernel never
receives a file handle. It reports the manifest facts, one verified entry per
file, and the digest and size of the container itself.

It does **not** establish authenticity. The sums detect corruption and
accidental mismatch; anyone can rebuild a self-consistent archive. A recipient
who cares whether the file is the expected one compares the reported container
digest against a value received out of band.

The reader is bounded, because its input is hostile until proven otherwise. It
refuses a container larger than 32 MiB, one holding more than 8 entries, a
manifest larger than 4 MiB, and any single record file larger than 8 MiB. The
entry count is checked before any entry name is read, and each file is read
through a hard limit rather than trusted to match its declared size. Creation
applies the same ceilings, so the kernel never writes a container its own
reader would refuse. These are published constants (`MAX_CONTAINER_BYTES`,
`MAX_ENTRIES`, `MAX_MANIFEST_BYTES`, `MAX_RECORD_BYTES`); raising them is a
decision, not a tuning knob. The CLI additionally checks the file size before
reading, so an oversized file is refused without being loaded into memory.

The reader performs no decompression: it accepts the stored entries that
creation writes, and refuses a container whose entries use a compression method
it does not implement, naming the method. A copy re-packed by another tool with
its usual compression is therefore refused rather than read, which is a
limitation of the current reader, not a verdict on the records.

### Archive import

`archive.import` is the operation that makes the archive a restorable backup.
It carries the container beside the command, exactly like a session token, and
its payload names the `mode` and the container's `sha256`. The digest is the
owner's confirmation of the exact bytes that were previewed: a container that
differs by one byte is refused before any record is considered.

`preview` runs the same verification pass as `archive.inspect` and returns its
inspection, including the counts, the highest data class and the container
digest, without opening a write transaction. `apply` performs that pass again,
then restores `workflows.json` and `events.json` in one transaction. It is
owner-only because it is an explicit management action, and it applies only to
an empty instance: a merge or an overwrite would make the audit trail
ambiguous. When a stored workflow already uses an imported identifier, the
refusal names the colliding workflow rather than letting a database constraint
abort the write.

The importing principal owns every restored workflow. A restore normally
happens after a fresh bootstrap, which mints a new owner identifier; rebinding
is what makes the restored data reachable, and it does not grant the source
owner any access. The store writes no approval, session, grant, secret or
command-journal record from the container. Archived `approval.issued` events
remain in the event history with their identifier, scope and deadline, but no
`approval` row exists to consume, so they are evidence and never a usable
confirmation. The import's own idempotency lives in the command journal: the
same `command_id` with the same fingerprint replays its summary, while a
different fingerprint is an idempotency conflict. A failed import leaves no
partial state.

## Local identity and sessions

The pilot has exactly one owner and no account system. ADR 0005 fixes the
profile, and the kernel enforces it instead of trusting the adapter:

- `owner.bootstrap` creates the single principal from a passphrase of at least
  15 characters, read from standard input and never from the command line. Only
  an Argon2id PHC hash is stored; the passphrase is never written, logged or
  returned. A second bootstrap is refused, and the schema itself allows at most
  one `principal` row.
- `session.open` verifies the passphrase in constant time and mints a 256-bit
  opaque token, returned once. The `session` row stores only the token's
  SHA-256 digest, the principal, the creation time, the expiry and a revocation
  time. A session lasts 12 hours.
- `session.close` revokes a token. Revocation is idempotent: closing an unknown
  or already-closed token is not an error.
- `owner.rotate` changes the passphrase. The acting session is resolved before
  either secret is read, the old passphrase is re-verified, the new Argon2id
  hash is installed and every other live session of the owner is revoked in one
  immediate transaction; the result reports how many sessions it revoked. The
  new passphrase meets the same 15-character floor. A failed attempt — unknown,
  expired or revoked session, wrong old passphrase, weak new one — changes
  nothing.
- Every other command must present a token, through `--session` or `PAD_SESSION`.
  The kernel resolves it before reading the command's version, schema or
  payload. A missing, unknown, expired or revoked token is `unauthenticated`; a
  valid token that proves a different principal than the command claims is
  `forbidden`.
- `principal_id` in the envelope is a claim, and the kernel accepts it only when
  a live session proves exactly that principal. The token travels beside the
  command, never inside it, so a command cannot carry its own proof.
- With no owner bootstrapped, nothing runs: `session.open` and every command
  fail closed. There is no default, anonymous or development principal.

The `unauthenticated` code is non-retryable and distinct from `forbidden`: the
first says the caller did not prove who it is, the second says it proved a
different principal than the command names. Separating them keeps a rejected
identity from being mistaken for a policy denial.

There is no in-application recovery. With no live session, the only way back is
offline and owner-executed: take a copy of the database, delete every `session`
row and the single `principal` row, then bootstrap again. That issues a new
`principal_id`; command, approval and tombstone rows keep the identifier they
were written with, so recovered history names the old owner and nothing can
re-authenticate as it. Restoring a backup is the alternative: the copy keeps the
passphrase hash of its snapshot, so the passphrase that was current then still
opens a new session, while the sessions the snapshot held are revoked by the
restore. Rotation does not reach old backup generations — an old generation and
the passphrase from its time still authenticate against a restored copy — which
is why the medium must stay encrypted and the passphrase separate from it.

This is the localhost-only profile, not remote authentication. There is no
OIDC, no MFA and no password-reset flow, and no lockout beyond Argon2id's cost.
The browser interface described next uses the same local session model and
checks a derived CSRF token on every authenticated form. Before any use beyond
local development, ADR 0005 requires OpenID Connect and an explicit remote
identity decision. The PostgreSQL adapter has no session store, so the CLI
refuses to run commands against it rather than run them unproven.

## Local web interface

`pad-web` is the local owner interface required by ADR 0005. It is a loopback
adapter over the same kernel and store, not a second implementation of them.
The process binds `127.0.0.1` only, takes no host argument, runs in the
foreground under the owner's account (not root and not a daemon), and never
prints or logs the passphrase or session token. The port defaults to 8787 and
can be changed with `--port`.

Pages are server-rendered HTML with inline CSS and no script, frontend
framework or JavaScript dependency; the content security policy forbids script
entirely. Every response carries `Cache-Control: no-store`,
`X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`,
`Referrer-Policy: no-referrer`, the policy
`default-src 'none'; style-src 'unsafe-inline'; form-action 'self'; frame-ancestors 'none'; base-uri 'none'`,
and `Connection: close`; a header value containing a line break is dropped.
Dynamic text, including exported documents, is HTML-escaped. Request heads and
bodies are bounded, and a repeated form field is refused rather than silently
resolved. Connections are served one at a time, one request per connection.

The interface covers the owner's local flows: one-time owner setup, sign in and
sign out; projects (list, create, read, update and the full status transition
matrix, including completion evidence where each completion criterion is mapped
to retained event or task identifiers); tasks (add, update, ready, start, wait,
complete and cancel); decisions; Markdown and JSON export; and deletion. The
adapter builds a `KernelCommand` from the form fields and calls
`ApplicationService::authenticated`. It enforces no transition, revision,
ownership or validation rule itself: an action that the kernel does not allow is
refused with the kernel's error. The hidden revision field gives optimistic
concurrency, and a hidden per-form `command_id` makes a repeated submission
replay idempotently. Export renders the kernel's export document inside an HTML
page; it is not a file download.

Identity is the same owner session model as the CLI. With no owner
bootstrapped, `/` and `/login` redirect to `/setup`, where the owner enters the
passphrase twice; bootstrap succeeds once and redirects to `/login`, and a
second bootstrap submission is refused with `forbidden`. Sign in opens a session
through the store and sets the `pad_session` cookie with `HttpOnly`,
`SameSite=Strict`, `Path=/` and a 12-hour `Max-Age`. Every authenticated page
and form resolves that cookie through the store; an unauthenticated `GET`
redirects to `/login`, while an unauthenticated `POST` returns status 401.
Sign out revokes the session server-side and clears the cookie.

The CSRF token is derived, not stored:
`csrf_<hex>` of `sha256("pad-csrf-v1\n" || session_token)`. The session token is
256-bit random, lives only in the `HttpOnly` cookie and never appears in HTML,
so anyone able to compute the derived token already holds the session. Deriving
it keeps no second per-session secret in the database and makes revocation cover
the CSRF token automatically. Every authenticated POST must present the token
for the acting session in its form; a missing or stale token is refused with
status 403.

Two browser-boundary checks apply to every request. The `Host` header must
exactly name this loopback listener (`127.0.0.1:<port>` or
`localhost:<port>`), otherwise the request is refused with status 400; this is
the DNS-rebinding guard. On `POST`, when an `Origin` header is present it must
be `http://127.0.0.1:<port>` or `http://localhost:<port>`, otherwise the request
is refused with status 403; a missing `Origin` is accepted as a non-browser
client. The session cookie and CSRF token still apply to such requests.

Failures have distinct visible outcomes and change nothing: 400 for a malformed
request, form or `Host`; 401 for an unauthenticated POST or a wrong passphrase;
403 for a forbidden action, foreign `Origin`, repeated bootstrap or missing or
stale CSRF token; 404 for an unknown route or object; 405 for an unsupported
method; 409 for a revision or idempotency conflict; 422 for schema or validation
refusal; 503 for unavailable storage or a missing or unreachable dependency,
including the mandatory deletion-ledger mirror; and 500 for an internal error.
Deletion uses a kernel-issued single-use approval bound to the workflow revision
and still fails closed with 503 when no ledger mirror is configured, leaving the
workflow intact.

The web profile remains loopback-only. Remote access, OIDC and multi-user
behavior are still out of scope.

## Local backup and restore

Backups are an operational path outside the command envelope: they carry no
`KernelCommand`, mutate no workflow and append no event. `backup.create` and
`backup.restore` read their passphrase from standard input, like
`owner.bootstrap`; `backup.prune` reads none because it only lists or removes
sealed files.

`backup.create --db <path> --out <file>` takes a consistent `VACUUM INTO`
snapshot first, then reads the deletion ledger (`--ledger`, default
`<db>.deletion-ledger`), and builds one plaintext payload: a JSON manifest
(format `pad-backup/1`, creation time, SHA-256 of the database and of the
ledger, ledger high-water sequence) followed by the two blobs. It encrypts that
payload with ChaCha20-Poly1305 under a 256-bit key derived from the passphrase
with Argon2id (19 MiB, 2 passes, one lane, random 16-byte salt). The plaintext
snapshot lives in a private `0700` directory as a `0600` file and is removed on
every path. The sealed container (`PADBAK01`, salt, nonce, ciphertext) is written
to a private temporary file, flushed, and published with a hard link, which
fails atomically if the target already exists; a filesystem without hard links
falls back to a checked rename under the single-owner assumption. It refuses an
existing target, caps the snapshot and the backup file at 1 GiB because the local
profile holds them in memory, and never writes plaintext to durable storage.

Reading the ledger after the snapshot is a correctness rule, not an
optimization: a deletion records its durable intent before it purges, so a
ledger read at or after the snapshot contains the intent for any purge the
snapshot already reflects. Reading it first could let a concurrent deletion
commit between the two reads and leave a backup with no workflow and no evidence
of why it is gone. The passphrase has a 15-character floor.

`backup.restore --backup <file> --db <path>` decrypts, verifies both digests
and the manifest sequence, and refuses an existing database or ledger: a restore
is into a clean location. The supplied `--newest-ledger` must be at least as new
as the backup's high-water mark and must contain every intent the backup
records, otherwise the restore fails closed. The embedded ledger is used only
when the operator explicitly passes `--accept-embedded-ledger`, because that
ledger predates any deletion after the backup and could resurrect a deleted
workflow. It then writes the database and the chosen
ledger, opens the store so every intent is reapplied, revokes every session and
expires every pending approval from the snapshot, and only then reports success.
A wrong passphrase, a tampered file or an unreadable ledger is
`dependency_unavailable`.

`backup.prune --backup <dir> --keep-days <n>` expires daily generations by the
date in their file name. Without `--apply` it is a preview: it prints the kept
and expired files and removes nothing. With `--apply` it removes only regular
files named exactly `YYYY-MM-DD.padbak` whose age exceeds the window; the window
is inclusive, symlinks and directories are never followed, other names
(pre-upgrade copies included) are untouched, and the newest generation always
survives. A zero window, a file instead of a directory or a file that cannot be
removed is `dependency_unavailable`.

The encrypted file may live on a removable medium, but the medium, its physical
separation and the 30-day retention remain deployment evidence, not properties
of the code.
