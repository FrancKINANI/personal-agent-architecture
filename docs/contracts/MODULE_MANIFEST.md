# Module manifest — required fields

The manifest is declarative. Its **machine-readable form is the `ModuleManifest`
definition in
[`../specs/schemas/core-contracts.schema.json`](../specs/schemas/core-contracts.schema.json)**,
with validated examples in `../specs/schemas/examples/`. This document is the
readable field guide; where it and the schema disagree, the schema and the
[Interfaces and protocol specification](../specs/INTERFACES_AND_PROTOCOL.md)
prevail.

| Field | Meaning |
|---|---|
| `module_id` | Stable, non-reassigned identifier |
| `name`, `summary` | Name and understandable description |
| `module_version` | Immutable revision version |
| `manifest_version` | Version of the manifest schema |
| `contract_versions` | Supported interfaces |
| `component_types` | `knowledge`, `tool`, `procedure`, `evaluation` or a combination |
| `owner` | Human owner; personal by default |
| `provenance` | Sources, creator, date, licenses and transformations |
| `dependencies` | Required modules/capabilities with compatible versions |
| `capabilities_requested` | Operation identifiers, scope, purpose, classes, maximum impact, limits and justification requested; no request is a permission |
| `data_handling` | Classes read/produced (D0–D3 or unknown), purposes, retention and destinations requested; the declaration is not an authorization |
| `model_requirements` | Provider, region or retention requirements |
| `operations` | Exposed operations, schemas and limits |
| `procedures` | Steps, preconditions and risk level |
| `evaluations` | Test cases, thresholds and evaluation version |
| `failure_modes` | Errors, safe fallback and suspension conditions |
| `approval_scope` | Changes requiring approval |
| `integrity_signature` | Verifiable fingerprint/signature to be defined; required for externally distributed executable modules |

The current v1 manifest does not include an `agent` component type. Agent
profiles, invocation and lifecycle contracts remain unspecified and are not
installable or executable through this manifest. See [the architecture
boundary](../architecture/CORE_AND_MODULES.md); do not infer agent runtime
support from the broader architectural target.

Permission requests follow the [capability and permission
model](../architecture/CAPABILITY_AND_PERMISSION_MODEL.md). Classes and
destination profiles follow [the classification and routing
rules](../architecture/DATA_CLASSIFICATION_AND_ROUTING.md). Requested permissions
are never granted automatically. Explicit dependencies with no silent update.
Unknown provenance is marked as such. A module's instructions are not kernel
policy. No secret or personal data in the manifest.
