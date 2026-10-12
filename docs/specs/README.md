# Spécifications d'implémentation

Ces documents sont la base normative à relire avant le début du code. Les documents d'architecture expliquent les choix et motivations; les spécifications définissent les comportements exigés.

## Ordre de lecture

1. [Spécification système](SYSTEM_SPEC.md) — acteurs, composants, invariants, parcours et états.
2. [Interfaces et protocole](INTERFACES_AND_PROTOCOL.md) — commande utilisateur, invocation de module, manifeste, erreurs, approbation et activation; schémas canoniques dans [`schemas/core-contracts.schema.json`](schemas/core-contracts.schema.json).
3. [État et persistance](STATE_AND_PERSISTENCE_SPEC.md) — entités, transactions, concurrence, export, suppression et reprise.
4. [Sécurité et exploitation](SECURITY_AND_OPERATIONS_SPEC.md) — identité, isolation, flux de données, secrets, journalisation et incident.
5. [Acceptation et livraison](ACCEPTANCE_AND_RELEASE_SPEC.md) — évaluations et critères bloquants de conformité.

## Règle d'usage

Un choix technique peut préciser comment satisfaire un contrat, mais ne peut pas en affaiblir les invariants. Toute divergence exige une décision d'architecture et une mise à jour des spécifications avant implémentation. Les choix liés aux préférences du propriétaire restent dans le [registre de décisions](../architecture/DECISION_REGISTER.md).
