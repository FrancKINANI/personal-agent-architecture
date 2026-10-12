# ADR 0001 — Noyau minimal et modules greffables

- **Statut :** Accepté provisoirement
- **Date :** 2026-10-12

## Contexte

Le système doit rester personnel et acquérir des domaines sans transformer le noyau en monolithe de connaissances. L'inspiration est le principe du noyau central et des interfaces extensibles.

## Décision

Garder dans le noyau la gouvernance, l'orchestration, les permissions, la classification/routage, les approbations, le cycle de vie des modules et l'audit. Composer connaissances, outils, procédures et tests dans des modules versionnés respectant un contrat.

## Conséquences

Les modules évoluent indépendamment. Contrats, compatibilité, dépendances, isolation et migration deviennent essentiels. L'inspiration Linux n'impose ni code noyau natif ni modèle de processus particulier.
