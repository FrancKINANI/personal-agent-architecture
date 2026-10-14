# Repository tree

This tree describes the tracked files of the private repository
`FrancKINANI/personal-agent-architecture`. It is kept in sync with the real
documents; locally generated directories ignored by Git are not represented.

```text
personal-agent-architecture/
├── .github/
│   └── workflows/
│       ├── contract-check.yml
│       └── rust.yml
├── .gitignore
├── .mise.toml
├── Cargo.toml                (workspace root)
├── Cargo.lock
├── README.md
├── ROADMAP.md
├── TREE.md
├── crates/                   (Rust workspace: deterministic kernel foundation)
│   ├── domain/               (pure domain model, no I/O)
│   │   ├── Cargo.toml
│   │   └── src/lib.rs
│   ├── kernel/               (command validation, service and persistence contract)
│   │   ├── Cargo.toml
│   │   ├── src/
│   │   │   ├── lib.rs
│   │   │   ├── service.rs
│   │   │   └── validation.rs
│   │   └── tests/schema_conformance.rs
│   ├── store/                (trusted SQLite persistence adapter)
│   │   ├── Cargo.toml
│   │   ├── src/
│   │   │   ├── lib.rs
│   │   │   └── sqlite.rs
│   │   └── tests/
│   │       ├── common/mod.rs
│   │       ├── conflicts.rs
│   │       ├── create.rs
│   │       ├── idempotency.rs
│   │       ├── list.rs
│       │   ├── tasks.rs
│       │   ├── transitions.rs
│   │       └── update.rs
│   └── app/                  (CLI adapter: pad-app)
│       ├── Cargo.toml
│       └── src/main.rs
├── specs/                    (Spec Kit feature artifacts)
│   └── 001-kernel-walking-skeleton/
│       ├── spec.md
│       ├── plan.md
│       ├── research.md
│       ├── data-model.md
│       ├── quickstart.md
│       ├── tasks.md
│       ├── checklists/requirements.md
│       └── contracts/commands.md
├── .specify/                 (Spec Kit configuration, templates and scripts)
│   ├── memory/constitution.md
│   ├── templates/
│   ├── scripts/bash/
│   ├── integrations/
│   └── workflows/
├── .pi/                      (Spec Kit command prompts for the Pi agent)
│   └── prompts/
├── docs/
│   ├── README.md
│   ├── THREAT_MODEL.md
│   ├── adr/
│   │   ├── 0001-core-and-pluggable-modules.md
│   │   ├── 0002-human-approval-gates.md
│   │   ├── 0003-data-classification-and-routing.md
│   │   ├── 0004-persistent-project-workflows.md
│   │   └── 0005-initial-implementation-profile.md
│   ├── architecture/
│   │   ├── ACTION_IMPACT_AND_APPROVAL.md
│   │   ├── ADR_ROADMAP.md
│   │   ├── AGENT_RUNTIME_AND_HARNESS.md
│   │   ├── CAPABILITY_AND_PERMISSION_MODEL.md
│   │   ├── CORE_AND_MODULES.md
│   │   ├── DATA_CLASSIFICATION_AND_ROUTING.md
│   │   ├── DECISION_REGISTER.md
│   │   ├── DEPLOYMENT_AND_MODEL_DECISIONS.md
│   │   ├── FIRST_IMPLEMENTATION_PROFILE.md
│   │   ├── LEARNING_AND_CAPABILITY_LIFECYCLE.md
│   │   ├── LIMITATIONS_AND_OPEN_QUESTIONS.md
│   │   ├── MODEL_DEPENDENCY_RISK.md
│   │   ├── OVERVIEW.md
│   │   ├── PERSISTENCE_AND_RECOVERY.md
│   │   ├── PROJECT_SCOPE_AND_PILOT.md
│   │   ├── SECURITY_BOUNDARIES.md
│   │   └── TAXONOMY_AND_DEPENDENCIES.md
│   ├── contracts/
│   │   ├── CONFORMANCE.md
│   │   ├── MODULE_CONTRACT.md
│   │   ├── MODULE_MANIFEST.md
│   │   ├── MODULE_PROTOCOL.md
│   │   └── WORKFLOW_CONTRACT.md
│   └── specs/
│       ├── README.md
│       ├── ACCEPTANCE_AND_RELEASE_SPEC.md
│       ├── INTERFACES_AND_PROTOCOL.md
│       ├── MODEL_EVALUATION_PROTOCOL.md
│       ├── SECURITY_AND_OPERATIONS_SPEC.md
│       ├── STATE_AND_PERSISTENCE_SPEC.md
│       ├── SYSTEM_SPEC.md
│       ├── TRANSACTION_AND_RECOVERY_PROTOCOL.md
│       └── schemas/
│           ├── core-contracts.schema.json
│           ├── state-transitions.json
│           └── examples/
│               ├── README.md
│               ├── cases.json
│               ├── transitions.json
│               ├── valid/     (29 accepted canonical instances)
│               └── invalid/   (49 rejected instances with declared reasons)
└── tools/
    └── contract-check/
        ├── README.md
        ├── check.mjs
        ├── package-lock.json
        └── package.json
```

## Actual repository state

The repository contains decisions, contracts, specifications, conformance
examples and a contract-checking tool. It also contains the first executable
slice of the kernel: `crates/` is a Rust workspace whose `domain` crate holds
the pure state machines and command types, `kernel` validates commands against
`docs/specs/schemas/core-contracts.schema.json` and runs the application
service, `store` implements SQLite transactional persistence with idempotency
and revision checks, and `app` is the unauthenticated CLI adapter. The current
command set includes project create/get/list/update and selected lifecycle
transitions; it is not ready for real project data. The scope of that slice is
fixed by [`specs/001-kernel-walking-skeleton/spec.md`](specs/001-kernel-walking-skeleton/spec.md)
and its plan, tasks and contracts.

`tools/contract-check/` is a documentation verification tool; it is not the
application runtime. Its `node_modules/` is generated locally and ignored by
Git, as is the Rust `target/` directory. Two workflows run on pushes and pull
requests: `.github/workflows/contract-check.yml` runs the schema checker and
`.github/workflows/rust.yml` formats, builds and tests the workspace.

`.mise.toml` pins the toolchain (Node for the checker, Python and `uv` for the
Spec Kit CLI) and exposes `mise run contract-check`, `mise run build`,
`mise run test` and `mise run ci`, plus `mise run spec-kit` to install or
refresh the Spec Kit CLI and `mise run spec-kit-check` to verify it. The `.specify/` and `.pi/` directories are
generated by the Spec Kit CLI (`specify init --ai pi`) and carry the
constitution, templates and command prompts; they do not affect the runtime.

The documented initial profile is a Linux laptop, a local interface and SQLite.
NVIDIA NIM is only an evaluation candidate on synthetic data; no paid use or
sending of private data is planned in the current profile. The laptop is a
starting point, not the limit of the 1-, 5- and 10-year roadmap.

The specified decisions, the proposed first-path profile, the agent runtime and
the proposed ADR order are described in the [decision
register](docs/architecture/DECISION_REGISTER.md), the [first implementation
profile](docs/architecture/FIRST_IMPLEMENTATION_PROFILE.md), the [runtime/harness
document](docs/architecture/AGENT_RUNTIME_AND_HARNESS.md) and the [ADR
roadmap](docs/architecture/ADR_ROADMAP.md). See also [the roadmap](ROADMAP.md)
and [the documentation guide](docs/README.md).
