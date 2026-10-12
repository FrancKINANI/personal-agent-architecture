# Taxonomie des modules et dépendances

## Quatre briques d'apprentissage

1. **Connaissances** : faits, concepts et références avec provenance, date, confiance et limites.
2. **Outils** : opérations bornées avec entrées/sorties, effets et erreurs connus.
3. **Procédures** : étapes et décisions avec préconditions, points d'arrêt et résultat attendu.
4. **Tests** : évaluations de connaissances, outils, procédures et régressions.

Un module peut composer ces briques, mais les distingue pour faciliter mise à jour, audit et retrait. Un corpus de connaissances seul ne confère aucune capacité d'action.

## Catégories fonctionnelles

- **Domaine** : gestion de projets, recherche ou finances personnelles.
- **Connecteur** : interface vers une source ou un service externe.
- **Procédural** : méthodes de travail transversales.
- **Évaluation** : jeux de tests et critères de qualité.
- **Adaptateur** : canal utilisateur ou fournisseur de modèle, périphérique au noyau.

## Graphe de dépendances

Les dépendances forment un graphe orienté, versionné et sans cycle au moment de l'activation. Chaque lien indique sa nature (`requires`, `optional`, `conflicts`), plage de versions, permissions (aucune par défaut) et comportement en absence. Le noyau résout et verrouille les versions effectives.

Un module ne peut pas ajouter une dépendance ou permission pendant un workflow. Toute modification du graphe implique une nouvelle évaluation et, si risque ou capacité change, une nouvelle approbation. Les états privés ne sont pas une API. Les cycles, versions absentes et incompatibilités bloquent l'activation; le retrait d'une dépendance bloque proprement ses dépendants.
