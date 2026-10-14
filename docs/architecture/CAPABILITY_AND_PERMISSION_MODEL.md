# Capability and permission model

## Purpose

This document defines how the kernel turns a capability declared by a module
into a limited authorization. It complements the [module
protocol](../contracts/MODULE_PROTOCOL.md), the
[manifest](../contracts/MODULE_MANIFEST.md), the [impact and approval
rules](ACTION_IMPACT_AND_APPROVAL.md) and the [security
boundaries](SECURITY_BOUNDARIES.md). It is a conceptual model, not an executable
format.

## Vocabulary

- **Declared capability**: an operation the module knows how to propose or
  perform. It appears in its manifest; it confers no right.
- **Requested permission**: the precise scope the module asks for a task or
  revision.
- **Granted permission**: the kernel's decision, limited by the user's intent,
  policy, data, scope and duration.
- **Approval**: human agreement for a precise action, when required by the impact
  level. It does not replace the kernel's permission.

A module may declare and request; only the kernel may authorize, reduce, suspend
or revoke. The kernel broker applies the authorization at the moment of the
operation.

## Shape of a permission

A granted permission is described at least by:

- a stable capability identifier and the contract version;
- the authorized resource or resource selectors;
- the concerned purpose and workflow;
- the data classes that may be read, produced or transmitted;
- the maximum impact level;
- quantitative and temporal limits;
- destination and approval conditions;
- the module, revision and invocation to which it applies;
- expiry and revocation state.

Values are issued by the kernel and bound to the invocation. Generic wildcards,
implicit scopes and "all accounts/all resources" permissions are refused by
default. An empty resource list means no resource is accessible, never "all".

## Capability families

The names below illustrate the expected level of precision, without imposing a
complete technical taxonomy:

| Family | Bounded example | Scope to specify |
|---|---|---|
| Data read | `notes.read` | Notes space, folders, period, maximum class |
| Internal preparation | `workflow.draft.create` | Given workflow, private location, retention |
| Service read | `calendar.events.read` | Exact account and calendar, period, needed fields |
| External effect | `calendar.event.create` | Account, calendar, guests, interval and allowed fields |
| Communication | `mail.message.send` | Sender account, recipients, attachments and approved content |
| Secret use | `secret.handle.use` | Opaque reference, single operation, allowed service and audience |
| Module lifecycle | `module.propose`, `module.activate` | Exact revision; activation stays subject to the planned approval |

A read capability does not include writing. A preparation capability does not
include sending. Deletion, payment, publication and send operations are distinct
and identified as such; no generic `admin`, `shell` or `network` capability is
assumed.

## Kernel decision

For each operation, the kernel checks all of the following:

1. the module is active, integral and compatible with the required versions;
2. the operation is declared and the requested permission matches its scope;
3. the operation serves the authorized request or workflow;
4. the resource, purpose and data respect the classification and the destination
   profile;
5. the impact stays within the permission limits;
6. quotas, deadlines, dependencies and approval conditions are satisfied;
7. the permission is neither expired nor revoked.

A missing condition leads to a refusal. The kernel may grant a narrower scope
than requested, never a wider one. It returns an understandable reason without
revealing secrets or information the module is not entitled to.

## Preparation/execution separation

Operations that prepare a result are separated from operations that produce an
external effect. For example, `calendar.event.propose` builds a proposal;
`calendar.event.create` actually creates it through the broker. The kernel
validates the proposal, obtains the required approval and re-validates the
parameters before authorizing execution.

Approval does not turn an absent right into a granted right. It authorizes only
the bound proposal and does not hold for another target or a material change.

## Composition and delegation

A module does not transmit its permissions to another module or tool. Any
composition goes back through the kernel. It computes a child authorization that
is the intersection of the already-granted scope, the user request, the policy
and the needs declared by the called component. No step may widen that
intersection.

## Duration, revocation and audit

Invocation permissions expire with the task deadline or a shorter duration. The
kernel may revoke a permission on a cancellation, a policy change, a module
suspension or an incident. New invocations re-evaluate the authorization; an old
agreement is not reused implicitly.

The audit records the capability identity, the decided scopes, the applied
policy, the decision, the associated approval and the result. It avoids copying
secret values or unnecessary private content.

## Example: creating an event

The module declares that it can read availability and propose or create an
event. For the request "prepare a meeting with Sam tomorrow", the kernel grants
reading of the concerned calendar and preparation of a limited draft. The module
proposes the time, duration and guests. The kernel presents the details. After
agreement, it checks that the target and parameters have not changed, then
authorizes the broker to create the event. If the agreement expires or the guest
list changes, it asks again.

## Remaining decisions

Before implementation, define the identifiers and machine schemas, the broker
interface, per-family limits, identity mechanics and audit traces. The model
prescribes neither a language, a transport nor a tool provider.
