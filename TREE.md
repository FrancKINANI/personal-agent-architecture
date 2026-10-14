# Arborescence du dépôt

Cette arborescence décrit les fichiers suivis du dépôt privé
`FrancKINANI/personal-agent-architecture`. Elle est tenue à jour avec les
documents réels; les répertoires générés localement et ignorés par Git ne sont
pas représentés.

```text
personal-agent-architecture/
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
│               ├── valid/     (24 accepted canonical instances)
│               └── invalid/   (47 rejected instances with declared reasons)
└── tools/
    └── contract-check/
        ├── README.md
        ├── check.mjs
        ├── package-lock.json
        └── package.json
```

## État réel du dépôt

Le dépôt contient des décisions, contrats, spécifications, exemples de
conformité et un outil de vérification des contrats. Il ne contient pas encore
d'application, de tests du produit ni de déploiement. `tools/contract-check/`
est un outil de vérification documentaire; ce n'est pas le runtime de
l'application. Son `node_modules/` est généré localement et ignoré par Git.

Le profil initial documenté est un portable Linux, une interface locale et
SQLite. NVIDIA NIM est uniquement un candidat d'évaluation sur données
synthétiques; aucun usage payant ni envoi de données privées n'est prévu dans
le profil actuel. Le portable est un point de départ, pas la limite de la
roadmap à 1, 5 et 10 ans.

Les décisions spécifiées, le profil proposé pour le premier parcours, le
runtime agentique et l'ordre proposé des ADR sont décrits dans le [registre des
décisions](docs/architecture/DECISION_REGISTER.md), le [profil de première
implémentation](docs/architecture/FIRST_IMPLEMENTATION_PROFILE.md), le
[document runtime/harness](docs/architecture/AGENT_RUNTIME_AND_HARNESS.md) et
[la feuille de route des ADR](docs/architecture/ADR_ROADMAP.md). Consulter
aussi [la roadmap](ROADMAP.md) et [le guide documentaire](docs/README.md).
