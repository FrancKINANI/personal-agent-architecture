# Roadmap — Personal Agent Architecture

**Roadmap horizon:** 1, 5, and 10 years from the first implementation.
**Current phase:** the deterministic kernel foundation and gates 1, 3 and 4 are
implemented; gate 2's physical backup/deletion-ledger medium evidence remains
open, and agent runtime, model assistance, modules and external effects stay
deferred.

## Vision

Build a private, durable personal agent system that helps its owner carry work
and knowledge across projects, sessions, tools, specialized agents, and future
devices. The agents are pluggable workers; the kernel is the shared authority
and source of truth. The project starts on the current Linux laptop because
that is the available environment. The laptop is a starting constraint, not
the product's ceiling or its long-term architecture.

The system should remain useful as hardware improves and the owner's needs
grow. It must be possible to replace a model, interface, host, or storage engine
without transferring policy authority away from the kernel or losing the
owner's data. Growth is deliberate: every new capability earns its complexity
through a real need, a contract, an evaluation, and an operating procedure.

## Durable principles

These principles apply at every horizon:

1. **The kernel owns truth and policy.** Models and modules propose; the kernel
   validates identity, data routes, permissions, state transitions, and effects.
2. **Agents are not authorities.** A planner or agent runtime may choose among
   granted capabilities; the kernel grants, limits, validates, records, and
   revokes them.
3. **The trusted core stays small.** Keep probabilistic reasoning, plugin
   execution, integrations, and presentation outside the kernel's privileged
   policy core.
4. **Contracts outlive implementations.** Versioned protocols and portable data
   define boundaries. A provider or library does not define the domain model.
5. **Local-first, explicit egress.** D2 stays local by default. Unknown data
   fails closed. No provider fallback or reclassification happens silently.
6. **Human control stays real.** New capabilities and consequential effects are
   visible, evaluated, reversible where possible, and approved at the right
   scope.
7. **Data must survive change.** Versioned export, migrations, verified backup,
   recovery, and deletion behavior are core product properties.
8. **Observe the system, minimize retained content.** Measure decisions, calls,
   outcomes, limits, and failures; retain only the sensitive content required
   for the owner's explicit purpose.
9. **Scale follows evidence.** The design preserves seams for future growth;
   multi-device sync, public hosting, team use, and high availability are not
   implemented until a concrete need and consistency model justify them.
10. **Learning means controlled capability growth.** The system may prepare and
   evaluate capabilities. It does not rewrite its kernel, safety policy, or
   permissions autonomously.

## Roadmap by horizon

| Horizon | Product outcome | Main work | Exit evidence |
|---|---|---|---|
| **Now — deterministic kernel foundation** | A reviewable local command path with authoritative project state | Close gate 2: place the deletion-ledger mirror and encrypted backup generations on the verified separate encrypted medium, confirm 30-day retention there, and run the storage-scale restore rehearsal at the largest expected dataset. Keep model assistance, agent runtime, modules and external effects out until their contracts and evaluation gates are implemented | Kernel behavior conforms to schemas and transition rules; persistence and conflict tests pass; the physical medium and restore evidence are recorded; limitations are accurately documented; no claim of pilot readiness or authorization for real project data |
| **0–1 year — dependable local foundation** | A private single-owner agent system with shared authoritative history and reliable project tracking | Establish authenticated owner identity and agent provenance; kernel-built history projections; SQLite migrations; local interface; export/delete/backup/recovery; schema and transition conformance; evaluate a bounded model/harness only with synthetic data and zero-spend access | Acceptance and security gates pass; agents read/write only through kernel grants; shared history remains coherent and attributed; backup restoration and deletion recovery are demonstrated; no unapproved effects |
| **1–5 years — controlled capability platform** | A maintainable personal system with replaceable models, plugins and specialized agent workers, and optional stronger owner-controlled hardware | Add a tested harness, agent profiles, capability broker, versioned package registry and rollback; isolate executable workers; add integrations one at a time; evaluate local and approved hosted models on the same corpus; preserve export/import across storage changes | Each agent/plugin/integration has narrow grants, provenance, version compatibility, adversarial and task evaluations, budget/stop behavior, rollback and measured resource limits; no worker writes around the kernel |
| **5–10 years — broader personal infrastructure, if wanted** | A durable system that can use better hardware, modalities and trusted devices without losing one policy authority | Revisit multi-device synchronization, independent agent identities, delegated work, key rotation, recovery, backup regions, and conflict semantics; adopt mature inter-agent standards through adapters; replace single-host storage only when measurements justify it | Concurrent effects and revocations remain auditable and recoverable; cross-device policy is consistent; standards can evolve without replacing internal authority; operational complexity is justified by demonstrated use |

The horizons are planning windows measured from the first implementation, not
deadlines or promises that every feature will be built. A later phase may
remain deferred indefinitely if the owner does not need it.

These horizons are scenario planning, not a claim that a particular model,
agent framework, or interoperation standard will dominate. The durable bet is
that models will vary and improve faster than the owner's authoritative data
and safety rules should change. Preserve replaceable adapters, bounded grants,
portable state and evaluation evidence; choose concrete runtimes and protocols
when the corresponding capability is needed.

## What must be settled before pilot use or the corresponding feature

The deterministic kernel foundation is implemented, but that is not
authorization to deploy a pilot or entrust it with real project data. Resolve
these questions before enabling the relevant surface:

- the physical backup and deletion-ledger medium: place the ledger mirror and
  backup generations on a verified separate encrypted medium, confirm the
  30-day retention there, and rehearse restore at the largest expected dataset;
- local owner identity recovery and rotation: bootstrap, Argon2id hashing,
  opaque sessions, `owner.rotate` and the documented offline owner reset are
  implemented; OIDC/MFA remain gates before any remote access;
- migration rollback and restore on a real database: ordered checksummed
  migrations and backup/restore are implemented; rollback means restore from a
  verified backup, and the physical-medium rehearsal remains gate 2;
- the deterministic interface flows (setup, sign-in, project/task/decision
  actions, validation, conflict, forbidden and storage-unavailable outcomes)
  are implemented in loopback `pad-web`; agent-assisted correction,
  clarification and approve/reject beyond deletion belong to later capabilities;
- the audit/event fields, redaction policy, diagnostics, and trace lifetime;
- export, archive import, deletion, ledger, encrypted backup and restore are
  implemented in software; the physical target evidence above remains open;
- the deletion availability trade-off was accepted on 2026-12-06: deletion
  fails closed without a reachable ledger mirror and the workflow survives;
  verify it on the physical medium when it arrives, with a clear report that
  no purge occurred;
- the [pilot trial protocol](docs/architecture/PILOT_TRIAL_PROTOCOL.md) is
  proposed: after gate 2 closes, run its single-use conversation-capture and
  delayed-resumption trial and record the measures before adding model
  assistance.

The executable module sandbox, external secrets broker, remote OIDC provider,
multi-device synchronization, and deployment vendor do not block a
kernel-only local slice if that slice cannot invoke executable modules, access
external secrets, or accept remote traffic. Their requirements must be closed
before the corresponding feature is implemented or enabled.

The 50-case synthetic model corpus and candidate runs are required before
model-generated proposals can influence workflows, not before a deterministic
first slice that excludes model assistance.

## Build sequence for the kernel foundation and pilot

1. **Prove contracts first.** **Done:** the Node docs checker and the Rust
   validator agree on every canonical valid/invalid example, and all
   schema-defined commands are implemented rather than approximated.
2. **Complete core project and task commands.** **Done:** owner-scoped
   list/read, revision-guarded mutations, task dependencies and the full project
   and task transition matrix run through the kernel.
3. **Add recovery before relying on data.** **Implemented, physical evidence
   open:** ordered migrations, readable per-workflow export, the versioned
   archive with verification and restore into an empty instance, a kernel-issued
   deletion approval, local deletion with a content-free tombstone, a durable
   deletion ledger replayed on every open with an inter-process append lock and
   a mandatory off-host mirror, and a client-side encrypted backup with a
   clean-location restore path and previewed daily-generation prune are in
   place. Move the ledger mirror and backup generations to the protected
   physical target, verify its retention and repeat the restore on a
   production-size database before real project data is entrusted to the
   application.
4. **Add an authenticated local interface.** **Done:** `pad-web` binds the
   same session model through an `HttpOnly; SameSite=Strict` cookie, checks a
   session-derived CSRF token on every authenticated POST, refuses a foreign
   `Host` or `Origin`, serves script-free server-rendered HTML with no
   frontend framework, and exposes distinct validation, conflict,
   unauthenticated, forbidden and storage-failure outcomes without holding
   policy.
5. **Add model assistance behind an adapter.** Begin with deterministic
   behavior and a mock provider. Use NVIDIA NIM only for synthetic evaluation
   while its developer/trial access and free quota permit; never expose private
   project data or incur cost without owner approval.
6. **Add modules and integrations one at a time.** Declarative capabilities
   precede executable modules. External effects remain out of scope until the
   broker, approval binding, idempotency, and reconciliation are demonstrated.
7. **Release through evidence.** Version contracts, dependencies, evaluation
   sets, and migration records. Keep a release dossier and a tested rollback
   path. Security failures block promotion regardless of quality averages.

## Operating rules for the roadmap

- Keep application code private; repository visibility does not determine
  product distribution.
- No paid infrastructure or model usage is assumed. A costed proposal must
  come before any spend.
- Do not upgrade the architecture to “enterprise scale” speculatively.
- Do not treat a successful prototype as proof of backup, security, or model
  quality.
- Every roadmap change that affects a durable principle or accepted decision
  must update the relevant ADR/specification and this roadmap together.

## Related documents

- [Documentation map](docs/README.md)
- [Core, agents, and pluggable capabilities](docs/architecture/CORE_AND_MODULES.md)
- [Agent runtime and harness](docs/architecture/AGENT_RUNTIME_AND_HARNESS.md)
- [Product scope and first workflow](docs/architecture/PROJECT_SCOPE_AND_PILOT.md)
- [Pilot trial protocol](docs/architecture/PILOT_TRIAL_PROTOCOL.md)
- [ADR roadmap](docs/architecture/ADR_ROADMAP.md)
- [Architecture decision register](docs/architecture/DECISION_REGISTER.md)
- [Limitations and open questions](docs/architecture/LIMITATIONS_AND_OPEN_QUESTIONS.md)
- [Initial deployment and model profile](docs/architecture/DEPLOYMENT_AND_MODEL_DECISIONS.md)
- [Implementation specifications](docs/specs/README.md)
