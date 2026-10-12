# ADR 0003 — Classification des données et routage conditionnel

- **Statut :** Accepté provisoirement
- **Date :** 2026-10-12

## Contexte

Les données personnelles peuvent exiger des traitements et fournisseurs différents. VPS ou modèles ne doivent pas effacer cette distinction.

## Décision

Classer les données et le contexte avant routage, selon les classes D0 (public), D1 (personnel), D2 (sensible), D3 (secret) et inconnue. Les données composées héritent de la classe la plus restrictive; une reformulation ne réduit pas la classe. Le noyau choisit uniquement des destinations dont le profil autorise la classe et la finalité, selon la conservation et les contraintes du module. Les secrets ne sont jamais transmis aux modèles ou modules; un courtier dédié peut les utiliser sans en révéler la valeur. Si la classe ou la destination est inconnue ou aucune route conforme n'existe, le noyau refuse le transfert et explique le blocage. Voir [les règles de classification et routage](../architecture/DATA_CLASSIFICATION_AND_ROUTING.md).

## Conséquences

Les fournisseurs, profils de destination, régions, durées de rétention et critères de déclassification restent à définir avant l'implémentation. Les modules déclarent leur traitement, mais le noyau décide seul de leur admissibilité.
