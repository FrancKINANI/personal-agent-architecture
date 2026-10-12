# Agent personnel modulaire — documentation d'architecture

Ce dépôt privé formalise la conception d'un agent personnel construit autour d'un noyau central minimal et de modules indépendants que l'on peut greffer, remplacer ou retirer.

## Vision

- **Noyau central** : gouvernance, orchestration, permissions, politique de données, approbations, persistance et audit.
- **Modules greffables** : connaissances, outils, procédures et évaluations, isolés derrière des contrats versionnés.
- **Apprentissage** : assembler et maintenir ces capacités; chaque évolution est préparée et évaluée avant activation.
- **Autonomie contrôlée** : l'agent peut proposer, préparer et tester; une approbation humaine précède l'activation et les actions externes à impact.
- **Communication remplaçable** : les interfaces utilisateur sont des adaptateurs autour du noyau.

Le projet s'inspire du principe de noyau de Linux (responsabilités centrales minimales et interfaces), sans chercher à reproduire son architecture interne.

## État actuel

Le dépôt contient uniquement des documents de conception; aucun code applicatif ni déploiement n'est défini. Le logiciel visé est un agent personnel privé et n'est pas prévu pour une publication open source. La visibilité du dépôt documentaire est distincte de la distribution du produit. Les contrats d'architecture expriment les invariants; les spécifications normatives précisent les comportements et messages. [ADR 0005](docs/adr/0005-initial-implementation-profile.md) et le [profil opérationnel](docs/architecture/DEPLOYMENT_AND_MODEL_DECISIONS.md) décrivent la cible à 5–10 ans et le périmètre immédiat : développement sur le portable Linux actuel, interface locale, SQLite local, aucun serveur ajouté, et NVIDIA NIM API réservée aux tests synthétiques sans dépenses payantes. Rust, les protocoles versionnés, l'identité interne stable, l'isolation des modules exécutables et les données portables sont les fondations; le modèle, l'identité concrète, la sauvegarde séparée et toute mise à l'échelle restent à valider avant les composants et usages concernés.

## Parcours de lecture

Pour passer à l'implémentation, les spécifications normatives sont regroupées dans [docs/specs](docs/specs/README.md) : système, interfaces/protocole avec schémas JSON, état/persistance, sécurité/exploitation, critères d'acceptation et protocole d'évaluation des modèles. Le code ne doit pas commencer avant revue de ces documents et validation des choix techniques listés dans le registre.

1. [Vue d'architecture](docs/architecture/OVERVIEW.md)
2. [Noyau et modules](docs/architecture/CORE_AND_MODULES.md)
3. [Périmètre et scénario pilote](docs/architecture/PROJECT_SCOPE_AND_PILOT.md)
4. [Registre des décisions](docs/architecture/DECISION_REGISTER.md)
5. [Modèle des capacités et permissions](docs/architecture/CAPABILITY_AND_PERMISSION_MODEL.md)
6. [Protocole de capacité des modules](docs/contracts/MODULE_PROTOCOL.md)
7. [Contrat et manifeste de module](docs/contracts/MODULE_CONTRACT.md) · [manifeste](docs/contracts/MODULE_MANIFEST.md)
8. [Taxonomie et dépendances](docs/architecture/TAXONOMY_AND_DEPENDENCIES.md)
9. [Cycle d'apprentissage](docs/architecture/LEARNING_AND_CAPABILITY_LIFECYCLE.md)
10. [Contrat de workflow](docs/contracts/WORKFLOW_CONTRACT.md) · [persistance et reprise](docs/architecture/PERSISTENCE_AND_RECOVERY.md)
11. [Impact des actions et approbations](docs/architecture/ACTION_IMPACT_AND_APPROVAL.md)
12. [Classification des données et routage](docs/architecture/DATA_CLASSIFICATION_AND_ROUTING.md)
13. [Frontières de sécurité et isolation](docs/architecture/SECURITY_BOUNDARIES.md) · [modèle de menaces](docs/THREAT_MODEL.md)
14. [Critères de conformité](docs/contracts/CONFORMANCE.md)
15. [Décisions d'architecture](docs/adr/)

## Arborescence réelle

Voir [TREE.md](TREE.md). Le dépôt reste documentation-first : les répertoires de code, tests et déploiement ne sont pas encore présents.
