# ADR 0004 — Workflows de projets persistants

- **Statut :** Accepté provisoirement
- **Date :** 2026-10-12

## Contexte

La première valeur attendue est d'accompagner des projets au fil du temps, au-delà d'un échange isolé. Ce choix fixe le premier domaine fonctionnel durable, pas la portée entière du système personnel à noyau. Plusieurs agents spécialisés doivent pouvoir contribuer au même historique autoritaire, sous l'orchestration et les permissions du noyau.

## Décision

Modéliser l'état durable, les étapes, décisions, attentes, références et historique d'un projet. Le canal et les agents sont des adaptateurs/participants et ne détiennent pas l'autorité sur l'état. Le noyau attribue chaque contribution et fournit aux agents des projections autorisées de l'historique partagé.

## Conséquences

Le système devra gérer reprise, annulation, idempotence, transitions, sauvegardes et conflits entre sessions et entre agents. Les objectifs de disponibilité et de récupération seront arbitrés avant déploiement. Les agents peuvent partager l'historique sans partager une identité ou des permissions implicites.
