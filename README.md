# Agent personnel modulaire — documentation initiale

Ce dépôt formalise l'architecture d'un agent personnel construit autour d'un noyau minimal et de modules indépendants que l'on peut greffer, remplacer ou retirer.

## Vision

- **Noyau central** : gouvernance, orchestration, permissions, politique de données, approbations et audit.
- **Modules greffables** : domaines de connaissance, outils, procédures et tests cohérents, isolés derrière un contrat stable.
- **Apprentissage** : assembler et maintenir ces quatre éléments; toute évolution est préparée et évaluée avant activation.
- **Autonomie contrôlée** : l'agent peut proposer, préparer et tester; une approbation humaine précède l'activation et les actions externes à impact.
- **Communication remplaçable** : les interfaces utilisateur sont des adaptateurs autour du noyau.

Le projet s'inspire du principe de noyau de Linux (responsabilités centrales minimales et interfaces), sans chercher à reproduire son architecture interne.

## État

Documentation de conception uniquement. Aucun code applicatif, déploiement ou automatisation d'action n'est défini ici. Les décisions des ADR sont initiales et révisables.

## Lire dans cet ordre

1. [Vue d'architecture](docs/architecture/OVERVIEW.md)
2. [Noyau et modules](docs/architecture/CORE_AND_MODULES.md)
3. [Contrat de module](docs/contracts/MODULE_CONTRACT.md) et [manifeste](docs/contracts/MODULE_MANIFEST.md)
4. [Taxonomie et dépendances](docs/architecture/TAXONOMY_AND_DEPENDENCIES.md)
5. [Cycle d'apprentissage](docs/architecture/LEARNING_AND_CAPABILITY_LIFECYCLE.md)
6. [Contrat de workflow](docs/contracts/WORKFLOW_CONTRACT.md)
7. [Modèle de menaces](docs/THREAT_MODEL.md)
8. [ADR](docs/adr/)

## Arborescence cible

```text
personal-agent-architecture/
├── README.md
├── TREE.md
└── docs/
    ├── THREAT_MODEL.md
    ├── architecture/{OVERVIEW,CORE_AND_MODULES,TAXONOMY_AND_DEPENDENCIES,LEARNING_AND_CAPABILITY_LIFECYCLE}.md
    ├── contracts/{MODULE_CONTRACT,MODULE_MANIFEST,WORKFLOW_CONTRACT}.md
    └── adr/{0001-core-and-pluggable-modules,0002-human-approval-gates,0003-data-classification-and-routing,0004-persistent-project-workflows}.md
```

## Initialiser Git

```sh
git init -b main
git add README.md TREE.md docs
git commit -m "docs: initial architecture and contracts"
```

Voir [TREE.md](TREE.md) pour le périmètre et les commandes GitHub.
