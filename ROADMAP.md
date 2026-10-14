# Roadmap — Personal Agent Architecture

**Roadmap horizon:** 1, 5, and 10 years from the first implementation.
**Current phase:** documentation completion. No application code is authorized
by this roadmap.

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
| **Now — documentation gate** | A coherent, reviewable specification ready for implementation planning | Reconcile the open-questions ledger; record the proposed local identity/bootstrap, schema migration, observability, and first-slice profile; keep model evaluation and module isolation gates attached to the later features they govern | Every item marked “before code” is decided or explicitly bounded; cross-document references agree; the owner accepts the scope and unresolved risks |
| **0–1 year — dependable local foundation** | A private single-owner agent system with shared authoritative history and reliable project tracking | Implement one deterministic vertical slice in Rust; establish agent identity/provenance and kernel-built history projections; SQLite transactions and migrations; local interface; export/delete/backup/recovery; schema and transition conformance; measure a bounded model/harness only with synthetic data and zero-spend access | Acceptance and security gates pass; agents read/write only through kernel grants; shared history remains coherent and attributed; backup restoration and deletion recovery are demonstrated; no unapproved effects |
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

## What must be settled before the first code

The architecture is intentionally not at a “start coding everything” point.
Before implementation begins, close or explicitly bound these questions:

- the local owner identity and bootstrap/recovery path for a localhost-only
  application;
- the Rust workspace and dependency policy, including the JSON Schema
  validator and conformance command;
- database schema versioning and migration/rollback rules;
- the first interface's approval, correction, clarification, and error flows;
- the audit/event fields, redaction policy, diagnostics, and trace lifetime;
- which first vertical slice is in scope and what remains explicitly excluded.

The executable module sandbox, external secrets broker, remote OIDC provider,
multi-device synchronization, and deployment vendor do not block a
kernel-only local slice if that slice cannot invoke executable modules, access
external secrets, or accept remote traffic. Their requirements must be closed
before the corresponding feature is implemented or enabled.

The 50-case synthetic model corpus and candidate runs are required before
model-generated proposals can influence workflows, not before a deterministic
first slice that excludes model assistance.

## Build sequence after the documentation gate

1. **Prove contracts first.** Turn the existing schema examples and transition
   matrix into automated conformance checks in the Rust workspace. Fail closed
   on unknown fields, invalid formats, forbidden transitions, and missing
   guards.
2. **Build a thin vertical slice.** Normalize a local request, produce a
   typed command, validate it, persist one project mutation and its event
   atomically, then render the resulting state from storage.
3. **Add recovery before relying on data.** Implement migrations, idempotency,
   export, deletion ledger, backup, and restore exercises before real project
   data is entrusted to the application.
4. **Add model assistance behind an adapter.** Begin with deterministic
   behavior and a mock provider. Use NVIDIA NIM only for synthetic evaluation
   while its developer/trial access and free quota permit; never expose private
   project data or incur cost without owner approval.
5. **Add modules and integrations one at a time.** Declarative capabilities
   precede executable modules. External effects remain out of scope until the
   broker, approval binding, idempotency, and reconciliation are demonstrated.
6. **Release through evidence.** Version contracts, dependencies, evaluation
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
- [ADR roadmap](docs/architecture/ADR_ROADMAP.md)
- [Architecture decision register](docs/architecture/DECISION_REGISTER.md)
- [Limitations and open questions](docs/architecture/LIMITATIONS_AND_OPEN_QUESTIONS.md)
- [Initial deployment and model profile](docs/architecture/DEPLOYMENT_AND_MODEL_DECISIONS.md)
- [Implementation specifications](docs/specs/README.md)
