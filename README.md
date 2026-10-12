# Agent personnel modulaire — documentation d'architecture

Ce dépôt public formalise la conception d'un agent personnel construit autour d'un noyau central minimal et de modules indépendants que l'on peut greffer, remplacer ou retirer.

## Vision

- **Noyau central** : gouvernance, orchestration, permissions, politique de données, approbations, persistance et audit.
- **Modules greffables** : connaissances, outils, procédures et évaluations, isolés derrière des contrats versionnés.
- **Apprentissage** : assembler et maintenir ces capacités; chaque évolution est préparée et évaluée avant activation.
- **Autonomie contrôlée** : l'agent peut proposer, préparer et tester; une approbation humaine précède l'activation et les actions externes à impact.
- **Communication remplaçable** : les interfaces utilisateur sont des adaptateurs autour du noyau.

Le projet s'inspire du principe de noyau de Linux (responsabilités centrales minimales et interfaces), sans chercher à reproduire son architecture interne.

## État actuel

Le dépôt GitHub public existe : [FrancKINANI/personal-agent-architecture](https://github.com/FrancKINANI/personal-agent-architecture). Il contient uniquement des documents de conception. Aucun code applicatif, déploiement ou automatisation d'action n'est défini. Les contrats sont conceptuels; les choix d'implémentation restent à décider.

## Parcours de lecture

1. [Vue d'architecture](docs/architecture/OVERVIEW.md)
2. [Noyau et modules](docs/architecture/CORE_AND_MODULES.md)
3. [Modèle des capacités et permissions](docs/architecture/CAPABILITY_AND_PERMISSION_MODEL.md)
4. [Protocole de capacité des modules](docs/contracts/MODULE_PROTOCOL.md)
5. [Contrat et manifeste de module](docs/contracts/MODULE_CONTRACT.md) · [manifeste](docs/contracts/MODULE_MANIFEST.md)
6. [Taxonomie et dépendances](docs/architecture/TAXONOMY_AND_DEPENDENCIES.md)
7. [Cycle d'apprentissage](docs/architecture/LEARNING_AND_CAPABILITY_LIFECYCLE.md)
8. [Contrat de workflow](docs/contracts/WORKFLOW_CONTRACT.md) · [persistance et reprise](docs/architecture/PERSISTENCE_AND_RECOVERY.md)
9. [Impact des actions et approbations](docs/architecture/ACTION_IMPACT_AND_APPROVAL.md)
10. [Classification des données et routage](docs/architecture/DATA_CLASSIFICATION_AND_ROUTING.md)
11. [Frontières de sécurité et isolation](docs/architecture/SECURITY_BOUNDARIES.md) · [modèle de menaces](docs/THREAT_MODEL.md)
12. [Critères de conformité](docs/contracts/CONFORMANCE.md)
13. [Décisions d'architecture](docs/adr/)

## Arborescence réelle

Voir [TREE.md](TREE.md). Le dépôt reste documentation-first : les répertoires de code, tests et déploiement ne sont pas encore présents.
