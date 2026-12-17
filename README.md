# Personal Agent Architecture

This repository formalizes the design of a private, durable and extensible
personal system, governed by a central kernel to which capabilities and several
specialized agents plug in, sharing an authoritative history. The project starts
on the current Linux laptop, but its vision covers the needs and hardware that
will evolve over 1, 5 and 10 years. The laptop is the starting point, not the
limit of the architecture.

## Vision

- **Central kernel**: governance, orchestration, permissions, data policy,
  approvals, persistence and audit.
- **Pluggable capabilities**: knowledge, tools, procedures and evaluations are
  packaged behind versioned contracts. Agents are separate harness profiles
  that use those capabilities through kernel-issued authority; the current
  manifest does not yet support an agent component.
- **Learning**: assemble and maintain those capabilities; every evolution is
  prepared and evaluated before activation.
- **Controlled autonomy**: the agent may propose, prepare and test; a human
  approval precedes activation and externally acting operations.
- **Replaceable communication**: user interfaces are adapters around the kernel.
- **Built to last**: versioned contracts, portable data, migrations, verified
  recovery and replaceable providers allow evolution without confusing the first
  deployment with the long-term target.

The project draws on the Linux kernel principle (minimal central
responsibilities and interfaces), without seeking to reproduce its internal
architecture.

## Current state

This repository holds the design, contracts, specifications and documentation
checker. The code lives in the `personal-agent` repository, a Rust workspace
that implements every schema-defined operation: project creation, reading,
owner-scoped listing, field and task updates, task and project lifecycle
transitions, owner-confirmed decisions, portable archive creation/verification
and import into an empty instance, approvals, readable per-workflow export,
local deletion with a content-free tombstone and a fail-closed off-host ledger
mirror, one-owner identity with Argon2id passphrases and opaque sessions,
client-side encrypted backup/restore/prune, and a loopback-only owner web
interface (`pad-web`). The command path runs from schema validation to a storage
transaction; `pad-web` and the `pad-app` CLI add no policy of their own.
SQLite and PostgreSQL are alternative trusted persistence adapters behind the
same kernel-defined `Store` contract, statically composed by the application;
neither is a capability plugin, and no dynamic plugin loading or execution is
implemented. PostgreSQL extensions are administrator-managed and do not provide
plugin loading or access to the database for agents. The PostgreSQL adapter has
no session store or deletion ledger, so the CLI refuses it.

The deterministic kernel foundation and gates 1, 3 and 4 are implemented; the
system is still not pilot-ready because gate 2's physical backup and deletion
ledger medium and production-size restore evidence are open. Agent runtime,
agent profiles, model assistance, modules and external effects are not
implemented yet. The target product is a kernel-based system, not a single
agent: project tracking is the first domain, and several agents are intended to
contribute to one common authoritative history through views and permissions
computed by the kernel. The product is private and is not planned for
open-source publication; the visibility of the document repository is distinct
from the future distribution of the product. The long-term vision and stages
are in the [roadmap](ROADMAP.md). Contracts and specifications carry the
invariants; the [architecture decisions](docs/architecture/DECISION_REGISTER.md)
record their status. The pilot starts locally on the laptop with SQLite;
NVIDIA NIM serves synthetic evaluations only, with no planned paid spend. The
[docs guide](docs/README.md) explains where each source of truth lives.

## Reading path

The deterministic kernel foundation is implemented. Before treating the system
as a pilot or storing real project data, close gate 2's physical backup and
deletion-ledger medium evidence and the acceptance gates in the roadmap and
limitations ledger.

1. [Roadmap](ROADMAP.md)
2. [Documentation guide](docs/README.md)
3. [Scope and pilot scenario](docs/architecture/PROJECT_SCOPE_AND_PILOT.md)
4. [Pilot trial protocol](docs/architecture/PILOT_TRIAL_PROTOCOL.md) — proposed
   single-use trial for conversation capture and delayed resumption
5. [Architecture overview](docs/architecture/OVERVIEW.md)
6. [Implementation specifications](docs/specs/README.md)
7. [Contract conformance](docs/contracts/CONFORMANCE.md)
8. [First implementation profile](docs/architecture/FIRST_IMPLEMENTATION_PROFILE.md)
9. [Agent runtime and harness](docs/architecture/AGENT_RUNTIME_AND_HARNESS.md)
10. [ADR roadmap](docs/architecture/ADR_ROADMAP.md)
11. [Limitations and open questions](docs/architecture/LIMITATIONS_AND_OPEN_QUESTIONS.md)
12. [Decision register](docs/architecture/DECISION_REGISTER.md)

## Where the code lives

The implementation is the separate `personal-agent` repository, which carries
the Rust workspace, its Spec Kit feature artifacts and a vendored copy of
[`docs/specs/schemas/`](docs/specs/schemas) so it builds without this checkout.
The contracts in this repository stay their single source of truth; the code
repository refreshes the copy with `mise run contracts:sync` and fails on drift.
This repository itself keeps only the documentation checker under
`tools/contract-check/`.

The kernel there implements the deterministic foundation: create, read,
owner-scoped list, field and task updates, task and project lifecycle
transitions, owner-confirmed decisions, readable per-workflow export, the
versioned whole-instance archive with verification and restore into an empty
instance, a kernel-issued deletion confirmation, a durable deletion ledger with
its mandatory off-host mirror, client-side encrypted backup with clean-location
restore and daily-generation pruning, one-owner identity with opaque sessions
and offline recovery, and the loopback `pad-web` owner interface. The system is
not ready for real project data until the physical backup and ledger medium and
a production-size restore are verified. Agent runtime, model assistance, modules
and external effects remain unimplemented. Current status and evidence are in
[`docs/architecture/IMPLEMENTATION_STATUS.md`](docs/architecture/IMPLEMENTATION_STATUS.md);
the end-to-end command line and local web flows are documented in
`personal-agent/specs/001-kernel-walking-skeleton/quickstart.md`.

Here, `mise install` provisions the pinned tools and `mise run ci` validates the
contracts: the schema, the canonical examples and the state transitions.

## Actual tree

See [TREE.md](TREE.md). The repository stays documentation-first: it holds
design, contracts and the documentation checker, with no deployment or remote
runtime service. The application runs locally in `personal-agent`, and
`pad-web` binds loopback only.
