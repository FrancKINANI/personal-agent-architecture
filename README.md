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

This repository holds the design only: decisions, contracts and
specifications. The code lives in the `personal-agent` repository, a Rust
workspace that implements project creation, reading, owner-scoped listing,
field and task updates, task and project lifecycle transitions, owner-confirmed
decisions, a readable per-workflow export, and local deletion with a
content-free tombstone. The command path runs from schema validation to a storage
transaction.
It covers only what
`personal-agent/specs/001-kernel-walking-skeleton/spec.md`
fixes; the rest of the vision is still specification. SQLite and PostgreSQL
are alternative trusted persistence adapters behind the same kernel-defined
`Store` contract, statically composed by the application; neither is a
capability plugin, and the skeleton does not yet implement dynamic plugin
loading or execution.
PostgreSQL extensions are administrator-managed and do not provide plugin
loading or access to the database for agents.

The target product is a kernel-based system, not a single agent: project
tracking is the first domain, and several agents are intended to contribute to
one common authoritative history through views and permissions computed by the
kernel. Agent runtime, agent profiles and agent-authorized commands are not
implemented yet.
The product is private and is not planned for open-source publication; the
visibility of the document repository is distinct from the future distribution of
the product. The long-term vision and stages are in the [roadmap](ROADMAP.md).
Contracts and specifications carry the invariants; the [architecture
decisions](docs/architecture/DECISION_REGISTER.md) record their status. The pilot
starts locally on the laptop with SQLite; NVIDIA NIM serves synthetic evaluations
only, with no planned paid spend. The [docs guide](docs/README.md) explains where
each source of truth lives.

## Reading path

The deterministic kernel foundation is under implementation. Before treating
the system as a pilot or storing real project data, close the identity, recovery
and acceptance gates in the roadmap and limitations ledger.

1. [Roadmap](ROADMAP.md)
2. [Documentation guide](docs/README.md)
3. [Scope and pilot scenario](docs/architecture/PROJECT_SCOPE_AND_PILOT.md)
4. [Architecture overview](docs/architecture/OVERVIEW.md)
5. [Implementation specifications](docs/specs/README.md)
6. [Contract conformance](docs/contracts/CONFORMANCE.md)
7. [First implementation profile](docs/architecture/FIRST_IMPLEMENTATION_PROFILE.md)
8. [Agent runtime and harness](docs/architecture/AGENT_RUNTIME_AND_HARNESS.md)
9. [ADR roadmap](docs/architecture/ADR_ROADMAP.md)
10. [Limitations and open questions](docs/architecture/LIMITATIONS_AND_OPEN_QUESTIONS.md)
11. [Decision register](docs/architecture/DECISION_REGISTER.md)

## Where the code lives

No executable code is kept here. The implementation is the separate
`personal-agent` repository, which carries the Rust workspace, its Spec Kit
feature artifacts and a vendored copy of
[`docs/specs/schemas/`](docs/specs/schemas) so it builds without this checkout.
The contracts in this repository stay their single source of truth; the code
repository refreshes the copy with `mise run contracts:sync` and fails on drift.

The kernel there implements a growing deterministic foundation: create, read,
owner-scoped list, field and task updates, task and project lifecycle
transitions, owner-confirmed decisions, readable per-workflow export, the
versioned whole-instance archive with restore into an empty instance, a
kernel-issued deletion confirmation and local deletion with a content-free
tombstone, an independent append-only deletion ledger, encrypted backups with
passphrase rotation and offline recovery, and a loopback-only server-rendered
owner interface (`pad-web`). The independent deletion ledger and encrypted
backups are implemented locally; the physical off-host medium and the
storage-scale restore rehearsal remain the open gate before the pilot.
Schema-defined operations not explicitly implemented are refused. The system is
not pilot-ready and must not hold real project data yet. Current status and
evidence are in
[`docs/architecture/IMPLEMENTATION_STATUS.md`](docs/architecture/IMPLEMENTATION_STATUS.md).

Here, `mise install` provisions the pinned tools and `mise run ci` validates the
contracts: the schema, the canonical examples and the state transitions.

## Actual tree

See [TREE.md](TREE.md). The repository stays documentation-first: no deployment,
no runtime service, and no executable code.
