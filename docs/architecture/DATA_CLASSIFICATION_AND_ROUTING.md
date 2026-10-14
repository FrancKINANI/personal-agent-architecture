# Data classification and routing rules

## Purpose

This document specifies the [ADR 0003](../adr/0003-data-classification-and-routing.md)
decision. It defines initial data classes and the controls the kernel applies
before transmitting a context to a module, a model or an external service. The
classes are conceptual; providers and deployment parameters remain to be chosen.

## Data classes

| Class | Name | Indicative examples | Default handling |
|---|---|---|---|
| **D0 — Public** | Data intended to be public or already published without restriction | Public documentation, public site content | May be routed per the destination policy and other constraints |
| **D1 — Personal** | Ordinary personal or operational data | Preferences, task lists, non-sensitive calendar | Destination explicitly approved for D1; minimization and controlled retention |
| **D2 — Sensitive** | Data whose disclosure may cause important harm or reveal a private sphere | Health, finances, identity, private conversations, precise location | Local by default; any external transfer requires a route explicitly authorized for D2 and the given purpose |
| **D3 — Secret** | Authentication value or cryptographic secret | Password, API key, token, private key, recovery code | Never in a model context, manifest, ordinary log or user output. Access only through a dedicated mechanism that performs the operation without revealing the value |
| **Unknown** | Undetermined class or insufficient provenance | Uninspected imported file, field without a reliable label | External transfer refused; cautious local classification or a request for clarification |

The examples do not replace judgment about context. Public data can be combined
with private data and become revealing.

## Propagation and class reduction

- A composed context receives the most restrictive class of its elements.
- A synthesis, summary or reformulation keeps the class of its sources if it can
  still reveal their content.
- A module cannot lower a class by declaring its output "anonymized" or
  "public".
- A reduction is admitted only after a transformation controlled by the kernel,
  per a documented and verifiable declassification criterion. It does not follow
  from a transfer approval.
- The class and provenance are kept with the data and events as long as needed to
  apply the routing rules.

## Destination profile

Before any transfer, the kernel evaluates the destination against a profile
comprising at least:

- authorized classes and purposes;
- data sent and the necessity of transmitting it;
- processing and storage region, if known;
- retention, reuse and possible training;
- relevant sub-processors and deletion mechanisms;
- service identity and verified trust status.

The label "local", "private" or "encrypted" is not enough to establish
conformity. The profile must be explicit and suited to the class and purpose.

## Routing decision

The kernel follows this order:

1. identify the necessary data and its provenance;
2. assign or verify the class, treating any uncertainty restrictively;
3. remove unnecessary elements and apply minimization;
4. verify that the destination profile authorizes this class and purpose;
5. check the approval rules and the operation impact separately;
6. transmit only the authorized context, or refuse and explain the block.

A human approval cannot make a route forbidden by policy acceptable. The absence
of a conformant route does not cause a silent fallback to another provider.

## Special handling of secrets

Secrets are represented in workflows and modules by opaque references. A
dedicated broker can perform an authorized operation without handing the secret
value to the model or module. Logs record the reference, the operation and the
result needed for audit, never the value. If this mechanism does not exist, the
operation requiring the secret is refused.

## Examples

- **Web search request**: the question may be D1 or D2 depending on its content.
  The kernel checks the provider and minimizes the query; an action approval does
  not replace this check.
- **Medical record summary**: the output stays D2 even if shorter. A provider not
  approved for D2 is not used.
- **Authenticated API call**: the token is D3. The connector obtains a reference
  via the broker and performs the call without exposing the token to the model or
  the logs.
- **Unknown file**: the kernel may inspect it in a limited local path, but does
  not transmit it to an external provider before classification.

## Decisions to make before implementation

Define the authorized providers and profiles, how residency and retention are
determined, the declassification rules, key management, and the classification
model for imported files. The system must be able to apply a reliable refusal
before any transfer.
