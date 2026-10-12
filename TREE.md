# Arborescence du dépôt

Le dépôt privé [FrancKINANI/personal-agent-architecture](https://github.com/FrancKINANI/personal-agent-architecture) contient actuellement les fichiers suivants :

```text
personal-agent-architecture/
├── .gitignore
├── README.md
├── TREE.md
├── docs/
    ├── THREAT_MODEL.md
    ├── architecture/
    │   ├── OVERVIEW.md
    │   ├── CORE_AND_MODULES.md
    │   ├── TAXONOMY_AND_DEPENDENCIES.md
    │   ├── LEARNING_AND_CAPABILITY_LIFECYCLE.md
    │   ├── ACTION_IMPACT_AND_APPROVAL.md
    │   ├── CAPABILITY_AND_PERMISSION_MODEL.md
    │   ├── DECISION_REGISTER.md
    │   ├── DATA_CLASSIFICATION_AND_ROUTING.md
    │   ├── SECURITY_BOUNDARIES.md
    │   ├── PERSISTENCE_AND_RECOVERY.md
    │   ├── PROJECT_SCOPE_AND_PILOT.md
    │   ├── MODEL_DEPENDENCY_RISK.md
    │   └── DEPLOYMENT_AND_MODEL_DECISIONS.md
    ├── contracts/
    │   ├── MODULE_CONTRACT.md
    │   ├── MODULE_MANIFEST.md
    │   ├── MODULE_PROTOCOL.md
    │   ├── WORKFLOW_CONTRACT.md
    │   └── CONFORMANCE.md
    ├── specs/
    │   ├── README.md
    │   ├── SYSTEM_SPEC.md
    │   ├── INTERFACES_AND_PROTOCOL.md
    │   ├── STATE_AND_PERSISTENCE_SPEC.md
    │   ├── TRANSACTION_AND_RECOVERY_PROTOCOL.md
    │   ├── SECURITY_AND_OPERATIONS_SPEC.md
    │   ├── ACCEPTANCE_AND_RELEASE_SPEC.md
    │   ├── MODEL_EVALUATION_PROTOCOL.md
    │   └── schemas/
    │       ├── core-contracts.schema.json
    │       ├── state-transitions.json
    │       └── examples/
    │           ├── README.md
    │           ├── cases.json
    │           ├── transitions.json
    │           ├── valid/     (23 instances: one per root document and per kernel operation)
    │           └── invalid/   (47 rejected instances, each with a reason declared in cases.json)
    └── adr/
        ├── 0001-core-and-pluggable-modules.md
        ├── 0002-human-approval-gates.md
        ├── 0003-data-classification-and-routing.md
        ├── 0004-persistent-project-workflows.md
        └── 0005-initial-implementation-profile.md
└── tools/
    └── contract-check/
        ├── README.md
        ├── check.mjs
        ├── package.json
        └── package-lock.json
```

## État et périmètre

Les fichiers d'architecture et contrats listés sont présents dans le dépôt. Aucun code applicatif n'est inclus. `src/`, `tests/`, `deploy/` et les configurations/secrets d'exécution sont absents.

`tools/contract-check/` is documentation tooling, not application code. It checks the canonical contract examples against the JSON Schema contract and stays outside the Rust service boundary; it holds no runtime data and no secrets. Its dependency directory `node_modules/` is generated locally and ignored by git.

Les spécifications définissent les formes canoniques des contrats. Le profil de départ est défini dans ADR 0005 et `docs/architecture/DEPLOYMENT_AND_MODEL_DECISIONS.md` : portable Linux actuel, interface locale, SQLite, aucun serveur ajouté et tests NVIDIA NIM avec données synthétiques seulement, sans dépenses payantes autorisées. La sauvegarde séparée, l'état de chiffrement, l'identité concrète, le modèle et l'isolation des modules tiers restent à vérifier avant les usages concernés; la mise à l'échelle est reportée.
