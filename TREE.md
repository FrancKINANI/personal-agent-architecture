# Arborescence du dépôt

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
    │   └── LEARNING_AND_CAPABILITY_LIFECYCLE.md
    ├── contracts/
    │   ├── MODULE_CONTRACT.md
    │   ├── MODULE_MANIFEST.md
    │   └── WORKFLOW_CONTRACT.md
    └── adr/
        ├── 0001-core-and-pluggable-modules.md
        ├── 0002-human-approval-gates.md
        ├── 0003-data-classification-and-routing.md
        └── 0004-persistent-project-workflows.md
```

## Périmètre initial

Seuls des documents de conception sont inclus. `src/`, `tests/`, `deploy/` et les secrets/configurations d'exécution sont absents; ils seront ajoutés après validation.

## Créer le dépôt GitHub

Après connexion GitHub, créer un dépôt vide privé nommé par exemple `personal-agent-architecture`, puis :

```sh
cd ~/lab/personal-agent-architecture
git init -b main
git add README.md TREE.md docs
git commit -m "docs: initial architecture and contracts"
gh repo create personal-agent-architecture --private --source=. --remote=origin --push
```

Remplacer `--private` par `--public` seulement si tu veux rendre ces documents publics.
