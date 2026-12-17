# Architecture overview

## Summary

The target is a private personal system governed by a central kernel; agents
are one replaceable component among conversation transports, model providers,
storage adapters and business capabilities. The diagram below describes the
target architecture, not the currently implemented product surface. Today the
code implements a deterministic kernel foundation together with a loopback-only
owner web interface (`pad-web`) and a CLI adapter; remote channels, OIDC, the
agent runtime, module workers, model routing and external effects shown here are
not implemented. The kernel controls the trust boundaries without absorbing
specialized knowledge.

```mermaid
flowchart TB
  U[Owner] --> UI[Channels and interfaces]
  UI --> K[Trust kernel\nidentity · policy · state · authorizations]
  K <--> S[Storage adapters\nauthoritative state and events]
  K <--> P[Classification and data policy]
  K <--> A[Approvals and audit]
  K --> H[Harness / agent runtime\nbudgets · deadlines · resumption · stop]
  H --> R[Model adapters]
  R --> H
  H -->|tool or mutation proposal| K
  K -->|bounded invocation grant| W[Isolated capability workers]
  W -->|untrusted result with provenance| K
  W --> X[Connectors to external services\nif authorized]
  K --> E[Evaluations and monitoring]
  E -->|suspension / rollback| K
  A --> U
```

## Path of a request

1. A channel adapter normalizes the request and the session; it holds neither
   the trust identity nor durable state.
2. The kernel loads the authoritative state, establishes the principal, the
   scope and the data class, then applies policy.
3. The kernel chooses a procedure or an agent profile and grants the harness a
   minimal context, a model route and a bounded budget.
4. The harness asks the model. Any output, including a tool request, is an
   untrusted proposal.
5. The kernel independently validates every requested operation. If it is
   authorized, a worker receives a limited grant and only the necessary data.
6. The worker's result returns with its provenance; the kernel validates the
   data and the transition before any next step or presentation.
7. Actions that require it are bound to an exact approval. State, events and
   decision are persisted per the defined transaction.
8. Budgets, deadlines, evaluations and operational signals can stop or suspend
   the runtime; they never delegate its policy to the model.

The term "plugin" denotes a capability package; "agent" denotes a work profile
executed by the harness. An agent may use several plugins, but it does not gain
their rights merely by being present in the registry. See [Kernel, agents and
capabilities](CORE_AND_MODULES.md) and [Runtime and
harness](AGENT_RUNTIME_AND_HARNESS.md).

Storage adapters are a separate, trusted infrastructure boundary: the kernel
owns their contract and the application selects an implementation. SQLite is
the initial statically composed adapter, not a capability plugin; plugins and
agents never access it directly.

## Evolution over 1, 5 and 10 years

The immediate deployment is deliberately local on the owner's laptop; it is not
the ceiling of the architecture. Versioned contracts, replaceable adapters,
migrations and portable exports preserve the possibility of using more powerful
hardware or new channels over time. They do not automatically make
synchronization or multi-device use safe: those features will require their own
coherence, identity, encryption and conflict-resolution decisions.

The [roadmap](../../ROADMAP.md) sets the horizons and evolution gates; the [ADR
roadmap](ADR_ROADMAP.md) orders the architecture decisions to take before each
new frontier. No high availability, redundancy, synchronization or cloud
infrastructure is required for the first pilot. Any move to several nodes must
preserve the coherence of approvals, events, revocations and recoveries.

This diagram imposes neither a framework, a model provider, a VPS, a long-term
database nor a proprietary plugin protocol. It permits no unsupervised action.
