# ADR 0001 — Noyau minimal et modules greffables

- **Statut :** Accepté provisoirement
- **Date :** 2026-10-12

## Contexte

Le système doit rester personnel et acquérir des domaines sans transformer le noyau en monolithe de connaissances. Il n'est pas un agent unique : il peut héberger plusieurs agents spécialisés et capacités sous la gouvernance commune du noyau. L'inspiration est le principe du noyau central et des interfaces extensibles.

## Décision

Garder dans le noyau la source de vérité, l'identité, la gouvernance, les
permissions, la classification/routage, l'état partagé, les approbations, le
cycle de vie des capacités et l'audit. Plusieurs profils d'agent peuvent
consulter une projection limitée du même historique autoritaire; chaque
contribution reste attribuée et chaque mutation passe par le noyau. Composer
connaissances, outils, procédures, agents et évaluations dans des paquets
versionnés respectant des contrats. Le runtime d'agent et le modèle proposent
des opérations mais n'acquièrent pas d'autorité par leur présence dans un
paquet.

## Conséquences

Les capacités et agents évoluent indépendamment. Contrats, compatibilité,
provenance, permissions, isolation, évaluation, attribution de l'historique et
migration deviennent essentiels. Le noyau est une autorité logique centrale,
pas nécessairement un unique bloc de code ou un service distribué dès le
départ. L'inspiration Linux n'impose ni code noyau natif ni modèle de processus
particulier.
