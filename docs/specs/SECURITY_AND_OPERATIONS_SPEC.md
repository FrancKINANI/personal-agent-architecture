# Pilot security and operations specification

## Principal model

The pilot has one human owner. Every privileged session must be bound to an
authenticated identity recognized by the adapter. Sessions have an expiry, can
be revoked, and grant no additional administrative privileges. An approval is
accepted only from an authenticated owner session bound to the visible proposal.
If the identity or the channel is uncertain, the response is a refusal.

**Identity for the first local slice.** The localhost-only pilot uses a one-time
first-run setup that creates the single internal owner principal and a strong
owner passphrase, stored only as a salted, memory-hard hash, with opaque
server-side sessions (`HttpOnly`, `SameSite=Strict`) and CSRF protection. No OIDC
provider or MFA is introduced for the localhost profile; recovery is a verified
restore plus an explicit local owner reset. OIDC becomes the authentication
boundary **before any use beyond local development**: the concrete provider is
selected later and the backend validates issuer, subject, audience, expiry and
session state, then binds the immutable `(issuer, subject)` pair to an internal
`principal_id`. The email address is never an identity key. The provider must
enforce MFA for owner access; no public or anonymous channel is admitted for
administration, module activation or approval. The two profiles must not be
blended: localhost does not require OIDC, and remote access does not fall back to
the local passphrase.

## Process and module separation

- The kernel and the broker are the only authorities for policy and secret
  access.
- Modules are untrusted components by default. They have no implicit network,
  disk or secret access.
- The pilot may start with declarative modules, which are validated data. Any
  executable module code, including first-party code, runs in a worker process
  separate from the kernel.
- Before executing an untrusted worker, the environment must enforce a verified
  sandbox with file, network, secret and resource access denied by default. If
  the required isolation cannot be applied, the module stays disabled.
- Module-to-module, module-to-tool and module-to-storage communication goes
  through kernel interfaces.

## Data flow control

All transfers go through the kernel router. The destination profile must approve
the class, purpose, region, retention and service version. No profile = no
transfer. D2 data stays local by default; D3 is never given to a model or module;
unknown data is barred from egress until classified. An action approval does not
override these rules.

## Secrets

No secret in ordinary workflows, manifests, prompts, responses or logs. Future
connectors reference an opaque secret identifier. The broker grants only the
power to perform a limited operation, never the secret value to the model or
module. Rotation or revocation invalidates bound grants.

The choice of secrets manager is blocking before any integration requiring a
secret; no real secret is used in the pilot until that mechanism exists.

## Defense and limits

The kernel validates schemas, versions, identity, sizes, duration, permissions,
classes, transitions and responses. All limits are bounded and configured; an
absent value never means unlimited. Errors do not trigger a fallback to a
provider or a broader permission. Dependencies are pinned and
integrity-verified before activation. The approved digest is pinned; a signature
from a trusted signer is mandatory for any externally distributed executable
module.

Model outputs and imported contents are untrusted data. Instructions they
contain do not modify policy, permissions, security objectives or approvals. The
kernel never executes a string or script merely because it was generated.

## Logging

The security log records time, principal, pseudonymized session,
request/invocation, module and digest, policy decisions, classes, destination,
approval, transition and status. It excludes by default full conversation text,
secrets, tokens, raw attachments and unnecessary payloads. User-visible errors
omit exploitable details and secrets.

The independent deletion ledger contains only opaque identifiers, command
fingerprints, revisions and timestamps. It is encrypted at rest, accessible only
to the kernel and the restore path, and synchronized to the protected target
before the local deletion commit. Ledger unavailability blocks deletion; a
restore without a recent enough ledger blocks service.

## Shutdown and incident response

The operator/owner must be able to:

1. block new module calls and all egress;
2. suspend a module and revoke its grants/sessions;
3. preserve a minimal audit state without copying private content;
4. revoke/rotate the affected secrets;
5. mark in-flight external operations as uncertain and reconcile them before
   resuming;
6. restore a consistent backup and verify its integrity;
7. notify the owner on the authenticated channel.

A module compromise or a possible leak triggers stopping the affected capability,
not an automatic repair or resumption.

## Operating baseline

The first deployment is private, single-instance and with no high-availability
guarantee. It must still have an export and protected backups, plus a verified
restore before storing useful data. RPO/RTO targets, retention, region,
at-rest encryption and backup technology must be fixed for the chosen host
before going live. No service is presented as HA without a failover and
consistency test for approvals/logs.

## Points still tied to the technical choice

Concrete authentication, sandboxing, encryption/key management, secrets manager,
storage, backup, private network and monitoring must satisfy these requirements.
Their selection is a specification gate before implementing the relevant
component, and not a permission to ignore them.
