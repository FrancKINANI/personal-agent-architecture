# ADR 0003 — Classification des données et routage conditionnel

- **Statut :** Accepté provisoirement
- **Date :** 2026-10-12

## Contexte

Les données personnelles peuvent exiger des traitements et fournisseurs différents. VPS ou modèles ne doivent pas effacer cette distinction.

## Décision

Classer les données et le contexte avant routage. Le noyau choisit uniquement des destinations compatibles avec la classe, la politique de conservation et les contraintes du module; si aucune route conforme n'existe, il s'arrête et explique le blocage.

## Conséquences

Classes, règles de combinaison, fournisseurs admis, régions, rétention et traitement des données inconnues restent à définir. Les modules déclarent leur traitement mais ne décident pas seuls de leur admissibilité.
