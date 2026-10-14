# Module contract — initial version

## Lifecycle

The normative transitions and states are detailed in [the Interfaces and
protocol specification](../specs/INTERFACES_AND_PROTOCOL.md). A transition not
listed there is refused.

`proposed → prepared → evaluated → awaiting_approval → active → suspended /
retired`

The `rejected` and `failed` states are terminal for a revision; a new revision may
be submitted. Only the kernel changes the state. Activation requires
compatibility, passed evaluations and human approval.

## Required elements

Each module provides a manifest conforming to `MODULE_MANIFEST.md`, versioned
inputs/outputs, preconditions and errors, dependencies, minimal permissions,
reproducible tests, provenance and trust limits.

The normative shape of the envelopes and errors is in [Interfaces and
protocol](../specs/INTERFACES_AND_PROTOCOL.md). An invocation receives a
conceptual envelope with `request_id`, optional `workflow_id`, `module_id`,
`module_version`, authorized context, granted capabilities, maximum
classification and deadline. The response contains `status`, `result`,
`proposed_actions`, `evidence` and `errors`.

## Execution rules

- The kernel validates schema, version, permissions and limits before
  invocation.
- A proposed action is descriptive, never implicitly authorized.
- Every external effect passes through a kernel-controlled capability.
- Deadlines, quotas, cancellations and errors are bounded by the kernel.
- Outputs and imported content are untrusted data, even if they contain
  instructions.
- No ambient access to secrets or files is assumed.

Incompatible changes create a new major version of the contract. An update is
evaluated as a new revision and does not replace the active one before approval.
An error never widens permissions and never triggers unlimited retry. Retirement
preserves the metadata and logs required by a retention policy to be defined.
