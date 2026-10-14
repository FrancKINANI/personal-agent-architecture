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
- **Pluggable capabilities**: knowledge, tools, procedures, agents and
  evaluations, isolated behind versioned contracts.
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

The repository is documentation-first: the decisions, contracts and
specifications come before the code, and there is no deployment. The first
executable slice now exists under `crates/`: a Rust workspace that implements
project creation, reading, field updates and supported lifecycle transitions as
a kernel walking skeleton, from the validated command to the SQLite transaction.
It covers only what
[`specs/001-kernel-walking-skeleton/spec.md`](specs/001-kernel-walking-skeleton/spec.md)
fixes; the rest of the vision is still specification. SQLite is a trusted
persistence adapter behind a kernel-defined contract, statically composed by
the application; it is not a capability plugin, and the skeleton does not yet
implement dynamic plugin loading or execution.

The product is a kernel-based system, not a single agent: project
tracking is the first domain, and several agents can contribute to one common
authoritative history through the views and permissions computed by the kernel.
The product is private and is not planned for open-source publication; the
visibility of the document repository is distinct from the future distribution of
the product. The long-term vision and stages are in the [roadmap](ROADMAP.md).
Contracts and specifications carry the invariants; the [architecture
decisions](docs/architecture/DECISION_REGISTER.md) record their status. The pilot
starts locally on the laptop with SQLite; NVIDIA NIM serves synthetic evaluations
only, with no planned paid spend. The [docs guide](docs/README.md) explains where
each source of truth lives.

## Reading path

Code does not begin before the documentation gate defined in the roadmap is
closed: the decisions needed for the first path are taken or bounded, the
specifications are coherent and the owner accepts the known limits.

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

## Working on the code

The Rust workspace in `crates/` implements the first slice. `mise install`
provisions the pinned tools, then `mise run ci` runs everything CI runs (the
contract checker plus the workspace build and tests). Equivalent direct
commands are `cargo test --workspace` from the repository root and
`npm run check` inside `tools/contract-check/`. The end-to-end command line is
documented in the [walking skeleton
quickstart](specs/001-kernel-walking-skeleton/quickstart.md).

## Actual tree

See [TREE.md](TREE.md). The repository stays documentation-first: no deployment
or runtime service is present yet, and the executable code is limited to the
kernel walking skeleton.
