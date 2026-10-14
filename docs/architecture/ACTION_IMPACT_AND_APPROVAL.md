# Action impact and approval rules

## Purpose

This document specifies when a capability may be executed without a one-off
approval, and when the kernel must suspend the workflow to ask for agreement. It
complements the [module protocol](../contracts/MODULE_PROTOCOL.md), the
[security boundaries](SECURITY_BOUNDARIES.md) and the [human approval
ADR](../adr/0002-human-approval-gates.md).

These levels are conceptual. They are not yet executable permissions.

## Two axes to keep separate

An action's impact and the sensitivity of the data it uses are two different
things. An operation may be local but process highly sensitive data; a public
operation may contain no private data. The kernel therefore evaluates separately:

1. **Operation impact**: what changes or becomes visible because of the
   operation.
2. **Data exposure**: which data is consulted, transformed or sent, and to which
   destination.

The data class never drops because a module reformulates or summarizes it. Any
output to a provider or external service passes through the classification and
routing rules.

## Impact levels

| Level | Type | Examples | Default rule |
|---|---|---|---|
| **I0 — Local computation** | Computation without reading new private data or durable modification | Summarize text already provided, compare two options in memory | No one-off approval; limits and policy still apply |
| **I1 — Read** | Read-only of an authorized source, with no change requested in that source | Search notes already accessible, consult a calendar | No one-off approval if the source and its scope are already authorized; check any data sent to the source |
| **I2 — Internal preparation** | Reversible creation or modification of a draft or the workflow's private state | Prepare an email draft, save a proposed task | Allowed only in the requested scope or explicitly permitted; never published or sent by this permission alone |
| **I3 — Reversible external effect** | Modification of an external service that can generally be undone | Create a private event, modify a project item, send a revocable invitation | Explicit, one-off approval bound to the action and its exact parameters |
| **I4 — High-consequence external effect** | Public, financial, legally significant, destructive or hard-to-undo action | Publish publicly, pay, permanently delete, send a formal commitment | Strengthened explicit approval; show the consequence and ask for dedicated confirmation immediately before execution |

A composite action takes the highest level of its steps. Uncertainty about
impact or reversibility leads to suspending and asking for clarification; it
does not justify a lower level.

## Cross-cutting rules

- Installing a module, declaring a capability or passing its tests is not
  permission.
- Read permissions are bounded by source, scope, purpose and duration. An
  external read may expose a query to the consulted service; the kernel therefore
  also evaluates the data transmitted.
- I3 or I4 approval is single-use and covers the operation, the account or
  target, the parameters, the outbound data, the consequences and a deadline.
- An approval does not authorize the following steps of a workflow, another
  target or a material variation of the parameters.
- Silence, ambiguous agreement, an old approval or an approval given by an
  unauthorized identity do not count as agreement.
- I4 approval is requested at execution time, after checking the state and
  immediately before the effect; a local deletion is subject to the same
  strengthened confirmation. It cannot be absorbed by a general workflow
  approval.
- If the external state is uncertain after a failure, do not repeat I3/I4 before
  reconciliation.
- An approval does not make a data transfer forbidden by policy conformant. The
  kernel must refuse incompatible destinations even if the user confirms the
  action.

## Presenting an approval request

Before asking for agreement, the kernel presents in understandable terms:

- the action and its impact level;
- the target or concerned account;
- the parameters that will be applied;
- the data sent and their destination;
- the expected consequences, reversibility and known risks;
- the limits of the agreement and its expiry.

The user can approve or reject. A rejection leaves the effect unexecuted; the
kernel may keep a safe draft and explain the possible continuation.

## Example paths

**Email draft**: local I0 redaction, saving to the private draft as I2 if that
scope is requested, sending as I3 with approval bound to the recipient, subject
and content. Any change to the recipient or content after agreement invalidates
it.

**External search**: a search may be read-only (I1) while transferring search
terms to the provider. The kernel separately checks the classification of these
terms, the authorized provider and its retention policy; the I1 label does not
bypass these controls.

**Deletion**: moving an item to a recoverable trash is generally I3; permanent
deletion is I4 and requires strengthened confirmation. If reversibility is
unknown, treat it as I4 or stop.

## Remaining decisions

Provider lists, persistent read permissions, draft management, the concrete
mechanics of strengthened confirmation and per-domain rules must be decided
before implementation. No exception or permanent approval is implicit in this
first version.
