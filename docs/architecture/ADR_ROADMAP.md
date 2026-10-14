# ADR roadmap

ADRs record durable decisions and their trade-offs. Specifications describe
normative behavior; ADRs do not replace them. An ADR is created only when a
choice is mature or must unblock a stage. The numbers below are proposed slots,
not already accepted decisions. An ADR may be deferred if the corresponding need
is not yet real.

## Existing decisions

ADRs 0001–0005 establish the kernel and pluggable modules, approval gates, data
routing, persistent workflows and the local starting profile. This roadmap
specifies the missing agentic and lifecycle decisions; it does not change those
ADRs.

## Proposed next ADRs

| Order | Proposed ADR | Decision to make | Close before |
|---|---|---|---|
| 0006 | Kernel authority, agent runtime and delegation | Separate agent, model, harness and plugin; fix agent identity/version, the shared authoritative history and its projections, autonomy limits, budgets, delegations and kernel validation points | Any loop that lets a model request tools or run a long task |
| 0007 | Capability packages and plugin lifecycle | Define component types, manifest, provenance, compatibility, activation, suspension, removal and rollback | First plugin registry/installation beyond data built into the binary |
| 0008 | Capability broker and isolated execution | Fix invocation-bound grants, access limits, OS worker, secrets, network, resources and revocation | First executable plugin, credential-bearing connector or external effect |
| 0009 | Model routing, fallbacks and quality thresholds | Choose the selection policy per task/class, version/error handling, fallback rules and evaluation/cost gates | First model able to influence a workflow or request a tool |
| 0010 | Tool and agent interoperability protocols | Decide where to adopt external standards and how to translate them to the kernel's contracts and permissions | First external integration or remote-agent delegation |
| 0011 | Continuous evaluation, observability and promotion | Fix the evidence dossier, pre-promotion evaluations, runtime signals, suspension thresholds, regression and rollback | First pilot using evolving capabilities or a model route |

Storage is already framed in ADR 0005 and the persistence specifications. Do not
create an extra engine ADR before a measured need for replacement. If a new
engine is needed, amend ADR 0005 or write a targeted ADR on migration and
operational guarantees.

## Dependency order

1. Close the runtime definition and authority (0006) before deciding who may
   request which capabilities.
2. Define package identity/version/provenance (0007), then their execution
   conditions and grants (0008).
3. Define the model and evaluation policy (0009) before activating a candidate
   or claiming it is capable enough.
4. Evaluate MCP, A2A or another standard as a **boundary adapter** in ADR 0010.
   No interoperability protocol becomes the source of truth for permissions,
   state or internal identity.
5. Close observability/promotion (0011) before extending capabilities in the
   private production system.

The numbers do not require writing all ADRs first. Invariants can be specified
now; the concrete transport, framework, provider and sandbox stay tied to the
real feature and host.

## Maintenance rules

- ADRs 0001–0005 remain the accepted basis; any evolution updates the register,
  the normative contracts and the concerned roadmap.
- An ADR states its status (`Proposed`, `Accepted`, `Superseded` or `Rejected`),
  context, options considered, decision, consequences, controls and re-review
  trigger.
- Do not create an ADR for each plugin, model or provider. Those versions belong
  to manifests, profiles and evaluation dossiers; the ADR handles the common
  mechanism and invariants.
- Any decision that increases a component's authority, the outbound data class
  or the autonomy level requires an explicit review of the threat model and the
  approval policy.

## Related documents

- [Kernel, agents and pluggable capabilities](CORE_AND_MODULES.md)
- [Agent runtime and harness](AGENT_RUNTIME_AND_HARNESS.md)
- [Decision register](DECISION_REGISTER.md)
- [Limitations and open questions](LIMITATIONS_AND_OPEN_QUESTIONS.md)
- [Product roadmap](../../ROADMAP.md)
