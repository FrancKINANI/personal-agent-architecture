# Product scope and pilot scenario

## Status

This specification fixes the first vertical slice from ADR 0004; it does not
reduce the product to that single domain. It describes the intended pilot, not
the current implementation or evidence of pilot readiness.

The intended product is a **private personal system with a central kernel**, for
one main owner. It may host several specialized agents and several capabilities;
the conversational agent is only one component of the system. The kernel is the
common source of truth for the authoritative history, workflows, permissions and
decisions. Agents consult a limited, relevant view of that history, assembled by
the kernel; they do not build competing histories that become authoritative.

The owner does not plan to publish the software as open source. The documentation
repository may have a distinct GitHub visibility; its visibility does not
determine the future license or distribution of the product.

## First functional domain: persistent project tracking

Project tracking is the first vertical functional domain, not the full scope of
the product. One or more authorized agents may contribute to the same shared
history across conversations and sessions. For an authorized project, the system
can:

- keep an objective, a scope, a state and completion criteria;
- decompose the work into tasks, dependencies and next steps;
- record decisions, assumptions, blockers and status changes;
- retrieve and summarize what has already been recorded;
- flag contradictions or missing information and ask for a clarification;
- propose a next action, separating recorded facts from suggestions.

Conversation channels are adapters. The workflow and its authoritative history
live in the kernel and its storage, not in a channel's history, a model's
implicit memory or an agent's private state. The kernel attributes contributions
to their source and produces a limited contextual projection for each agent
according to its role, task and permissions. Drafts and working memories specific
to an agent remain derived, identified and non-authoritative.

## Out of pilot scope

- Sending emails or messages, publishing, purchases, payments or external
  commitments.
- Autonomously modifying calendars, files or other external services.
- Periodic monitoring and proactive notifications.
- Multiple owners, shared spaces or team permissions. Several agents of the same
  owner are allowed by the architecture; their grants and traces stay distinct.
- Modifying the kernel, security objectives or permissions by autonomous
  learning.
- Silently activating modules or automatically installing dependencies.

These capabilities may be considered after the pilot, with dedicated contracts,
permissions and evaluations.

## Pilot operating rules

1. The owner triggers or authorizes the scope of work. Each agent reads or
   modifies only the projection and resources authorized by the kernel for its
   principal, task and grant.
2. Uncertain information is labeled as an assumption or left pending; the agent
   does not turn it into fact.
3. Internal state changes are visible, reviewable and attributed to their source
   (owner, agent identifier, tool or import).
4. The agent may prepare drafts and suggestions in the workflow's private space.
   No draft is sent or published.
5. Every new capability, module and external effect follows the existing
   evaluation and approval cycle.
6. No agent receives the full history or implicit global access to files or
   accounts; the kernel provides only the necessary and authorized elements.
7. If storage, identity, classification or provenance is uncertain, the agent
   stops before a durable or external effect and asks for clarification.

## Data and providers

Project content is at least D1; projects may contain D2. D3 is never added to the
workflow content. As long as a provider profile is not explicitly configured, no
private context is sent to a model or external service. The first pilot may use a
local model or an approved provider only for the classes and purposes that have
been authorized. Routing follows [the classification policy](DATA_CLASSIFICATION_AND_ROUTING.md).

## Pilot acceptance criteria

The pilot is ready to be considered when the following criteria are demonstrated
by reproducible evaluations:

- a workflow can be created, viewed, corrected, paused, resumed, completed and
  cancelled;
- state stays coherent across two sessions and decisions keep their provenance;
- at least two agent profiles use the same authoritative history; their
  contributions stay attributed and a mutation on a stale revision produces an
  explicit conflict;
- the agent distinguishes facts, user decisions, assumptions and proposals;
- an ambiguous request does not trigger an unwanted durable modification;
- no external effect is executed within the pilot scope;
- D2 or unknown data is never sent to an unauthorized destination;
- storage or recovery errors do not silently erase state or duplicate events;
- the owner can inspect, export and delete a workflow's data per the retention
  policy.

A failure on a security property blocks activation. Summary and suggestion
quality thresholds are defined as a proposal in [Acceptance and
release](../specs/ACCEPTANCE_AND_RELEASE_SPEC.md) and must be validated by the
owner before implementation.

## Implementation sequence

The horizons, objectives and exit criteria are maintained in the [root
roadmap](../../ROADMAP.md). The deterministic kernel foundation, all
schema-defined commands, local owner identity, archive import, deletion ledger,
encrypted backup/restore and the loopback-only `pad-web` interface are
implemented. The remaining work order is:

1. Close gate 2: place the deletion-ledger mirror and encrypted backup
   generations on a verified separate physical medium, confirm 30-day retention
   there, and record a production-size restore rehearsal.
2. Review the diagnostics, redaction and audit details, and confirm the security
   and operational evidence before any real project data is stored.
3. Treat corpus/model trials as a separate gate before any model-assisted
   feature.
4. Extend to agent runtime, modules, integrations and devices only after closing
   the gates specific to each capability.

The deterministic kernel foundation is implemented, but this does not authorize
pilot use with real data: the physical backup and ledger medium, measured
restore, OIDC before remote access, and acceptance evidence above still apply.

The first small-scale use is proposed in the
[pilot trial protocol](PILOT_TRIAL_PROTOCOL.md): one project, conversation
capture into tasks and owner-confirmed decisions, then delayed resumption from
the stored record. It runs only after gate 2 closes and does not involve a
model, agent runtime or external effect.
