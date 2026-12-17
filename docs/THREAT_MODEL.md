# Initial threat model

## Assets

Personal and project data; identifiers and secrets; the ability to act on
external services; history and approvals; the integrity of the kernel, modules
and workflows; availability and recoverability.

## Trust boundaries

User ↔ adapters; kernel ↔ modules; system ↔ model providers; system ↔ external
tools; imported sources ↔ control instructions; primary storage ↔
replicas/backups.

## Threats and expected controls

| Threat | Design control |
|---|---|
| Malicious instructions in documents or tool outputs | Treat external content as data; separate control and content; approve effects |
| Compromised or over-permissive module | Manifest, least privilege, isolation, integrity, tests and suspension |
| Leak through an unsuitable provider | Classification, conditional routing, minimization; refusal if no conformant route |
| Unwanted action or redirected approval | Agreement bound to parameters, identity and expiry; revalidation at execution |
| Secret exposed in logs/manifest | Secrets outside documents, filtering and controlled retention |
| Compromised dependency | Locked versions, provenance, integrity and change review |
| Replay after failure | Identifiers/idempotency, durable state and reconciliation before resuming |
| Corruption or unavailability | Verified backups, tested restore, and a fail-closed deletion ledger; local RPO/RTO targets are ≤ 24 h, with physical-medium and production-size evidence still open |
| Abuse through module chaining | Per-invocation permissions, limits, approval of effectful chains and audit |

## Assumptions and invariants

The system is personal, but data may cross external providers according to their
classification. Local owner authentication, session handling, backup encryption,
retention values and RPO/RTO objectives are specified and partly implemented;
OIDC/MFA before remote access, execution isolation, incident response and
physical-medium restore evidence remain to be closed before the corresponding
deployment. Documentation does not prove the effectiveness of the controls.

Refuse by default if authorization or classification is unknown. No permission
from mere installation. No external effect without kernel validation and approval
where policy requires it. Trace sensitive decisions without needlessly retaining
private content. Provide a way to stop external capabilities.
