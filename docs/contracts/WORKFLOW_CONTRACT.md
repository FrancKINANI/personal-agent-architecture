# Contrat de workflow persistant

Le premier cas d'usage est le suivi de projets persistants. Un workflow durable contient objectif, état, décisions, tâches, références et journal d'événements. Il survit aux sessions et peut être repris par différents canaux.

## États conceptuels

`brouillon → prêt → en cours → en attente (utilisateur / dépendance) → terminé`

Tout état peut aussi finir `annulé`, `bloqué` ou `en erreur`. Les transitions sont explicites, horodatées et attribuées. Un workflow ne se termine pas sans critère d'achèvement vérifié.

## Contrat d'exécution

- Identifiant stable, propriétaire, portée et classification de données.
- Chaque étape précise préconditions, module/version, données nécessaires, résultat attendu, risque et effet externe éventuel.
- La reprise relit l'état autoritaire et revalide permissions et approbations; elle ne rejoue pas aveuglément une action.
- Les opérations répétables utilisent une clé d'idempotence si disponible; sinon, le noyau vérifie avant reprise.
- L'utilisateur peut inspecter, corriger, mettre en pause, annuler et reprendre.
- Les événements gardent acteur, heure, révision, décisions et résultats utiles à l'audit.

L'approbation est liée à une action proposée, ses paramètres, cible, données sortantes, conséquences et expiration. Tout changement matériel invalide l'accord. Une réponse ambiguë, expirée ou issue d'une identité non autorisée n'est pas un accord.

La haute disponibilité exige une stratégie de cohérence, sauvegarde, restauration, rétention et reprise après sinistre. En cas d'état incertain, arrêter et réconcilier avant de reprendre afin d'éviter les doublons.
