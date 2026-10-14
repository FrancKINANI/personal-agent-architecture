# Module capability and invocation protocol

## Purpose and status

This document complements [the module contract](MODULE_CONTRACT.md) by
specifying the exchanges between the kernel and a module. It describes a
conceptual contract, independent of a language, transport or serialization
format. It is not an implemented API. The machine-readable envelopes are the
`ModuleInvocation` and `ModuleResponse` definitions in
[`../specs/schemas/core-contracts.schema.json`](../specs/schemas/core-contracts.schema.json).

The kernel remains the authority: it discovers, validates, authorizes, invokes
and may suspend a module. A module provides declared capabilities, never
privileges.

## Invocation cycle

1. **Discovery**: the kernel reads the manifest and verifies identity,
   integrity, versions, dependencies and active state.
2. **Authorization**: it computes the permissions actually granted for this
   invocation, from policy and the applicable approval.
3. **Preparation**: it builds an envelope limited to the necessary context, the
   authorized classification and the deadline.
4. **Execution**: the module responds within the time, size, resource and
   operation limits set by the kernel.
5. **Validation**: the kernel verifies form, provenance, schemas and proposed
   actions. The response can never authorize its own action.
6. **Decision**: the kernel relays a safe result or presents a proposed action to
   the user.
7. **Closure**: result, decision, versions and identifiers are recorded per the
   audit and retention rules.

## Conceptual request envelope

Each request carries at least: `protocol_version`, `request_id`, `module_id`,
`module_version`, `operation`, `input`, `context_scope`, `data_classification`,
`granted_capabilities`, `deadline` and, where applicable, `workflow_id` and
`approval_reference`.

Values are issued by the kernel. `granted_capabilities` contains only the
permissions granted for this invocation, with their scope and limits; declared
or requested capabilities are not permissions. The module cannot increase scope,
lower the classification, extend the deadline or assign an approval. See the
[capability and permission model](../architecture/CAPABILITY_AND_PERMISSION_MODEL.md).

## Conceptual response

The response states `request_id`, `status`, `result` or `error`,
`proposed_actions`, `evidence` and the relevant provenance references. A proposed
action states the operation, target, parameters, impact level, data classes read
and outbound, consequences, risks and preconditions. The kernel evaluates impact
and data exposure separately per [the impact and approval
rules](../architecture/ACTION_IMPACT_AND_APPROVAL.md). The proposal has no effect
until independent validation by the kernel and, for levels that require it,
human approval bound to that exact action.

Errors distinguish at least: invalid input, refused capability, unavailable
dependency, expiry, cancellation, internal failure and uncertain result. An
uncertain result must not be presented as a success.

## Protocol invariants

- Refuse incompatible protocol or schema versions; no implicit permission
  negotiation.
- Bind every response to its request identifier and reject late, duplicate or
  out-of-context responses.
- Enforce limits and cancellation at the kernel level, even if the module does
  not cooperate.
- Treat input, output and evidence provided by the module as untrusted data.
- Module-to-module interactions pass through the kernel and explicit contracts;
  no direct access to their private state.
- A change to module, version, parameters, target, impact level or outbound data
  invalidates the corresponding action approval.
- Action impact and data classification are evaluated separately; a low impact
  level does not permit a forbidden data transfer.
- Permissions are granted least-privilege and limited to the invocation;
  inter-module compositions pass through a kernel-applied intersection.
- Repetition is permitted only per the recovery policy and with protection
  against duplicated effects.

## Compatibility

Protocol and module-contract versions are versioned separately. Incompatible
changes require a new major version. Activation requires declared and verified
compatibility; fallback to an earlier version stays explicit and auditable. The
transport, the concrete schema format and capability negotiation are fixed
before implementation.
