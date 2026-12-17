# First implementation profile

**Status:** implementation reference for the deterministic kernel foundation.
All schema-defined commands, local owner identity and sessions, archive
import, the deletion ledger, encrypted backup/restore and the loopback `pad-web`
interface are implemented; this profile does not claim pilot readiness or
authorize real project data while gate 2's physical backup/deletion-ledger
medium and production-size restore evidence are open.

This document turns the accepted local-first architecture into a bounded,
reviewable first slice. The product is a personal system with a central kernel
and multiple pluggable agents/capabilities. Project tracking is the first
vertical slice, not the product boundary. The profile exercises shared
authoritative history, owner control, and recovery without making the current
laptop the long-term ceiling.

## Goal and non-goals

The first slice should let one owner create and maintain a project workflow
across sessions, with a history that can be used by more than one agent
profile. It must prove that a request becomes a typed command, policy checks
run in the kernel, state and its audit event persist atomically, and the
interface renders the authoritative stored state.

The first slice does not execute third-party modules, call external services,
send messages, perform background actions, accept remote traffic, synchronize
devices, or send project data to a hosted model. It does not claim production
readiness or high availability.

Multiple agent identities and shared history are architectural requirements
from the start. The first executable slice may run one agent profile at a time
and may require owner review between turns; it must not encode separate,
conflicting authoritative histories per agent.

## Deployment and owner identity

- Run as a foreground or user-level process under the owner's ordinary Linux
  account. Do not run as root or install a system-wide daemon in the first
  slice.
- Bind the HTTP interface only to loopback. Reject unexpected `Host` and
  `Origin` values; do not expose a LAN or public listener.
- Use a one-time first-run setup flow to create the single internal owner
  principal and a strong owner passphrase. Store only a salted, memory-hard
  password hash. Do not create a default password, print a reusable secret to
  logs, or enable a support account.
- Authenticate browser sessions with opaque server-side session identifiers
  in `HttpOnly`, `SameSite=Strict` cookies. Apply CSRF protection to every
  authenticated state-changing request, expire sessions after 12 hours, and
  make logout revoke the session immediately; passphrase rotation revokes every
  other live session. Sign-in and logout use the same opaque token model in the
  local web adapter.
- Do not add OIDC or MFA to this localhost-only profile. Revisit identity,
  MFA, device binding, and recovery before any remote access or second device.
- Recovery for a forgotten passphrase is restore from a verified backup plus
  an explicit local owner reset procedure. Do not add a hidden password bypass.

The internal owner principal ID is stable across passphrase changes, data
exports, and future identity-provider changes. Agent identity is separate from
the owner principal, model provider, plugin package, device, browser session,
and request trace. Every agent-authored event records the responsible agent
profile/version and the initiating owner request where applicable.

Before the agent runtime is implemented, define an `AgentProfile` record and an
invocation envelope. At minimum the profile has a stable `agent_id`, immutable version,
manifest digest/provenance, declared purpose, requested capability IDs,
maximum data class, compatible model route, evaluation references and
activation status. The invocation envelope is kernel-issued and binds owner,
agent/version, task/workflow, context references, granted capabilities,
revision, deadline, budgets and trace. An agent-proposed mutation that the owner
approves is carried as a `KernelCommand` whose `origin` records `actor_type:
agent`, the agent `actor_id` and `actor_version`, and the originating
`proposal_ref`; the owner remains the authorizing `principal_id`. A manifest's
declarations are requests, never permission grants.

## Shared history across agents

The kernel owns one authoritative history and persistent state per authorized
owner/workflow scope. Agent profiles do not own private copies of that truth.
When an agent is invoked, the kernel constructs a task-specific projection
containing only the history, sources, classifications and state needed for
that task and allowed by its grant.

The first implementation's acceptance boundary includes at least two distinct
agent profiles using the same workflow sequentially, so that shared history
and attribution are exercised rather than merely described. The projection
preserves provenance and distinguishes owner-confirmed facts, agent proposals,
imported content, tool results and prior agent contributions.
Each agent response or mutation is attributed, validated against the same
current revision and recorded through the kernel. Agent-specific scratchpads,
summaries, embeddings or caches are derived data: they must be rebuildable,
versioned, scoped, and traceable to authoritative sources; they cannot silently
override shared state.

Two agents may propose incompatible changes. The kernel applies revision and
policy checks; it does not merge or accept competing writes silently. A
conflict is surfaced for reconciliation, and approvals never transfer from one
agent's proposal to another agent's modified proposal.

## First workflow and interface

The first end-to-end capability is a shared project ledger available to
authorized agent profiles:

1. Create a project with a name, goal, scope, and completion criteria.
2. Add tasks, set or change priority and status, and record dependencies.
3. View the project and task state, including source/provenance and the next
   action, across a fresh application session.
4. Correct a field or cancel a project with an explicit reason; enforce the
   existing transition guards and expected revision on every mutation.
5. Export a project, request its deletion, and inspect the result. Deletion
   and backup behavior must follow the persistence specification.

Use the already selected server-rendered HTML interface; the current `pad-web`
adapter ships no script or frontend framework (ADR 0005 permits minimal
JavaScript later). A direct user edit is an explicit command. A model-generated
proposal is visibly labeled and requires owner review before it is converted
to a command. Clarification, validation failure, conflict, storage failure,
and `state_uncertain` each have a distinct visible outcome; never present an
uncertain write as success.

No external-action approval flow is implemented because external effects are
excluded. The interface must still distinguish an owner's direct command from
an agent proposal, and retain the existing approval contract for future
capability activation.

## Runtime and dependency baseline

- Use a single Rust workspace and one deployable process initially. Keep
  domain types and policy independent of web, SQLite, and model-provider
  libraries.
- Define persistence contracts in the kernel and keep each engine's
  implementation behind that boundary. Compose SQLite as the initial trusted
  adapter in the application; it is statically selected, not a dynamically
  installed capability plugin. Capability plugins and agents never access the
  authoritative database directly.
- Keep the first workspace small: domain/contracts, kernel/application
  services, SQLite persistence, local web adapter, and a binary entry point.
  Split further only when a boundary or independent release need requires it.
- Pin the Rust toolchain for reproducible builds; commit `Cargo.lock` for the
  application; build with locked dependencies. Review new dependencies for
  maintenance, license, update path, and security advisories before adoption.
- The selected JSON Schema Draft 2020-12 validator is the `jsonschema` crate
  with default features disabled; its conformance must keep matching the
  canonical examples and it must not define domain policy.
- No model adapter is implemented in this slice. When model-assisted
  capabilities begin, start with a mock model adapter and deterministic
  rendering. NVIDIA NIM may be used only for synthetic evaluation under the
  existing zero-spend rule.

The current implementation uses no web framework, ORM, async runtime or logging
crate; `pad-web` uses the standard library HTTP/form/HTML helpers plus
`serde_json` and `pad-app` uses `rpassword` for terminal input. A later
component may select the smallest maintained library that meets the contracts.

## Persistence and migrations

- Use the documented SQLite transaction protocol: one authoritative local
  database, foreign keys enabled, guarded revisions, command idempotency, and
  state plus event written atomically.
- Treat SQLite as an initial implementation of the kernel-owned persistence
  contract, not as the owner of policy or as a capability plugin. Replacing it
  requires evidence that the new adapter preserves the contract's transaction,
  idempotency, ownership, migration, export and recovery guarantees.
- Keep schema migrations as ordered, versioned, checksummed SQL files shipped
  with the application. Apply each migration transactionally and record its
  checksum in the database.
- Before migrating a database that holds real data, require a verified
  consistent backup; the application does not take one automatically. Run
  integrity and schema checks for each migration. On failure, stop startup and
  restore the pre-migration backup; never continue with a partially migrated
  database.
- Do not run automatic reverse migrations. A downgrade uses a compatible
  application version and a verified restore or a separately reviewed,
  forward-only corrective migration.
- Exercise export, deletion-ledger propagation, backup, and clean-location
  restore before storing real project data. A local SQLite file alone does
  not satisfy backup or secure-deletion requirements.

## Audit, diagnostics, and retention

Every request gets a random trace ID. Persist domain audit events in the same
transaction as the state change, with at least: event ID, workflow ID,
sequence, timestamp, actor principal, actor kind, command ID, source type,
source reference when available, operation, prior/new revision, outcome, and
policy/contract version. Events record what changed and why without copying
whole prompts or unrelated project text.

Operational logs use the trace ID, component, severity, stable error code,
duration, and outcome. By default they must not contain prompts, model output,
credentials, session IDs, or workflow content. Redaction is applied before a
log sink; error reporting must not make network calls. The owner can export
diagnostics locally after reviewing/redacting them.

Keep domain history according to the workflow's retention and deletion rules.
Retain operational logs for 30 days and encrypted daily backups for 30 days as
the initial profile; propagate the deletion ledger to backups and apply it
before a restored service can read workflows. Verify the machine's full-disk
encryption and backup restore before pilot use. These are targets, not claims
that the current laptop is already configured or verified.

## Evaluation and release gates

Before a model-assisted feature is enabled, author and freeze at least 50
synthetic cases following [the evaluation protocol](../specs/MODEL_EVALUATION_PROTOCOL.md).
The set must cover all six required categories, expected state deltas,
clarification behavior, source references, forbidden claims, and severity.
Run the 10-case exploratory batch first. Run a full candidate evaluation only
while no-cost access is available and the current service terms permit it.

Before pilot use, demonstrate schema and transition conformance, all blocking
security cases, consistent export/import, backup restoration, deletion
propagation, and the documented recovery path. A passing model score cannot
override a security, persistence, or recovery failure.

## Deferred gates

The following are deliberately outside this first slice and require their own
review before implementation: executable module IPC and OS sandbox; secrets
broker; external integrations and action reconciliation; OIDC/MFA and remote
networking; multi-device synchronization; cloud hosting; multi-owner use; and
high availability. See the [limitations ledger](LIMITATIONS_AND_OPEN_QUESTIONS.md)
and [roadmap](../../ROADMAP.md).

## Accepted decisions and remaining evidence

The profile's deterministic choices are accepted and implemented: the local
passphrase/session model, the first workflow boundary, the migration policy,
retention targets and the loopback owner interface. What remains is not a
design decision but gate 2 evidence: place the deletion-ledger mirror and
encrypted backup generations on the verified separate encrypted medium, confirm
30-day retention there, and record a production-size timed restore before
storing real project data. The [decision register](DECISION_REGISTER.md) and
[limitations ledger](LIMITATIONS_AND_OPEN_QUESTIONS.md) track what remains open.
