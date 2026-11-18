# Kernel, agents and pluggable capabilities

## Purpose

Let the system acquire new domains by adding independent capabilities, while
keeping coherence, security and owner control in a restricted kernel. The kernel
is the center of authority and orchestration; agents, models and plugins are
unprivileged participants.

## Kernel responsibilities

The kernel is the source of truth for identity, permissions, workflows and their
events, data policy, approvals, execution limits, emergency stop and audit. It
decides whether a call, state change or effect is authorized. It validates and
records the result.

The kernel does not contain the detailed knowledge of each domain, the models,
the conversation interfaces or the implementations specific to external
services. It can remain a single logical authority while being organized into
well-separated internal components. Splitting it into services or nodes is an
operational evolution, not a condition of the architecture.

## Infrastructure adapters are not capability plugins

Storage, identity and other infrastructure providers sit behind contracts owned
by the kernel and are selected by the application composition root. They are
replaceable implementations, but they are part of the trusted system boundary:
the persistence adapter stores authoritative state and is therefore not an
untrusted capability plugin. It exposes no authority to agents or plugins.

Capability plugins have a different boundary. They are untrusted participants
that receive only invocation-scoped data and granted capabilities; they cannot
access persistence directly. All durable reads, writes and effects pass through
the kernel's policy and authorization path.

In the first executable slice, SQLite is a statically composed persistence
adapter behind the kernel-defined `Store` contract. This proves separation of
policy from persistence mechanics, not runtime installation or activation of a
storage plugin. Replacing the engine requires conformance tests for its
transaction and idempotency guarantees, plus verified migration, export and
recovery; a shared trait alone does not establish behavioral compatibility.

## Modules

In the current contracts, `module` is the historical machine term for a
plugin/capability package. The architecture now distinguishes that package from
the agent profiles and components it contains; the contracts will be aligned at
the stage planned in [the ADR roadmap](ADR_ROADMAP.md).

The current `ModuleManifest` v1 does **not** declare `agent` as a component
type, and there is no canonical `AgentProfile` or invocation schema yet. Agent
profiles are an architectural target, not an installable or executable plugin
component in the current kernel foundation. Do not package, activate or run an
agent through this manifest until the agent profile, invocation, provenance and
lifecycle contracts have been separately specified and accepted.

A plugin is a **versioned package** of declarative components and, when
necessary, executable workers. The package may contain several component types,
but each component declares separately its contract, provenance, dependencies,
data, requested capabilities, evaluations and compatibility.

Component types to distinguish in the contracts:

- **Domain knowledge and memory**: data, sources, rules and references; no
  implicit execution.
- **Procedures and workflows**: declarative steps, guards and expected results;
  the kernel verifies transitions and permissions.
- **Tools and connectors**: bounded operations; every read or write passes
  through the kernel's capability broker.
- **Specialized agents**: role configuration, limited objectives, instructions,
  authorized tools and stop criteria; the agent is not a new kernel and holds no
  implicit authority.
- **Evaluations**: corpus, adversarial scenarios, thresholds and evidence bound
  to the exact version of the other components.

A plugin may compose these elements, but the package does not receive a global
permission. The manifest describes a request; the kernel computes the permissions
actually granted for a given invocation.

## Agent runtime and harness

The runtime/harness is the controlled envelope that runs an agent loop: build
the authorized context, call a model, interpret a proposal, call a granted
capability, process its result and decide to continue, ask for clarification or
stop. It enforces limits on time, steps, resources, context size, calls,
resumptions and costs.

The model and the agent loop remain untrusted, even as their capabilities grow.
They produce typed proposals. They do not write to the authoritative database,
do not modify permissions or policy and do not talk directly to plugins or
external services. Child agents receive a bounded, expiring and revocable
delegation; a delegation can never widen its parent's rights.

For any proposal, the kernel re-checks identity, scope, data class, business
guards, the required approval and the current state. An approval is bound to a
precise target and parameters; any change of target, version, data or scope
requires a new decision.

## Trust boundary

The kernel and the components that validate policy form the minimal trusted
computing base. Model outputs, imported content, plugin results, retrieved
memory and messages from other agents are untrusted data. A good model answer or
a system instruction is never a security control.

Permissions are granted least-privilege and bounded by action, resource,
workflow, data class, duration and usage limits. The kernel may restrict or
refuse an operation even if an agent, model or connector requests it. Executable
workers are isolated from the kernel by an OS-enforced boundary before
activation; if the limit cannot be demonstrated, the worker stays disabled.

## Invariants

1. All durable access or effect passes through the kernel and an explicit
   authorization.
2. A module receives only the data and tools transmitted for the invocation.
3. Modules communicate through versioned contracts, not by accessing another
   module's private state.
4. Removing a module must not make the kernel unusable; open workflows are
   flagged.
5. Approval applies to a precise proposal, its parameters, its context and a
   limited duration.
6. Channels, models, storage and providers are replaceable behind contracts;
   each new adapter must pass the applicable conformance and migration checks.
7. An evaluation failure blocks activation; no learning promotes itself
   silently.
8. Agents never receive a general "do anything" capability; delegations are
   limited, verifiable and revocable.
9. Long tasks have budgets, a deadline, a recoverable state and a stop condition;
   exhausting a limit stops the action safely.

The kernel chooses a suitable procedure or agent, builds the minimal context,
checks permissions and data policy, then invokes the runtime or worker through a
versioned interface. Every response is validated before use. An action proposal
remains descriptive until the kernel authorizes it.

## Replaceability with evidence

"Plug and replace" describes an architecture boundary, not a guarantee that two
providers behave identically. A model must be re-evaluated; a storage must
preserve transactions, migrations, export and recovery; a plugin must respect
the protocol and its limits. Conformance and migration suites demonstrate that
compatibility before activation.

## Linux inspiration and limits

The inspiration concerns the minimal kernel, interfaces and extensibility, not
reproducing Linux's internal architecture. Declarative plugins are validated
data; all executable code passes through a separate worker and a versioned
protocol. The OS-level sandbox must be selected and verified before any untrusted
execution.
