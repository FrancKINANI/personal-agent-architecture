# Limitations and open questions

**Status:** living decision and readiness ledger. Updated 2026-10-14.
**Purpose:** distinguish genuine gaps from choices already settled, work that
needs evidence, and features deliberately deferred. The [decision register](DECISION_REGISTER.md)
is the compact accepted/open decision index; this file tracks closure criteria.

## Status meanings

- **Specified:** the required behavior or boundary is documented. It is not
  implemented or proven merely because it is written.
- **Open before code:** must be decided or explicitly bounded before the first
  application implementation begins.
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
| Product boundary | Private, single-owner agent system; multiple agents can use one kernel-governed authoritative history. Project tracking is the first vertical slice, not the whole product; no open-source release is planned | [Pilot scope](PROJECT_SCOPE_AND_PILOT.md), [core and modules](CORE_AND_MODULES.md), [ADR 0005](../adr/0005-initial-implementation-profile.md) |
| First environment | Start on the current Linux laptop, local interface, SQLite on local storage; do not confuse this with the 5–10 year target | [Deployment profile](DEPLOYMENT_AND_MODEL_DECISIONS.md), [ADR 0005](../adr/0005-initial-implementation-profile.md) |
| Durable kernel | Rust stable, authority and policy in the kernel, provider-independent domain contracts | [ADR 0005](../adr/0005-initial-implementation-profile.md), [core and modules](CORE_AND_MODULES.md) |
| Module trust boundary | Modules never receive implicit authority; executable modules stay outside the privileged kernel and use versioned protocols | [System spec](../specs/SYSTEM_SPEC.md), [module protocol](../contracts/MODULE_PROTOCOL.md) |
| Contract validation | JSON Schema Draft 2020-12; transitions, guards, examples and expected rejection reasons are machine-readable | [Schemas](../specs/schemas/), [contract examples](../specs/schemas/examples/README.md) |
| Persistence semantics | SQLite is the initial store; mutation, idempotency, revision checks, crash recovery, export, deletion, and restoration have written rules | [State and persistence](../specs/STATE_AND_PERSISTENCE_SPEC.md), [transaction protocol](../specs/TRANSACTION_AND_RECOVERY_PROTOCOL.md) |
| Learning | Means controlled preparation, evaluation, owner approval, activation and rollback of capabilities; no autonomous kernel or permission changes | [Capability lifecycle](LEARNING_AND_CAPABILITY_LIFECYCLE.md), [pilot scope](PROJECT_SCOPE_AND_PILOT.md) |
| Model use now | NVIDIA NIM hosted API is only an evaluation candidate for synthetic data; no paid use or real project data | [Model evaluation protocol](../specs/MODEL_EVALUATION_PROTOCOL.md), [deployment profile](DEPLOYMENT_AND_MODEL_DECISIONS.md) |
| Growth approach | Preserve replaceable boundaries, portable data and migration paths; add remote hosting, sync or multi-user behavior only after a concrete need | [Roadmap](../../ROADMAP.md) |

## Open before the first code

Review the recommended defaults in the
[first implementation profile](FIRST_IMPLEMENTATION_PROFILE.md), then accept,
change, or explicitly bound each one to the first vertical slice. These
decisions should not expand the pilot into a production platform.

| Question | Closure required | Why it blocks the first slice |
|---|---|---|
| Local owner authentication and bootstrap | Review the proposed local passphrase, session, and recovery path; explicitly defer OIDC/MFA to remote access | Identity and approval authority need a concrete path even without remote access |
| Database schema migrations | Review the proposed ordered, checksummed, forward-only migrations, backup-before-migration, and failure/restore behavior | Durable data cannot be entrusted to an evolving schema without a recovery rule |
| Rust workspace and boundary dependencies | Accept the proposed small workspace and dependency policy; select a Draft 2020-12 validator after confirming format enforcement, limits, and canonical-example compatibility | Avoid accidental framework choices that change the protocol or security boundary |
| First user interaction flows | Review the proposed project-ledger workflow, create/correct/cancel/export/delete paths, and visible error outcomes; approve/reject is reserved for model proposals or later capabilities | The approval model needs a usable and unambiguous presentation before it is implemented |
| Shared history and agent attribution | The command contract now carries attribution: `KernelCommand.origin` records `actor_type`/`actor_id`/`actor_version`/`proposal_ref` and `WorkflowEvent` mirrors it. Still define/accept the `AgentProfile` and kernel-issued invocation contract; use shared kernel-owned history with per-invocation projections, distinct agent identity/version and revision conflicts; include two profiles in first-slice acceptance | This is the central system model; the project workflow must not become separate agent-owned memories |
| Audit and diagnostics details | Review the proposed event fields, trace correlation, redaction, 30-day operational-log retention, and local-only diagnostics export | Existing policy says what to log, but operational diagnosis needs a precise first profile |
| First vertical slice and exclusions | Accept or adjust the project-ledger workflow and exclusions in the first implementation profile; keep external effects, executable third-party modules, remote access, and paid models out | Keeps implementation bounded while exercising the central architecture |

## Validate before real project data or pilot use

These are evidence gates, not documentation-only decisions.

| Item | Evidence needed |
|---|---|
| Laptop storage protection | Verify full-disk encryption and prove the owner can reboot and recover access |
| Independent backup | Select a separate physical backup target; encrypt it; back up a consistent SQLite snapshot and the deletion ledger |
| Restore and deletion | Restore into a clean location, apply the newest deletion ledger before opening service, and meet the documented RPO/RTO targets |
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
| Long-term model/provider strategy | Evaluation or privacy requirements cannot be met by the current route | Compare candidates against the same frozen corpus, actual cost, terms, quality and target hardware |

These are future design tasks, not proof that the current architecture is
inadequate. The [roadmap](../../ROADMAP.md) describes the 1-, 5-, and 10-year
evolution without promising that every capability will be built.

## Readiness status

The architecture and roadmap are organized for review, but the documentation
gate is **not yet closed**. The [first implementation profile](FIRST_IMPLEMENTATION_PROFILE.md)
provides recommended defaults, not accepted owner decisions. Before the first
application code, the owner must review and accept the first-slice boundary,
and the items in “Open before the first code” must either be specified or
explicitly excluded. The 50-case corpus is a separate gate before any
model-assisted capability; it is not required for a deterministic first slice
that explicitly excludes model-generated proposals.

After that review, update this ledger and the
[decision register](DECISION_REGISTER.md) together. A decision may be recorded
as accepted, bounded to a later feature, or deferred with a trigger. Keep the
implementation gate in the [roadmap](../../ROADMAP.md) closed until that work
and the applicable [acceptance requirements](../specs/ACCEPTANCE_AND_RELEASE_SPEC.md)
are satisfied.

No item in this ledger authorizes application code. The implementation gate is
defined in [the roadmap](../../ROADMAP.md) and [acceptance specification](../specs/ACCEPTANCE_AND_RELEASE_SPEC.md).
