# Personal Agent Architecture

Ce dépôt formalise la conception d'un système personnel privé, durable et
extensible, gouverné par un noyau central auquel se branchent des capacités et
plusieurs agents spécialisés partageant une histoire autoritaire. Le projet
commence sur le portable Linux actuel, mais sa vision
couvre les besoins et le matériel qui évolueront sur 1, 5 et 10 ans. Le portable
est le point de départ, pas la limite de l'architecture.

## Vision

- **Noyau central** : gouvernance, orchestration, permissions, politique de données, approbations, persistance et audit.
- **Capacités greffables** : connaissances, outils, procédures, agents et évaluations, isolés derrière des contrats versionnés.
- **Apprentissage** : assembler et maintenir ces capacités; chaque évolution est préparée et évaluée avant activation.
- **Autonomie contrôlée** : l'agent peut proposer, préparer et tester; une approbation humaine précède l'activation et les actions externes à impact.
- **Communication remplaçable** : les interfaces utilisateur sont des adaptateurs autour du noyau.
- **Conçu pour durer** : contrats versionnés, données exportables, migrations,
  reprise vérifiée et fournisseurs remplaçables permettent d'évoluer sans
  confondre le premier déploiement avec la cible à long terme.

Le projet s'inspire du principe de noyau de Linux (responsabilités centrales minimales et interfaces), sans chercher à reproduire son architecture interne.

## État actuel

Le dépôt est documentation-first : aucun code applicatif ni déploiement n'est
présent. Le produit est un système à noyau, pas un agent unique : le suivi de
projets est le premier domaine, et plusieurs agents peuvent contribuer à une
histoire autoritaire commune à travers les vues et permissions calculées par
le noyau. Le produit est privé et n'est pas prévu pour une publication open
source; la visibilité du dépôt de documents est distincte de la distribution
future du produit. La vision à long terme et les étapes se trouvent dans la
[roadmap](ROADMAP.md). Les contrats et spécifications portent les invariants;
les [décisions d'architecture](docs/architecture/DECISION_REGISTER.md)
enregistrent leur statut. Le pilote commence localement sur le portable avec
SQLite; NVIDIA NIM sert uniquement aux évaluations synthétiques, sans dépense
payante prévue. Le guide [docs/README.md](docs/README.md) explique où se trouve
chaque source de vérité.

## Parcours de lecture

Le code ne commence pas avant la fermeture de la porte documentaire définie
dans la roadmap : les décisions nécessaires au premier parcours sont prises ou
bornées, les spécifications sont cohérentes et le propriétaire accepte les
limites connues.

1. [Roadmap](ROADMAP.md)
2. [Guide documentaire](docs/README.md)
3. [Périmètre et scénario pilote](docs/architecture/PROJECT_SCOPE_AND_PILOT.md)
4. [Vue d'architecture](docs/architecture/OVERVIEW.md)
5. [Spécifications d'implémentation](docs/specs/README.md)
6. [Conformité des contrats](docs/contracts/CONFORMANCE.md)
7. [Profil de première implémentation](docs/architecture/FIRST_IMPLEMENTATION_PROFILE.md)
8. [Runtime agentique et harness](docs/architecture/AGENT_RUNTIME_AND_HARNESS.md)
9. [Feuille de route des ADR](docs/architecture/ADR_ROADMAP.md)
10. [Limites et questions ouvertes](docs/architecture/LIMITATIONS_AND_OPEN_QUESTIONS.md)
11. [Registre des décisions](docs/architecture/DECISION_REGISTER.md)

## Arborescence réelle

Voir [TREE.md](TREE.md). Le dépôt reste documentation-first : les répertoires de code, tests et déploiement ne sont pas encore présents.
