# ADR 0002 — Préparer et tester, puis attendre l'approbation

- **Statut :** Accepté provisoirement
- **Date :** 2026-10-12

## Contexte

L'agent doit être utile et proactif tout en restant sous le contrôle de son propriétaire.

## Décision

L'agent peut cadrer, préparer et tester une évolution ou une action. L'activation d'un module, les actions à effet externe et toute action I4 (y compris une suppression locale irréversible) nécessitent une approbation explicite liée à une révision ou proposition exacte. Le silence n'est pas un accord. Les opérations sont classées par impact; les règles détaillées figurent dans [Impact des actions et règles d'approbation](../architecture/ACTION_IMPACT_AND_APPROVAL.md). La classification des données est évaluée indépendamment de l'impact.

## Conséquences

Le système conserve les propositions en attente, présente portée et conséquences, invalide l'accord si les paramètres changent et reprend de façon sûre après expiration ou panne. Aucune exception de faible risque ni approbation permanente n'est implicite. Les opérations de préparation locale peuvent être effectuées uniquement dans une portée déjà demandée ou autorisée; aucun effet externe ne découle de cette permission.
