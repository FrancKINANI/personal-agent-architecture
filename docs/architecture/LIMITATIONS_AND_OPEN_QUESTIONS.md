# Limitations and open questions

**Status:** living decision and readiness ledger. Updated 2026-12-17.
**Purpose:** distinguish genuine gaps from choices already settled, work that
needs evidence, and features deliberately deferred. The [decision register](DECISION_REGISTER.md)
is the compact accepted/open decision index; this file tracks closure criteria.

## Status meanings

- **Specified:** the required behavior or boundary is documented. It is not
  implemented or proven merely because it is written.
- **Open before pilot:** blocks using the application with real project data,
  not continued deterministic kernel implementation.
- **Validate before pilot:** a design exists, but evidence from the real
  environment or a conformance/security/recovery exercise is still required.
- **Open before feature:** blocks only the named future capability.
- **Deferred:** intentionally outside the present scope until an owner need or
  measurable constraint triggers the decision.

## Decisions already specified

These items are not open questions. Change them only through an explicit update
to their source documents and the decision register.

| Area | Current decision | Source |
|---|---|---|
| Local tamper model | The deletion ledger's append-only property is logical, not cryptographic: an attacker with write access to its directory can rewrite or delete old records without detection. The current threat model assumes the owner's filesystem permissions and the protected backup medium, and the inter-process lock only prevents accidental concurrent corruption. If a local write adversary enters scope, the ledger must be hash-chained with a separately held key or moved to an external append-only store; the mechanism must not claim immutability when the key and the ledger are compromised together | [State and persistence](../specs/STATE_AND_PERSISTENCE_SPEC.md), [transaction protocol](../specs/TRANSACTION_AND_RECOVERY_PROTOCOL.md) |
| Product boundary | Private, single-owner agent system; multiple agents can use one kernel-governed authoritative history. Project tracking is the first vertical slice, not the whole product; no open-source release is planned | [Pilot scope](PROJECT_SCOPE_AND_PILOT.md), [core and modules](CORE_AND_MODULES.md), [ADR 0005](../adr/0005-initial-implementation-profile.md) |
| First environment | Start on the current Linux laptop, local interface, SQLite on local storage; do not confuse this with the 5–10 year target | [Deployment profile](DEPLOYMENT_AND_MODEL_DECISIONS.md), [ADR 0005](../adr/0005-initial-implementation-profile.md) |
| Durable kernel | Rust stable, authority and policy in the kernel, provider-independent domain contracts | [ADR 0005](../adr/0005-initial-implementation-profile.md), [core and modules](CORE_AND_MODULES.md) |
| Module trust boundary | Modules never receive implicit authority; executable modules stay outside the privileged kernel and use versioned protocols | [System spec](../specs/SYSTEM_SPEC.md), [module protocol](../contracts/MODULE_PROTOCOL.md) |
| Contract validation | JSON Schema Draft 2020-12; transitions, guards, examples and expected rejection reasons are machine-readable | [Schemas](../specs/schemas/), [contract examples](../specs/schemas/examples/README.md) |
| Persistence semantics | SQLite is the initial local store; PostgreSQL is an optional adapter not yet approved for real-data use. Atomic mutations, idempotency, revision checks, ordered migrations, readable workflow export, a whole-instance portable archive with a local verification pass and a restore into an empty instance, a kernel-issued deletion approval, local deletion with a content-free tombstone, a deletion ledger replayed on every open and guarded by an inter-process lock with a mandatory off-host mirror before any purge, and a client-side encrypted backup with a clean-location restore path and a previewed daily-generation prune are implemented. The PostgreSQL adapter refuses deletion because it has no ledger. A verified physical backup medium and a production-size restore rehearsal remain open | [State and persistence](../specs/STATE_AND_PERSISTENCE_SPEC.md), [transaction protocol](../specs/TRANSACTION_AND_RECOVERY_PROTOCOL.md) |
| Learning | Means controlled preparation, evaluation, owner approval, activation and rollback of capabilities; no autonomous kernel or permission changes | [Capability lifecycle](LEARNING_AND_CAPABILITY_LIFECYCLE.md), [pilot scope](PROJECT_SCOPE_AND_PILOT.md) |
| Model use now | NVIDIA NIM hosted API is only an evaluation candidate for synthetic data; no paid use or real project data | [Model evaluation protocol](../specs/MODEL_EVALUATION_PROTOCOL.md), [deployment profile](DEPLOYMENT_AND_MODEL_DECISIONS.md) |
| Growth approach | Preserve replaceable boundaries, portable data and migration paths; add remote hosting, sync or multi-user behavior only after a concrete need | [Roadmap](../../ROADMAP.md) |

## Open before pilot use

The deterministic kernel, CLI and loopback owner interface are implemented, but
the system is still not ready for real project data: the physical backup and
deletion-ledger medium is not verified. Review the profile and close these
deployment and operational gates before pilot use.

| Question | Closure required | Why it blocks pilot use |
|---|---|---|
| Local owner authentication and bootstrap | Implemented: passphrase bootstrap, Argon2id hash, opaque 12-hour sessions, a kernel gate that requires the session to prove the claimed principal, `unauthenticated` on any missing, unknown, expired or revoked token, and `owner.rotate` re-verifying the old passphrase while revoking every other session. The loopback `pad-web` interface uses the same session model through an `HttpOnly; SameSite=Strict` cookie, checks a session-derived CSRF token on every authenticated POST, refuses a foreign `Host` or `Origin`, and carries no policy. Recovery is offline and owner-executed: a database copy, removal of the `session` and `principal` rows, and a new bootstrap under a new `principal_id`. OIDC/MFA stay deferred to remote access. | Recovering a lost passphrase is a manual procedure that changes the owner id and leaves historical rows naming the old one; the interface is loopback-only and still needs the physical backup evidence before real data. |
| Database schema migrations | The ordered, checksummed, forward-only runner is implemented for both adapters; still rehearse backup-before-migration and restore-from-backup on a real database before pilot use | Durable data cannot be entrusted to an evolving schema without a proven recovery rule |
| Rust workspace and schema validation | The workspace and Draft 2020-12 validator are selected and canonical examples pass; keep input-size/depth limits under review before exposing a network-facing interface. | A schema check alone does not bound all resource use at an external trust boundary. |
| First user interaction flows | The loopback `pad-web` interface implements project, task, decision, export and deletion flows with visible validation, conflict, unauthenticated, forbidden and storage-unavailable outcomes. Still open: correction and clarification flows tied to model proposals, and approve/reject beyond deletion, which are reserved for later capabilities. | The deterministic owner flows exist, but the agent-assisted interaction model does not; the interface must not become the place where missing policy is invented. |
| Shared history and agent attribution | The command envelope validates non-owner `origin` fields and the store retains proposal attribution. The wire `WorkflowEvent` and readable export do not yet expose structured agent identity/version and `proposal_ref`. Define `AgentProfile`, the kernel-issued invocation contract and per-invocation projections, then complete event/export provenance before agent execution. | No agent runtime or agent-authorized command path is implemented. The deterministic kernel foundation is not the agent-enabled pilot. |
| Audit and diagnostics details | Review the proposed event fields, trace correlation, redaction, 30-day operational-log retention, and local-only diagnostics export | Existing policy says what to log, but operational diagnosis needs a precise first profile |
| Export, deletion and recovery | `project.export` produces a readable per-workflow document; it is not the portable archive. `archive.create` writes the whole instance as the ADR 0005 ZIP with a manifest and per-file SHA-256, but it is plaintext — anyone holding the file reads every project. A verification pass checks a container against its own manifest and the canonical contract, and reports the container digest; that proves integrity, not authorship, because a self-consistent archive is trivial to rebuild. The reader implements stored entries only, so a container re-packed with another tool's default compression is refused rather than read. `archive.import` previews a container, then restores it into an empty instance in one transaction, rebinding ownership to the importing principal and refusing identifier collisions. It imports no approval, session or grant, so an `approval.issued` event archived while its approval was pending stays history and never becomes a consumable confirmation. `approval.issue` issues a single-use, expiring confirmation bound to the workflow revision, and a local `project.delete` consumes it atomically while retaining a content-free tombstone, the consumed approval and a minimal receipt. Before purging, `project.delete` appends a minimal intent to an append-only local deletion ledger, copies it to the mandatory off-host mirror with an atomic `fsync`ed replace, and fails closed if either write cannot be confirmed; every store open replays the ledger, so restoring an older snapshot does not resurrect a deleted workflow. The PostgreSQL adapter refuses deletion because it has no ledger. `backup.create` seals a consistent snapshot and the ledger with Argon2id-derived ChaCha20-Poly1305, and `backup.restore` refuses a non-clean target, applies the embedded or a newer ledger before serving, and revokes snapshot sessions and pending approvals. There is no separate approve/reject command, explicit revocation or approval for any action other than deletion, and the approval rests on the session-proven principal, not a claim in the command. Move the ledger mirror and backup generations to a verified physical target, confirm its 30-day retention, and repeat the clean-location restore on a production-size database before storing real data. | Local persistence operations do not by themselves satisfy portability, secure deletion policy or recovery requirements. |

## Validate before real project data or pilot use

These are evidence gates, not documentation-only decisions.

| Item | Evidence needed |
|---|---|
| Laptop storage protection | Verify full-disk encryption and prove the owner can reboot and recover access. Current evidence: root is a LUKS2 mapping and swap is `zram`; the reboot-and-recover exercise is still missing |
| Independent backup | The backup medium is selected (dedicated USB 3.2 Gen 2 SSD, 500 GB–1 TB, LUKS2, mounted on demand); the purchase is pending. Daily generations expire through `backup.prune` (preview by default, newest always kept). Verify the device, set up LUKS, prove the 30-day generation listing on it and record the device identity |
| Restore and deletion | A clean-location restore with the newest ledger is rehearsed at toy size and at 5,000 workflows / 305,000 rows with `scripts/backup-rehearsal.py` (1.08 s restore, 222 MiB peak RSS, all counts verified). Repeat on the selected medium with the largest expected dataset and record the RPO/RTO |
| Deletion availability trade-off | Owner accepted on 2026-12-06: `project.delete` fails closed without a reachable, configured ledger mirror and the workflow survives. Verify on the physical medium when it arrives: unplug it, attempt a deletion, confirm `dependency_unavailable`, the intact workflow and a clear report that no purge occurred |
| Pilot trial | After gate 2 closes, run the proposed single-use trial in [PILOT_TRIAL_PROTOCOL.md](PILOT_TRIAL_PROTOCOL.md) and record time saved, resume quality, memory errors, misattributed facts and corrections; the synthetic mechanics check on 2026-12-17 is not a trial |
| Model-assisted capability | Before enabling it, run the exploratory synthetic batch and, if justified within free quota, the frozen 50-case evaluation; record model, prompt, rubric, host, quality, latency, and errors |
| Security behavior | Demonstrate all blocking security and transition cases at 100%; a design statement is not proof of a running system |
| Release and recovery procedure | Record versions, backup, rollback, owner shutdown and recovery steps; rehearse them before relying on the pilot |

NVIDIA NIM trial access remains evaluation-only. If free access is unavailable,
unclear, or exhausted, stop the evaluation run; do not buy credits or send real
project data to compensate.

## Open before executable modules

The protocol and process boundary are specified; the following runtime details
remain open until a first executable module is actually in scope:

- worker transport and local IPC framing/authentication;
- module discovery and registry reconciliation (explicit scan/activation,
  not silent filesystem-watch activation);
- worker start, health, cancellation, timeout, resource limits, shutdown and
  crash behavior;
- the Linux isolation mechanism and its testable guarantees for filesystem,
  network, process, secrets, and resource access;
- artifact provenance, digest/signature trust, dependency pinning, updates,
  compatibility, rollback, and suspension;
- compatibility negotiation for protocol and schema versions.

The module-to-module decision is already kernel-mediated. Direct module calls
are not part of the design. A Rust trait or dynamic library inside the
privileged kernel is not a substitute for the versioned process boundary.

## Open before agent-controlled tool use

- Define the agent profile/manifest schema, identity and version semantics,
  installation provenance, activation, suspension and removal lifecycle.
- Specify the harness state machine, step and call budgets, deadlines,
  cancellation, retries, and the `state_uncertain` stop behavior.
- Define short-lived invocation grants bound to agent, workflow, resource,
  operation, data class, limits, approval and revocation.
- Define child-agent delegation as an intersection of parent authority and
  task scope; agents cannot grant or retain authority for their own children.
- Evaluate complete agent runs, including model, harness, memory/context,
  tools and human approval, with adversarial and long-horizon cases.
- Establish operational signals and owner-visible stop/suspend behavior while
  minimizing retained prompts and private content.

The [agent runtime and harness document](AGENT_RUNTIME_AND_HARNESS.md)
specifies the architectural baseline. The concrete state machine, worker
containment and metrics remain feature-gated. See the [ADR roadmap](ADR_ROADMAP.md)
for the decisions that must be recorded before activation.

## Open before model-assisted capabilities

- Author and freeze at least 50 synthetic evaluation scenarios with initial
  state, request, expected state delta, source references, prohibited claims,
  severity, and scoring rubric. The [evaluation protocol](../specs/MODEL_EVALUATION_PROTOCOL.md)
  defines the corpus shape but is not the corpus itself.
- Run the exploratory batch and full evaluation only under the current
  no-cost, synthetic-data-only NVIDIA NIM profile. A candidate remains
  disabled if access, terms, corpus, or results are inconclusive.

These requirements do not block a deterministic first slice that cannot send
project data to a model. They must be closed before any model-generated
proposal can influence a workflow.

## Open before external integrations or remote access

- Implement the secrets broker and define key storage/rotation before any
  connector receives a credential.
- Define per-destination data profiles, egress controls, rate limits, and
  failure behavior before any private content can leave the laptop.
- For any consequential external action, define idempotency and reconciliation
  with the service before activation.
- Choose an OIDC provider, MFA, remote network policy, and account recovery
  before accepting access beyond localhost.
- Reassess host, region, encryption, administration, cost and backup location
  before moving data to a server or managed service.

## Deferred until a demonstrated need

| Capability | Trigger for reopening | Work required before implementation |
|---|---|---|
| Multi-device read/write sync | Owner needs to use or edit the same workflows from more than one device | Define conflict resolution, ordering, offline writes, identity/device revocation, encryption and restore semantics |
| Server or cloud hosting | Laptop availability, performance, or access needs are no longer sufficient | Review operator access, region, network boundary, key custody, backup, budget, and data-class routing |
| Multi-owner or team use | Explicit requirement to share workflows or delegate authority | Define tenants, roles, ownership, sharing, revocation, audit and recovery; do not infer team semantics from the single-owner model |
| High availability or distributed storage | Measured availability or write-concurrency need exceeds the single-host profile | Define consistency for approvals/events, split-brain handling, failover and restore; test before claiming HA |
| Agent-to-agent delegation | A concrete use case needs another agent to act | Define principal identity, delegated capabilities, expiry, audit, revocation, data class and approval chain |
| Second live storage adapter | An owner need or portability/capacity constraint SQLite cannot meet requires another live backend; no such need is demonstrated yet | Freeze the PostgreSQL adapter at its current scope and do not add new store features to both adapters by default. The current adapter is ~2,000 lines, needs its own dependency and CI PostgreSQL service, has one direct lifecycle test, and lacks identity/session, deletion ledger and backup; giving it parity would duplicate implementation and recovery evidence. Revisit only with a measured need or a specific portability test |
| Long-term model/provider strategy | Evaluation or privacy requirements cannot be met by the current route | Compare candidates against the same frozen corpus, actual cost, terms, quality and target hardware |

These are future design tasks, not proof that the current architecture is
inadequate. The [roadmap](../../ROADMAP.md) describes the 1-, 5-, and 10-year
evolution without promising that every capability will be built.

## Readiness status

For a slice-by-slice record of what is implemented, how it was proven and the
ordered next gates, see
[Implementation status and handoff](IMPLEMENTATION_STATUS.md).

The deterministic kernel foundation and gates 1, 3 and 4 are implemented; the
system is **not pilot-ready**. Every schema-defined command and the local
identity, session, archive, deletion-ledger and encrypted backup paths exist,
together with the loopback-only owner interface `pad-web` and the `pad-app` CLI.
The deletion ledger is replayed on every open and requires its mandatory off-host
mirror before any purge; the backup container uses Argon2id-derived
ChaCha20-Poly1305 with clean-location restore and previewed daily-generation
prune. What remains open is gate 2's physical evidence: the verified separate
backup/deletion-ledger medium, 30-day retention there and a production-size
restore rehearsal. The confirmation proves the scope and the intent, and the
session proves the principal; neither proves that the owner understood the
consequence. Do not use the implementation as the authoritative store for real
project data. The 50-case corpus remains a separate gate before any
model-assisted capability. The proposed
[pilot trial protocol](PILOT_TRIAL_PROTOCOL.md) prepares one small-scale
conversation-capture and resumption use case but is not evidence of usefulness
until it is run; the 2026-12-17 check covered only synthetic mechanics.

Three residual limits sit under that boundary and are not yet closed:

- The local identity profile rotates a passphrase only while a live session
  proves the caller; recovery has no in-application path. Losing the passphrase
  means an offline procedure: copy the database, delete the `session` and
  `principal` rows, bootstrap again. That changes the owner id, and history
  written by the old owner keeps the old string. An old backup generation still
  accepts the passphrase it was created under against a restored copy.
  `session.open` has no lockout or rate limit, so an attacker who can run the
  binary can make repeated guesses, slowed only by Argon2id's cost. It is a
  localhost profile with one owner, not remote authentication.
- The optional PostgreSQL adapter has no transport security (`NoTls`): it
  refuses every non-loopback host before opening a connection, so it can only
  serve a local database until TLS support is added. It also has no session
  store, so the CLI refuses to run commands against it.
- `archive.inspect` is bounded rather than trusting its input: it refuses a
  container above 32 MiB, more than 8 entries, a manifest above 4 MiB and any
  record file above 8 MiB, and the CLI checks the file size before reading, so
  an oversized file is refused instead of being loaded. Creation applies the
  same ceilings, so the kernel never writes a container it would refuse.

Agent execution is not implemented, so its security controls wait until that
boundary exists. When the runtime is introduced, prompt injection and excessive
agency need explicit treatment, starting from the
[OWASP prompt-injection guidance](https://genai.owasp.org/llmrisk/llm01-prompt-injection/)
and the
[OWASP excessive-agency guidance](https://genai.owasp.org/llmrisk/llm062025-excessive-agency).

Update this ledger and the [decision register](DECISION_REGISTER.md) when these
gates close or their scope changes. Application implementation and pilot
readiness are separate states.
