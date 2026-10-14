# Persistent workflow contract

The first domain of use is persistent project tracking in a multi-agent system.
A durable workflow contains an objective, state, decisions, tasks, references
and an event journal. It survives sessions and can be resumed by different
authorized channels and agents. The kernel maintains a single authoritative
history and produces limited context projections; private agent memories do not
replace that history.

## Conceptual states

The canonical, machine-readable state machines are in
[`../specs/schemas/state-transitions.json`](../specs/schemas/state-transitions.json),
and the normative prose is in [the system specification](../specs/SYSTEM_SPEC.md).
Earlier drafts of this contract listed a different, mixed vocabulary; the two
canonical machines below replace it.

**Project:** `draft → active → (waiting | blocked) → completed | cancelled →
archived`. `archived` is terminal; reopening requires a new explicit operation
and revision. A project does not complete without verified completion criteria.

**Task:** `proposed → ready → in_progress → (waiting) → completed`, with
`cancelled` reachable from the non-terminal states. `completed` and `cancelled`
are terminal; reopening creates a new linked task. All transitions are explicit,
timestamped and attributed.

## Execution contract

- Stable identifier, owner, scope and data classification.
- Each step states preconditions, module/version, necessary data, expected
  result, risk and any external effect.
- Resume re-reads authoritative state and revalidates permissions and approvals;
  it does not blindly replay an action.
- Repeatable operations use an idempotency key if available; otherwise the kernel
  checks before resuming.
- The user can inspect, correct, pause, cancel and resume.
- Events keep actor, agent identity/version where applicable, time, revision,
  initiating request, decisions and results useful for audit.

Approval is bound to a proposed action, its parameters, target, outbound data,
consequences and expiry. Any material change invalidates the agreement. An
ambiguous, expired or unauthorized response is not agreement.

High availability requires a coherence, backup, restore, retention and
disaster-recovery strategy. On an uncertain state, stop and reconcile before
resuming, to avoid duplicates.
