# Repository tree

This tree describes the tracked files of the private repository
`FrancKINANI/personal-agent-architecture`. It is kept in sync with the real
documents; locally generated directories ignored by Git are not represented.

The repository holds the design of the project. The code is in the sibling
repository `personal-agent`; nothing here is executable except the
documentation checker below.

```text
personal-agent-architecture/
├── .github/
│   └── workflows/
│       └── contract-check.yml
├── .gitignore
├── .mise.toml                (Node for the contract checker)
├── README.md
├── ROADMAP.md
├── TREE.md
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
│   │   ├── IMPLEMENTATION_STATUS.md
│   │   ├── LEARNING_AND_CAPABILITY_LIFECYCLE.md
│   │   ├── LIMITATIONS_AND_OPEN_QUESTIONS.md
│   │   ├── MODEL_DEPENDENCY_RISK.md
│   │   ├── OVERVIEW.md
│   │   ├── PERSISTENCE_AND_RECOVERY.md
│   │   ├── PILOT_TRIAL_PROTOCOL.md
│   │   ├── PROJECT_SCOPE_AND_PILOT.md
│   │   ├── SECURITY_BOUNDARIES.md
│   │   └── TAXONOMY_AND_DEPENDENCIES.md
│   ├── contracts/
│   │   ├── CONFORMANCE.md
│   │   ├── MODULE_CONTRACT.md
│   │   ├── MODULE_MANIFEST.md
│   │   ├── MODULE_PROTOCOL.md
│   │   └── WORKFLOW_CONTRACT.md
│   ├── diagrams/
│   │   ├── README.md
│   │   ├── project-lifecycle.html
│   │   ├── command-path.html
│   │   ├── archive-roundtrip.html
│   │   ├── persistence-erd.html
│   │   └── src/                (JSON sources for byte-exact reproduction)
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
│               ├── valid/     (canonical accepted instances)
│               └── invalid/   (rejected instances with declared reasons)
└── tools/
    └── contract-check/
        ├── README.md
        ├── check.mjs
        ├── package-lock.json
        └── package.json
```

## Actual repository state

The repository contains decisions, contracts, specifications and the conformance
examples that make them executable. `docs/specs/schemas/` is the single source
of truth for the contracts: the JSON Schema, the allowed state transitions with
their guards, and one canonical example per document and per refusal. The code
repository `personal-agent` keeps a copy of that directory and fails when the
two diverge.

`tools/contract-check/` is a documentation verification tool; it is not the
application runtime. It meta-validates the schema, requires every valid example
to match exactly one branch of the root `oneOf`, and requires every invalid
example to be rejected for the reason declared in `cases.json`. Its
`node_modules/` is generated locally and ignored by Git. The
`.github/workflows/contract-check.yml` workflow runs it on pushes and pull
requests.

`.mise.toml` pins the Node toolchain and exposes `mise run contract-check`,
`mise run contract-report` and `mise run ci`. The Rust toolchain, the Spec Kit
CLI and the workspace build and tests are configured in `personal-agent`.

The documented initial profile is a Linux laptop, a local interface and SQLite.
NVIDIA NIM is only an evaluation candidate on synthetic data; no paid use or
sending of private data is planned in the current profile. The laptop is a
starting point, not the limit of the 1-, 5- and 10-year roadmap.

The specified decisions, the accepted first implementation profile, the agent
runtime and the proposed ADR order are described in the [decision
register](docs/architecture/DECISION_REGISTER.md), the [first implementation
profile](docs/architecture/FIRST_IMPLEMENTATION_PROFILE.md), the [runtime/harness
document](docs/architecture/AGENT_RUNTIME_AND_HARNESS.md) and the [ADR
roadmap](docs/architecture/ADR_ROADMAP.md). See also [the roadmap](ROADMAP.md)
and [the documentation guide](docs/README.md).
