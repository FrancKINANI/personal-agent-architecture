# Security boundaries and isolation

## Principle of authority

The kernel is the policy control point and the sole authority for identity,
permissions, data routing, approvals, module activation and external effects.
Adapters, models, modules, tools and providers propose results; they cannot grant
a permission or modify policy.

This document complements the [threat model](../THREAT_MODEL.md). The exact
isolation mechanisms remain implementation decisions.

## Trust boundaries

| Boundary | Data or power crossing it | Expected control |
|---|---|---|
| User ↔ adapter | Identity, request, approval | Authenticate the channel; keep the link between approval and the exact proposal |
| Adapter ↔ kernel | Messages and session metadata | Normalize, validate and authenticate; do not let the adapter apply policy |
| Kernel ↔ model provider | Selected context and generation | Classify, minimize, route per policy and treat output as untrusted |
| Kernel ↔ module | Inputs, context, granted capabilities, results | Versioned envelope, least privilege, limits and output validation |
| Module ↔ external capability/tooling | Potentially effectful request | No direct access; pass through a kernel broker that checks scope and approval |
| System ↔ storage | State, secrets, events | Separate data and secrets; access control, integrity, checksummed migrations, a fail-closed deletion ledger and client-side encrypted backups (local format implemented; physical medium verification remains gate 2) |
| Imported sources ↔ control instructions | Text, files, tool results | Sources are untrusted data; they never become policy instructions |

## Module isolation

Each module is isolated according to the real capabilities of the execution
platform that will be chosen. This documentation assumes neither a container nor
a dedicated process. Isolation must reduce access to files, network, secrets,
resources and other modules' states to the strict necessary.

The kernel grants capabilities per invocation, for a bounded scope and duration,
per the [capability and permission model](CAPABILITY_AND_PERMISSION_MODEL.md).
Installation grants no right. A module can neither introspect its neighbors nor
self-authorize nor implicitly access secrets or the filesystem. If the platform
cannot enforce a required separation, the capability is refused.

## Data and secrets

The [classification and routing](DATA_CLASSIFICATION_AND_ROUTING.md) policy
determines the data accessible to a module and to the model provider. Composed
contexts inherit the most restrictive class; reformulations do not reduce the
class. Context is minimized before sending. Secrets are never handed to models
or modules; a dedicated broker uses them at the useful moment without revealing
their value, outside manifests, ordinary logs and visible outputs. Logs keep
references and decisions sufficient for audit without needlessly copying private
content.

## Approval of effects

External or irreversible effects are executed by the kernel or a broker subject
to it. Before execution, the kernel checks the approver's identity, the target,
the parameters, the outbound data, the scope and the expiry. Any material change
requires a new approval. An approval-channel failure closes the action.

## Defense in depth and response

Manifest, integrity, compatibility, permission, limit, test and monitoring
validations are complementary; no single control proves safety. The kernel must
be able to suspend a module, revoke its capabilities, stop external effects and
preserve the state useful for the investigation. An isolation failure or an
unknown security state leads to a safe refusal.

## Remaining decisions

The local owner identity, loopback web interface, SQLite/PostgreSQL storage,
deletion ledger and backup encryption are specified and implemented for the
localhost profile. The OIDC provider and recovery before remote access, the
executable-module isolation mechanism, secret management, network policies,
quotas, log retention and incident response remain to be fixed before their
corresponding features. These choices must respect the invariants above.
