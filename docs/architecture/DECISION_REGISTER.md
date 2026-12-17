# Decision register and open items

## Design decisions already in place

| Topic | Reference decision | State |
|---|---|---|
| Product | Private personal system with a central kernel and pluggable capabilities; several specialized agents share a kernel-managed source of truth | Accepted provisionally, ADR 0001; refine identity and delegation in the planned ADRs |
| Agent model | The kernel owns the authoritative history; each agent receives a bounded projection and each contribution is attributed to its profile/version | Documentary basis in [Core, agents and capabilities](CORE_AND_MODULES.md) and [Runtime/harness](AGENT_RUNTIME_AND_HARNESS.md); ADR 0006 proposed |
| Human control | Prepare and test; explicit approval for activation and external effects | Accepted provisionally, ADR 0002 |
| Data | Classify before routing; refuse if no conformant destination | Accepted provisionally, ADR 0003 |
| First domain | Persistent project tracking as the first vertical slice; the product goes beyond this domain and the agent is only one component | Accepted provisionally, ADR 0004 |
| Permissions | Only the kernel grants bounded permissions; request and approval are distinct | Documentary basis, see `CAPABILITY_AND_PERMISSION_MODEL.md` |
| Impact | I0–I4; external effects are not authorized by a general approval | Documentary basis, see `ACTION_IMPACT_AND_APPROVAL.md` |
| Data classes | D0–D3 and unknown; restrictive composition; D3 is not transmitted to models or modules | Documentary basis, see `DATA_CLASSIFICATION_AND_ROUTING.md` |
| Machine schemas | UTF-8 JSON validated by JSON Schema Draft 2020-12 | Specification in `docs/specs/schemas/core-contracts.schema.json` |
| Schema validator | The `jsonschema` crate resolves Draft 2020-12 from the schema, with bounded input; the Rust kernel agrees with the Node checker on every canonical example and holds no domain policy | Implemented in `pad-kernel`, proven by `schema_conformance.rs` |
| Agent attribution | The command envelope carries non-owner origin fields; the current wire event exposes only generic actor fields, while `proposal_ref` is retained internally. Structured profile/version and proposal provenance in event and export projections is still required before agent execution | Schema `1.0`, [Interfaces and protocol](../specs/INTERFACES_AND_PROTOCOL.md), and [limitations](LIMITATIONS_AND_OPEN_QUESTIONS.md) |
| Command target | `workflow_id` and `expected_revision` live only on the envelope; operation `input` carries payload only | Schema `1.0` and [System specification](../specs/SYSTEM_SPEC.md) |
| Deletion approval | The kernel issues a single-use, expiring approval bound to the action, target and revision; the destructive command consumes it atomically inside its transaction and the row survives as content-free evidence. Issuing an approval is not approving the effect |`approval.issue` in the [System specification](../specs/SYSTEM_SPEC.md) and [transaction protocol](../specs/TRANSACTION_AND_RECOVERY_PROTOCOL.md) |
| Deletion-ledger mirror | The off-host mirror is mandatory and fail-closed for `project.delete`: no reachable mirror, no purge, and the workflow survives. The owner accepted the resulting unavailability on 2026-12-06, before the physical medium exists | Implemented in `pad-store`; the physical mirror medium is gate 2. [System specification](../specs/SYSTEM_SPEC.md), [state and persistence](../specs/STATE_AND_PERSISTENCE_SPEC.md), [limitations](LIMITATIONS_AND_OPEN_QUESTIONS.md#validate-before-real-project-data-or-pilot-use) |
| Portable archive | One versioned ZIP per instance: a manifest conforming to `ArchiveManifest`, canonical `WorkflowState` and `WorkflowEvent` record files, per-file SHA-256, no secret, session, grant, approval, tombstone or command journal | ADR 0005 and [the system specification](../specs/SYSTEM_SPEC.md#portable-archive) |
| Archive verification | Before a restore trusts a container, one local pass derives every fact from the bytes: contract, exact entry set, sizes and digests, record validity, counts, history attachment and sequence, and a data class that may be raised but never lowered. It proves integrity, not authenticity; the container digest is compared out of band | [Archive verification](../specs/SYSTEM_SPEC.md#archive-verification) |
| Archive import | `archive.import` previews or applies one verified container into an empty instance in one transaction, matching the announced SHA-256; it rebinds ownership, refuses collisions, and imports no session, grant, approval row or executable confirmation | Implemented; [System specification](../specs/SYSTEM_SPEC.md#portable-archive) |
| Private product | The software is meant to stay private and is not planned for open-source release | Owner decision; documentation repository visibility is distinct |
| Durable foundations | Rust stable, versioned contracts, out-of-process executable modules, stable internal identity, portable data | Architecture target, ADR 0005 |
| First deployment profile | Current Linux laptop, localhost-bound interface, local SQLite, no remote access or added server | ADR 0005; any scaling is deferred |
| Storage adapter boundary | The kernel owns the `Store` contract; SQLite is the initial local deployment. PostgreSQL exists as an optional adapter, not approved for real-data deployment until parity and recovery evidence is reviewed | Implemented in `pad-store`; selecting a backend opens a separate database and does not migrate or synchronize data |
| Recommended operational profile | Verify disk encryption, encrypted backup on a separate target, RPO/RTO targets ≤ 24 h | Recommendation in [`DEPLOYMENT_AND_MODEL_DECISIONS.md`](DEPLOYMENT_AND_MODEL_DECISIONS.md); support and evidence remain to be established |
| Long-term target | Hardware and functional evolution over 1, 5 and 10 years, without making the laptop a limit or adding complexity without need | [Roadmap](../../ROADMAP.md); synchronization, multi-device and multi-user are deferred |
| First implementation profile | Local single-owner profile, workflow path, migrations, local identity and sessions, loopback web interface, deletion ledger and encrypted backup/restore implemented; gate 2 physical medium and restore evidence still open | [First implementation profile](FIRST_IMPLEMENTATION_PROFILE.md); accepted and implemented for the deterministic foundation |

## Design defaults for the pilot

These choices aim to make the future pilot safe and limited in scope. They do
not select a technology:

- **One main owner**; no team sharing or multi-user role in the pilot.
- **Persistent project tracking** as the only initial functional scenario.
- **No external effect** in the pilot scope; no email, publishing, purchase,
  calendar or automatic notification.
- **External transfers refused by default** until a destination profile
  explicitly authorizes the class, purpose, region and retention.
- **D2 local by default**; D3 excluded from model/module contexts; unknown data
  not transmitted.
- **No generic system capabilities** such as shell, general network access or
  global filesystem access.
- **No automatic activation** of a module or silent update of its dependencies.
- **No high availability required in the pilot**. Availability is less important
  than coherence and controlled restoration; any uncertain state blocks effects.
- **Export and deletion per workflow** required as soon as durable storage
  exists.

## Durable foundations and initial profile

Functional, interface, state, security and delivery requirements are specified in
[`docs/specs/`](../specs/). [ADR 0005](../adr/0005-initial-implementation-profile.md)
separates the contracts that must last from the reversible operational choices.

| Architecture foundation | Durable commitment |
|---|---|
| Kernel | Rust stable; business and security logic independent of providers and interface |
| Contracts | Versioned protocols; kernel-side validation of messages and capabilities |
| Executable modules | Worker process separate from the kernel; OS sandbox required before untrusted execution |
| Identity | Stable internal principal identifier, distinct from the OIDC provider, the device and the session |
| Data | Versioned portable ZIP archive, JSON manifest, structured data and verified attachments; explicit migrations/import independent of the engine |
| Models | Replaceable adapters; routing by class/purpose/profile, with no authority granted to the model |

First deployment values:

| Element | Retained profile |
|---|---|
| Backend | Rust stable; no Python runtime in the service |
| Interface | Private single-user web, server-rendered HTML with no script or frontend framework in the current `pad-web` adapter (ADR 0005 permits minimal JavaScript) |
| Models | Replaceable adapter; NVIDIA NIM hosted API is a test candidate on synthetic data only; no cloud model authorized for project data |
| Storage | SQLite remains the initial local profile; PostgreSQL is now an available alternative adapter, selected explicitly |
| Modules | Declarative modules first; all executable code passes through a separate worker and compliant sandbox |
| Identity/network | Stable internal principal; localhost-bound interface; OIDC before any non-local use |
| Hosting | Current Linux laptop; no remote infrastructure required for the pilot |
| Retention | Configurable durations; start: workflows until deletion, logs 30 days, encrypted daily backups kept 30 days |
| Evaluation | Security 100%; quality ≥90% over at least 50 scenarios and ≥4/5 per dimension in human review |

These choices are starting values, not authorization to weaken the
specifications. New implementation scope still requires its relevant decisions
to be confirmed; the deterministic project/task slice does not imply that ADR
0005's pilot-readiness gates have passed.

The PostgreSQL adapter preserves the same workflow, task, event, revision and
idempotency contract. It does not install extensions or create RAG/document
tables automatically. PostgreSQL extensions (including `pgvector`) remain
deployment choices for a defined data domain; agents and capability plugins
still access data only through kernel-authorized interfaces. Selecting another
adapter points the application at that adapter's independent database; no
cross-engine data migration or live synchronization is provided yet.

## Technical decisions still open

| Decision | Criterion or requirement | To decide before |
|---|---|---|
| Provider/model and destination profile | Hosted NIM for synthetic tests only; terms and trial limits re-checked; no private project data transmitted | Evaluation via API; any real-data use stays blocked |
| Module invocation transport and framing | JSON Schema Draft 2020-12 compliance, versioning, limits and invocation identity | First executable module |
| Worker OS sandbox | OS-enforced boundary, default refusal of files/network/secrets and verifiable limits | Any executable module |
| OIDC provider and identity recovery | Identity verifiable by the backend, MFA, revocation and binding to approvals; immutable issuer/subject link | First use beyond local testing |
| Secrets broker and storage | Bounded operations without revealing values to the model, modules or logs | First integration needing a secret |
| Hosting provider/region and administration | Not applicable to the local pilot; document region, operator access, network, backups and cost before any scaling | Future remote deployment |
| Encryption and keys | Verify full-laptop encryption and recovery; the local backup container is implemented (`PADBAK01`, Argon2id-derived ChaCha20-Poly1305) | Real-data persistence; laptop state and physical backup medium to verify |
| Backup medium and restore evidence | Local encrypted backup, clean-location restore and daily-generation prune are implemented; place generations and the deletion-ledger mirror on the verified separate encrypted medium and record a production-size timed restore | Deployment with useful data; physical medium to verify |
| RPO/RTO targets | Initial recommended targets ≤ 24 h each; proof by a timed restore | Deployment |

## Operational decisions to make before deployment

- Who may administer the instance and recover access if the main adapter is
  unavailable.
- The ADR 0005 backup/retention profile must be applied; check whether a separate
  target is available and time its restore before useful data.
- Retention duration of refused proposals if they contain data beyond minimal
  metadata.
- Emergency suspension procedure, secret rotation, investigation and owner
  notification.
- Initial targets: RPO ≤ 24 hours and RTO ≤ 24 hours; they are verified only
  after a restore exercise on the chosen target.
- Update, rollback and integrity-verification procedure for modules.

Before these decisions, deployment is considered experimental and must not be
presented as highly available.

## Open decisions for evaluation

- Versioned synthetic corpus of at least 50 scenarios and a reproducible protocol
  in [`MODEL_EVALUATION_PROTOCOL.md`](../specs/MODEL_EVALUATION_PROTOCOL.md); no
  candidate has been evaluated yet.
- Adversarial cases for imported content, identity confusion, approval bypass and
  data leakage.
- Evidence-dossier format and exception status; no exception to the pilot's
  security gates.
- Numeric evaluation thresholds per domain before a module may be proposed for
  activation.

Security properties are blocking; a quality average cannot compensate for a
permission, approval, routing or recovery failure.

The per-phase closure ledger is in [Limitations and open
questions](LIMITATIONS_AND_OPEN_QUESTIONS.md). The long-term trajectory is in the
[roadmap](../../ROADMAP.md); these documents do not replace the normative
specifications.
