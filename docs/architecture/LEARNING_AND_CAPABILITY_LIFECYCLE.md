# Cycle d'apprentissage et de capacité

« Apprendre » signifie enrichir une capacité par assemblage ou mise à jour de connaissances, outils, procédures et tests. Cela ne signifie pas que le système modifie son noyau, ses permissions ou ses objectifs sans contrôle.

## Étapes

1. **Déclenchement** : demande de l'utilisateur ou suggestion liée à ses intérêts. Une suggestion ne lance pas d'action externe.
2. **Cadrage** : objectif, domaine, sources, données et risque.
3. **Préparation** : révision isolée, provenance, dépendances et capacités minimales demandées.
4. **Évaluation** : tests, cas adversariaux et régressions en environnement contrôlé; lacunes et incertitudes explicites.
5. **Rapport** : différences, preuves, limites, permissions et effets possibles.
6. **Approbation** : accord humain lié à cette révision et portée. Silence ou refus = inactif.
7. **Activation** : revalidation d'intégrité, compatibilité, politique et approbation par le noyau.
8. **Surveillance** : suivre erreurs et résultats; suspendre si un invariant est violé.
9. **Retour arrière** : restaurer une version connue en préservant l'audit et l'état des workflows.

L'agent peut repérer un besoin et proposer un module, en expliquant pourquoi, les données/sources utilisées et les permissions. Il peut préparer et évaluer; il ne publie, n'achète, n'envoie et n'active rien sans approbation.

## Promotion minimale

Provenance suffisante; dépendances verrouillées; évaluations réussies selon seuils déclarés; permissions conformes; risques résiduels communiqués; approbation liée à la révision exacte. Les seuils par domaine restent à décider avant l'implémentation.
