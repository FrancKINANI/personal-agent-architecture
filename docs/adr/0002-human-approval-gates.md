# ADR 0002 — Préparer et tester, puis attendre l'approbation

- **Statut :** Accepté provisoirement
- **Date :** 2026-10-12

## Contexte

L'agent doit être utile et proactif tout en restant sous le contrôle de son propriétaire.

## Décision

L'agent peut cadrer, préparer et tester une évolution ou une action. L'activation d'un module et les actions à effet externe nécessitent une approbation explicite liée à une révision ou proposition exacte. Le silence n'est pas un accord.

## Conséquences

Le système conserve les propositions en attente, présente portée et conséquences, invalide l'accord si les paramètres changent et reprend de façon sûre après expiration ou panne. Aucune exception de faible risque n'est implicite.
