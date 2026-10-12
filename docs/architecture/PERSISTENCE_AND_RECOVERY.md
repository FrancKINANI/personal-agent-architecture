# Persistance et reprise

## Objectif

Les workflows doivent survivre aux sessions et aux redémarrages sans rejouer aveuglément les actions. Le stockage est un détail d'implémentation futur; ce contrat fixe les propriétés attendues, en cohérence avec le [contrat de workflow](../contracts/WORKFLOW_CONTRACT.md).

## État durable

Pour chaque workflow, préserver de manière cohérente :

- identifiant, propriétaire, objectif, portée et classification;
- état courant et révision;
- tâches, dépendances, préconditions, décisions et références nécessaires;
- versions des modules et capacités impliqués;
- approbations, leur portée, paramètres liés et expiration;
- événements d'exécution, résultats, erreurs et marqueurs de reprise;
- références d'idempotence et état de réconciliation des effets externes.

Ne conserver que les données nécessaires, selon la politique définie dans [ADR 0005](../adr/0005-initial-implementation-profile.md) : workflows jusqu'à suppression du propriétaire, journaux 30 jours, sauvegardes quotidiennes chiffrées 30 jours. Les secrets ne sont pas copiés dans l'état ordinaire ou le journal.

## Événements et transitions

Chaque transition est attribuée, horodatée et liée à une révision précédente. La mise à jour de l'état et l'enregistrement de l'événement correspondant doivent être atomiques ou récupérables sans ambiguïté. Les transitions invalides, concurrentes ou basées sur une révision périmée sont refusées.

Le format métier est indépendant du moteur de stockage. L'export complet utilise le format portable défini par [ADR 0005](../adr/0005-initial-implementation-profile.md) : archive ZIP versionnée avec manifeste JSON UTF-8, données structurées et pièces jointes vérifiées. Les migrations entre versions sont documentées et explicites. L'import valide l'archive avant écriture, présente les collisions, exige confirmation et ne rend jamais exécutables des sessions, permissions ou approbations importées.

Les approbations sont des enregistrements durables, mais ne valent que pour la proposition exacte. Une reprise revérifie expiration, identité, politique, module et paramètres; elle ne traite jamais la simple présence d'une ancienne approbation comme un droit général.

## Reprise après interruption

Au démarrage ou après perte de connexion, le noyau relit l'état autoritaire et marque les opérations interrompues comme à réconcilier. Pour chacune :

1. déterminer si elle n'a pas commencé, est terminée ou demeure incertaine;
2. vérifier l'état du système externe lorsque cela est possible;
3. réutiliser la clé d'idempotence si l'opération le permet;
4. reprendre uniquement si autorisation, classification et approbation restent valides;
5. sinon, demander une décision à l'utilisateur ou laisser le workflow en attente.

Une opération non idempotente au résultat incertain n'est pas répétée automatiquement. La disponibilité d'une API de vérification externe ne peut pas être supposée.

## Sauvegarde et restauration

Les sauvegardes couvrent l'état, les événements et les métadonnées nécessaires à la cohérence. Elles doivent être protégées, versionnées, contrôlées contre la corruption et restaurables. La restauration conserve les identifiants d'événements ou rend explicite le point de reprise; elle ne réactive pas les approbations expirées et ne répète pas les effets externes.

La restauration est suivie d'une réconciliation des workflows et des systèmes externes avant toute reprise. Les stratégies de réplication, de cohérence, de chiffrement et de séparation géographique restent à décider.

## Disponibilité et objectifs

La haute disponibilité est un objectif à plus long terme, pas une exigence du premier déploiement mono-instance. L'ADR 0005 fixe pour ce profil des sauvegardes quotidiennes et un RPO initial maximal de 24 heures; le RTO, la capacité hors ligne et tout besoin futur de réplication restent à décider avec l'hébergeur. Tant que l'état durable ou le statut d'une action est incertain, le système privilégie l'arrêt sûr à une reprise risquant un doublon.
