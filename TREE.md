# Repository tree

This tree describes the tracked files of the private repository
`FrancKINANI/personal-agent-architecture`. It is kept in sync with the real
documents; locally generated directories ignored by Git are not represented.

```text
personal-agent-architecture/
├── .github/
│   └── workflows/
│       └── contract-check.yml
├── .gitignore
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
│               ├── valid/     (28 accepted canonical instances)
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
examples and a contract-checking tool. It does not yet contain an application,
product tests or a deployment. `tools/contract-check/` is a documentation
verification tool; it is not the application runtime. Its `node_modules/` is
generated locally and ignored by Git. `.github/workflows/contract-check.yml`
runs the checker on pushes and pull requests.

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
