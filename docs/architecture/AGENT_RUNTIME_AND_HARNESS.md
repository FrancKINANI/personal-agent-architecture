# Agent runtime and harness

**Status:** architecture framing to be refined before activating executable
agents. This document selects neither a framework nor an external protocol.

## Definitions

- **Model**: a probabilistic component that produces text, structured data or
  tool-call proposals.
- **Agent**: a work policy composed of a limited objective, a role,
  instructions, a strategy, stop criteria and a set of candidate capabilities.
  An agent is neither a human identity nor a security authority.
- **Harness/runtime**: the execution loop that prepares the context, calls a
  model, validates its outputs, requests the necessary capabilities, applies
  budgets and handles resumption, cancellation and stop.
- **Plugin**: a versioned package that may provide knowledge, procedures, tools,
  specialized agents and evaluations. A plugin may be declarative or include an
  executable worker.
- **Kernel**: the authority that verifies the runtime's requests, issues bounded
  capabilities, applies policy and records authorized changes.

## Sequence of a loop

1. The kernel identifies the owner, the agent, the workflow, the data class and
   the task constraints.
2. It selects a compatible agent and model route, then builds a minimal context
   with sources and their confidence level.
3. The harness sends this context to the model with the tools available for this
   invocation only.
4. A model output is treated as an untrusted proposal. The harness checks the
   format, task identifier, size, deadline and step count.
5. Any tool request or mutation returns to the kernel. The kernel re-checks
   grants, arguments, state guards, impact and approval before each effect.
6. The tool's result is tagged with its provenance and is not elevated to the
   rank of a trusted instruction. The kernel may reduce or refuse its reuse in
   the context.
7. The harness continues within budget limits, asks for clarification, hands a
   proposal to the user or finishes the task.
8. The kernel records authoritative events and operational measures with a
   retention and minimization policy.

## Mandatory limits

Each execution receives at least an invocation identity, a workflow scope, a
maximum data class, a list of authorized capabilities, a deadline, a step budget,
a call budget and resource limits. Capabilities are issued by the kernel, expire,
can be revoked and are not transferable except by explicit delegation.
Resumptions are bounded and do not replay a non-idempotent effect without
reconciliation.

An agent hierarchy does not create an authority hierarchy. A parent agent may
request a delegation for a child task; the kernel computes the intersection of
the parent's rights, the child's and the task's. The child cannot create another
agent, widen the scope or keep a right after expiry. Inter-agent communications
carry the participants' identities, the task, provenance, scope and trust status.

Limits apply at the runtime or OS level, not only by instruction to the model. A
blocked, incoherent, non-progressing or over-budget agent is stopped cleanly. An
uncertain state blocks subsequent actions that would depend on the result.

## Evaluation and monitoring

Evaluate the complete agentic system, not only the model: harness,
prompt/configuration, tools, retrieved data, permissions, runtime, storage and
human interaction. Separate at least:

- deterministic conformance of contracts, permissions, transitions, budgets and
  security invariants;
- task performance on versioned scenarios, with repetitions for nondeterministic
  outputs;
- adversarial scenarios of prompt injection, poisoned memory, malicious tool
  results, principal confusion, excessive delegation and resource exhaustion;
- operational metrics such as steps per task, calls per tool, delays, refusals,
  resumptions, costs, interventions and cancellations.

Monitoring detects regressions and triggers stop or suspension; it does not turn
a successful run into proof of security. Effect events and decisions are
auditable; retention of raw text, prompts and reasoning is minimal and subject to
the data policy. A model-based evaluator can help triage, but does not replace
deterministic assertions or human review for thresholds that require it.

## Planned evolution

- **First foundation:** the data model and the kernel support several agent
  profiles on a shared authoritative history. The first path may run one profile
  at a time and remain subject to owner review; no autonomous delegation or
  external action.
- **Next step:** isolated workers, recoverable long tasks, several model and
  capability profiles, and cross-agent delegations limited by the kernel, with
  budgets and evaluations specific to each composition.
- **Long horizon:** multimodal agents, devices and remote agents may be added if
  needed. The kernel keeps a verifiable authorization policy and an authoritative
  history; multi-device coherence, identity, revocation, provenance and recovery
  receive their own contracts.

These are design directions, not predictions about a model, framework or
protocol that will dominate. Every new capability must bring a measured benefit
and stay revocable without making authoritative data inaccessible.

## Related decisions

The order of durable decisions and the criteria for creating ADRs are in [the
ADR roadmap](ADR_ROADMAP.md). The module and approval contracts keep defining the
normative invariants.
