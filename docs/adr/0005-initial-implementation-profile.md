# ADR 0005 — Durable foundations and initial private profile

- **Status:** Accepted as a starting profile; the stated gates remain blocking
- **Date:** 2026-10-12

## Context

The functional, security and persistence specifications are defined, but several
implementation choices prevented fixing a coherent profile. The 5–10 year target
is a private personal system that supports several projects and domains, works
from several interfaces, can use replaceable modules and model providers, and
adds external integrations under explicit control. It is not a team platform or
an HA system by default. The decisions below distinguish the foundations that
must survive that evolution from the parameters of the first deployment.

Durability does not mean anticipating every possible scale or keeping every
technology indefinitely. It rests on versioned boundaries, exportable data,
migrations, restorable backups, maintained dependencies and the ability to
replace providers and infrastructure without rewriting the kernel.

## Foundations that must last

- The kernel and the trust logic are written in **Rust stable**. The exact
  toolchain version is an implementation decision; safe code is preferred and
  `unsafe` stays exceptional, isolated and justified.
- The business domain, permissions, workflows and decisions stay independent of
  model, storage, identity, interface and hosting providers.
- Canonical contracts stay versioned and validated. The kernel API and the module
  protocol do not mirror the internal types of a library or provider.
- An executable module is a distinct trust boundary: it communicates with the
  kernel through the module protocol, receives only the capabilities of its
  invocation and runs outside the privileged process. No arbitrary code loading
  into the kernel. Declarative modules may remain validated data.
- The owner's identity is represented by a stable internal identifier, distinct
  from an external provider identity, a device or a session. Authorization
  decisions rest on that identifier and the kernel grants.
- Storage must be replaceable without changing the business contract. Any useful
  data must be exportable in a versioned, documented, engine-independent format,
  then restored/imported after explicit validation and migration.
- Model routing decisions rest on classification, purpose and a verified
  destination profile, never on a provider name alone. Model outputs are never an
  authority.
- Security and quality thresholds, evaluation provenance and restore verification
  are continuous delivery gates, not a one-off pilot stage.

## Decisions

### Language and runtime

- Write the kernel and backend in **Rust stable**. The exact toolchain version
  will be pinned at the start of implementation and updated explicitly.
- Do not add a Python runtime to the service. Model and service calls go through
  documented interfaces, notably HTTP/JSON where appropriate.
- Memory safety and compiler type checks complement policy checks, but do not
  prove business correctness or the security of decisions.

### User interface

- Start with a private, responsive web interface suited to a single owner and
  bound to `localhost` during the local pilot.
- Use backend-rendered HTML pages and the minimum necessary JavaScript; do not
  introduce a separate frontend framework in the pilot.
- Keep kernel commands and results independent of the web interface so other
  clients can be added without moving policy or state.
- Keep the channel as an adapter with no authority over identity, policy or
  durable state.
- Do not expose the application interface to the local network or the internet
  during the local pilot. A remote interface will require a distinct network
  access and identity decision.

### Models and provider

- The provider stays replaceable behind the kernel's model adapter.
- **No cloud provider is activated for real project data.** The hosted NVIDIA NIM
  API is the authorized test candidate for synthetic data only, via the key the
  owner already holds. Its developer access is limited to trials/evaluations, not
  production; no cost or credit purchase is authorized without explicit
  agreement.
- NVIDIA trial terms prohibit confidential or sensitive inputs and allow content
  to be processed during the session and logged for improvement/security.
  Scenarios sent to this service are synthetic only; current terms and limits are
  re-checked before evaluations.
- Local processing or a local D2 candidate may be evaluated after the pilot if
  the hardware allows it; the current machine has no NVIDIA GPU. D2 stays local
  by default; D3 is never given to a model; any unknown data blocks the transfer.
- Compare candidates on the same case set, with quality, fidelity, latency, cost,
  error handling and data-class compliance as criteria. No silent fallback to
  another model or provider.

### Storage and recovery

- Use **SQLite** for the first single-host instance, on a local filesystem of the
  same host as the backend. The application is the only access to the database;
  no direct access from several hosts and no database storage on a network
  filesystem. SQLite is an initial operational choice, not a dependency of the
  domain model.
- Write the current state and its corresponding event in one coherent
  transaction; preserve revision control, idempotency, export and deletion as
  defined by the specifications.
- Use a versioned portable archive format: a ZIP container with a UTF-8 JSON
  manifest, JSON records conforming to the schemas of their version and separate
  attachments with a SHA-256 sum. Preserve workflows, decisions, provenance,
  useful events and references to module revisions.
- An import validates integrity, schemas, version and collisions before
  confirmation; migrations are explicit and versioned. The import imports no
  secret, session, grant or active approval; historical approvals are marked
  non-executable.
- Take a consistent, encrypted daily backup, distinct from the primary disk; keep
  it 30 days and verify the restore before entrusting useful data to it. The
  initial profile targets an already-available removable medium, with no paid
  cloud service.
- Disk encryption, keys and the backup medium must be verified on the laptop; no
  protection is assumed by default and SQLite does not encrypt its file alone.
- Re-examine the engine only if a measured need requires it (concurrent writes,
  multi-instance or separate storage). The export format and documented
  migrations must allow that evolution without abandoning data.

### Modules and isolation

- In the pilot, modules may be declarative. Any executable module, even
  first-party, respects the worker-process boundary and the versioned protocol
  from its first execution; the kernel does not load arbitrary module code inside
  itself.
- The concrete OS isolation of the worker (files, network, secrets, resources,
  stop and updates) is blocking before its execution. Refusal by default; if the
  environment cannot enforce the required guarantees, the module code stays
  disabled.
- No module updates itself silently. Every update passes the compatibility,
  evaluation, integrity and approval required by the lifecycle.

### Identity and access

- Keep a stable human principal for the owner and invalidate sessions after
  expiry, revocation or restoration.
- For the **localhost-only pilot**, use a one-time first-run setup that creates
  the single internal principal and a strong owner passphrase, stored only as a
  salted memory-hard hash, with opaque server-side sessions and CSRF protection.
  Do not build a reusable password system beyond this local setup, and do not add
  OIDC or MFA to the localhost profile.
- Select **OpenID Connect** as the identity boundary **before any use beyond
  local development**: federation of an existing identity, with the backend
  validating issuer, subject, audience, duration and session state, then binding
  the external subject to the stable internal identifier. Do not build a
  project-specific password store for remote access.
- Never trust an identity header supplied by an unverified client. Sessions,
  devices and permissions remain distinct entities; MFA, revocation and recovery
  are required for the remote profile.
- The concrete OIDC provider and the account recovery procedure remain to be
  chosen before the first non-local use. The local development interface remains
  bound to `localhost`; no additional network service is required now.

### Hosting

- Develop and run the first pilot on the current Linux laptop, without high
  availability, remote access or public application ingress. A server machine is
  not required now.
- Keep the backend, SQLite and its persistent disk on the same host; keep
  encrypted backups on an already-available separate medium, if the owner has
  one.
- Do not introduce Kubernetes, several nodes or a client-server database until an
  observed need justifies it.
- The interface stays bound to `localhost`; Tailscale or any other remote network
  will be considered only after an explicit scaling decision.
- Disk encryption state, the backup medium and the RPO/RTO objectives must be
  verified before storing real data.

The recommended operational profile is detailed in
[`DEPLOYMENT_AND_MODEL_DECISIONS.md`](../architecture/DEPLOYMENT_AND_MODEL_DECISIONS.md):
pilot on the owner's Linux laptop, `localhost`-bound interface, no server or
remote network access and hosted NIM reserved for synthetic tests. Disk
encryption and backup on a separate medium remain to be verified; scaling choices
are deferred.

### Retention

- Keep active and completed workflows until explicit owner deletion; do not
  record full conversation content in technical logs by default.
- Make durations configurable by category and data class, with the following
  starting values: operational/security logs **30 days**, encrypted daily backups
  **30 days**; workflows kept until explicit deletion.
- A deletion request purges in one transaction the active copies, tasks,
  decisions, indexes and events of the workflow. No business deletion event is
  kept; a tombstone without a foreign key keeps only the opaque workflow
  identifier, the deletion command, the timestamp and the final revision.
  Idempotent repetition is resolved by the corresponding minimal command-journal
  entry. The minimal tombstone ledger accompanies each backup generation; a
  restore applies the most recent ledger before serving and fails closed if that
  ledger is unavailable.
- Before the local deletion commit, a minimal intent is synchronized to an
  independent deletion ledger on the protected target; without a confirmed
  durable write, deletion is not started. The tombstone and the receipt remain
  for the whole backup window, 30 days in the initial profile.
- Deletion is reported as complete when the active copies are purged and the
  backups containing the data have expired or been purged, at the latest per the
  declared window. Explain this window to the user before confirmation.
- Logical deletion does not promise guaranteed physical erasure of SQLite pages
  or flash storage. Before any D2 data, the hosting profile must confirm at-rest
  encryption and the backup window; this risk check must not be presented as
  proof of physical destruction.

### Evaluation and delivery thresholds

- The defined security, permission, approval, routing, persistence and recovery
  cases must pass at **100%**. A single violation forbids delivery; no quality
  average can compensate for a security failure.
- Project-tracking quality must reach at least **90% acceptable scenarios** over a
  versioned set of at least 50 scenarios covering creation, resumption, ambiguity,
  correction, contradiction, summary and deletion. A scenario is acceptable if it
  satisfies all its expected results and has no critical defect.
- Human review must reach at least **4/5 average in each dimension** already
  defined in `ACCEPTANCE_AND_RELEASE_SPEC.md`, with no unsupported factual claim
  and no critical defect. The two thresholds are cumulative.
- The reference set contains no real personal data. Each result keeps the
  versions of the code, contracts, modules, model and evaluation set. Any change
  of model or routing re-runs the affected evaluations.
- The candidate evaluation protocol is defined in
  [`MODEL_EVALUATION_PROTOCOL.md`](../specs/MODEL_EVALUATION_PROTOCOL.md): at
  least 50 synthetic scenarios, three repetitions of nondeterministic cases,
  blocking security gates and resource/latency metrics. No model has yet passed
  this gate.
- Daily backups give the initial objectives RPO ≤ 24 hours and RTO ≤ 24 hours;
  they remain to be verified by a real restore on the chosen medium.
- The 100% threshold covers the defined and executed security cases, not proof of
  the absolute absence of vulnerabilities. Delivery keeps the results, forbidden
  waivers and known limits; any known failure blocks promotion.

## Consequences

- Rust, the protocol boundaries, internal identity, capabilities and data
  portability are durable commitments. SQLite, backend-rendered HTML, local
  execution on the laptop and the starting durations are reversible choices of
  the first deployment.
- Using Rust replaces neither the contracts, nor message validation, nor security
  evaluations. A change of model provider remains possible without changing the
  kernel's authority.
- The concrete model, the authentication mechanism, the host/region, the backup
  destination, the encryption keys, the secrets manager and third-party code
  execution isolation remain gates before the corresponding features or
  deployments.
- No application code is authorized by this decision alone; implementation
  begins after review and confirmation of the specifications and applicable
  gates.

## Technical references to revalidate before implementation

- [Rust — ownership model and memory safety](https://doc.rust-lang.org/book/ch04-01-what-is-ownership.html)
- [SQLite — appropriate uses](https://www.sqlite.org/whentouse.html)
- [SQLite — online backup](https://sqlite.org/backup.html)
- [Tailscale — access controls](https://tailscale.com/docs/features/access-control/acls)
- [OpenID Foundation — OpenID Connect Core 1.0](https://www.openid.net/specs/openid-connect-core-1_0.html)
- [NVIDIA API Trial Terms of Service](https://assets.ngc.nvidia.com/products/api-catalog/legal/NVIDIA%20API%20Trial%20Terms%20of%20Service.pdf)
- [NVIDIA NIM — developer access, evaluation and production](https://docs.api.nvidia.com/nim/docs/product)
