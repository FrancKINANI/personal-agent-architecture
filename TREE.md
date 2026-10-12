# Arborescence du dépôt

Le dépôt privé [FrancKINANI/personal-agent-architecture](https://github.com/FrancKINANI/personal-agent-architecture) contient actuellement les fichiers suivants :

```text
personal-agent-architecture/
├── README.md
├── TREE.md
└── docs/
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
    │   └── PROJECT_SCOPE_AND_PILOT.md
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
    │   ├── SECURITY_AND_OPERATIONS_SPEC.md
    │   ├── ACCEPTANCE_AND_RELEASE_SPEC.md
    │   └── schemas/
    │       └── core-contracts.schema.json
    └── adr/
        ├── 0001-core-and-pluggable-modules.md
        ├── 0002-human-approval-gates.md
        ├── 0003-data-classification-and-routing.md
        ├── 0004-persistent-project-workflows.md
        └── 0005-initial-implementation-profile.md
```

## État et périmètre

Les fichiers d'architecture et contrats listés sont présents dans le dépôt. Aucun code applicatif n'est inclus. `src/`, `tests/`, `deploy/` et les configurations/secrets d'exécution sont absents.

Les spécifications définissent les formes canoniques des contrats. Le profil initial est défini dans ADR 0005; le fournisseur de modèle, l'identité concrète, l'hébergement, la gestion des clés et l'isolation des modules tiers restent à sélectionner ou vérifier avant les composants et déploiements concernés.
