# ADR 0004 — Workflows de projets persistants

- **Statut :** Accepté provisoirement
- **Date :** 2026-10-12

## Contexte

La première valeur attendue est d'accompagner des projets au fil du temps, au-delà d'un échange isolé.

## Décision

Modéliser l'état durable, les étapes, décisions, attentes, références et historique d'un projet. Le canal de communication est un adaptateur et ne détient pas l'autorité sur l'état.

## Conséquences

Le système devra gérer reprise, annulation, idempotence, transitions, sauvegardes et conflits entre sessions. Les objectifs de disponibilité et de récupération seront arbitrés avant déploiement.
