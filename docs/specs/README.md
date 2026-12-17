# Implementation specifications

These documents are the normative basis for implementation. Architecture
documents explain choices and rationale; specifications define the required
behavior. A specified operation is not necessarily implemented; consult the
feature's implementation status and tests.

## Reading order

1. [System specification](SYSTEM_SPEC.md) — actors, components, invariants,
   path and states.
2. [Interfaces and protocol](INTERFACES_AND_PROTOCOL.md) — user command, module
   invocation, manifest, errors, approval and activation; canonical schemas in
   [`schemas/core-contracts.schema.json`](schemas/core-contracts.schema.json).
3. [State and persistence](STATE_AND_PERSISTENCE_SPEC.md) — entities,
   transactions, concurrency, export, deletion and recovery. The concrete write
   path, idempotency and crash-recovery shape for the SQLite profile are in
   [Transaction and recovery protocol](TRANSACTION_AND_RECOVERY_PROTOCOL.md); it
   instantiates these rules without adding invariants.
4. [Security and operations](SECURITY_AND_OPERATIONS_SPEC.md) — identity,
   isolation, secrets, data flow, logging and incident response.
5. [Model and agent-system evaluation protocol](MODEL_EVALUATION_PROTOCOL.md) —
   how a candidate model and its agent-system configuration are evaluated before
   influencing workflows.
6. [Acceptance and release gates](ACCEPTANCE_AND_RELEASE_SPEC.md) — evidence
   levels and blocking gates for the pilot.

## Contracts and schemas

- Machine-readable canonical contracts: [`schemas/core-contracts.schema.json`](schemas/core-contracts.schema.json).
- Canonical state transitions and guards: [`schemas/state-transitions.json`](schemas/state-transitions.json).
- Validated examples: [`schemas/examples/`](schemas/examples/README.md).
- Cross-component conformance criteria: [`../contracts/CONFORMANCE.md`](../contracts/CONFORMANCE.md).

## Status vocabulary

- **Specified:** the required behavior or boundary is documented; it is not
  implemented or proven merely because it is written.
- **Open before pilot:** blocks real-data use or the named feature, not
  continued work on the deterministic kernel foundation.
- **Implemented subset:** only the operations listed in the current
  [implementation status](../architecture/IMPLEMENTATION_STATUS.md) are
  executable. All schema-defined commands and local management paths are
  implemented; module execution, the agent runtime, model-assisted features and
  remote capabilities are not, and the schemas do not imply support for them.
- **Validate before pilot:** a design exists but evidence is still required.
- **Open before feature:** blocks only the named future capability.
- **Deferred:** intentionally outside the present scope until a trigger appears.
