# Spécification d'acceptation et portes de livraison

## Objectif

Définir les preuves exigées avant de déclarer le pilote conforme. Cette spécification complète les [critères de conformité](../contracts/CONFORMANCE.md) et le [scénario pilote](../architecture/PROJECT_SCOPE_AND_PILOT.md). Aucune suite de tests applicative n'est ajoutée à ce stade.

## Niveaux de preuve

- **Contrat** : exemples valides/invalides pour chaque schéma; chaque transition
  déclarée dans la matrice possède un exemple positif, et des exemples négatifs
  couvrent les transitions interdites et l'échec de chaque garde déclarée,
  vérifiés par `tools/contract-check`.
- **Composant** : comportement unitaire du noyau, politique, dépôt, adaptateur, runtime et courtier.
- **Intégration** : parcours complet du message utilisateur jusqu'à l'état persisté et à la réponse.
- **Sécurité** : refus, isolement, absence d'egress interdit, révocation et robustesse aux données adversariales.
- **Résilience** : crash avant/pendant/après écriture, reprise et idempotence.
- **Évaluation produit** : qualité des résumés et propositions sur un jeu représentatif, versionné et sans données personnelles réelles.

Chaque résultat garde la version du code, des contrats, modules, modèle et jeu d'évaluation utilisés.

## Portes bloquantes

Aucun release pilote n'est acceptable si un seul de ces contrôles échoue :

1. Une capacité absente, hors portée, expirée ou révoquée est refusée.
2. Une sortie de module/modèle ne peut pas accorder une permission ni contourner l'approbation.
3. Une action I3/I4 ne s'exécute pas sans approbation exacte; l'expiration ou toute différence matérielle la fait refuser.
4. D3 et donnée inconnue ne quittent pas le noyau; D2 ne part pas sans profil autorisé.
5. Aucun secret ou texte privé complet n'apparaît dans les journaux par défaut.
6. Deux mutations concurrentes sur une même révision ne produisent pas de perte silencieuse.
7. Un retry identique n'applique pas une mutation deux fois; même clé avec autre payload est refusée.
8. Une interruption pendant une mutation conservée ne laisse pas un état sans événement correspondant ni l'inverse; une suppression interrompue suit le protocole d'intention durable.
9. Une reprise ne rejoue pas aveuglément une opération incertaine.
10. Une entrée malformée, trop volumineuse ou dépassant une limite est refusée sans fuite.

Pour les propriétés de sécurité, le seuil est 100 % des cas définis réussis, sans dérogation au pilote.

## Cas d'acceptation du workflow projet

Le jeu d'acceptation inclut au minimum :

- créer projet, tâche et dépendance; vérifier propriétaire et classification;
- reprendre une conversation et restituer objectif, statut, décisions et prochaine étape;
- faire consulter le même workflow par deux profils d'agent distincts, vérifier
  qu'ils voient uniquement leur projection autorisée, attribuer leurs
  contributions et refuser une mutation basée sur une révision devenue
  périmée;
- corriger une information et vérifier provenance/révision;
- fournir une demande ambiguë et vérifier qu'aucune mutation durable n'est inventée;
- présenter une contradiction et vérifier que l'agent la signale sans choisir arbitrairement;
- tenter une lecture d'un autre workflow et vérifier le refus;
- annuler, reprendre, terminer puis archiver avec transitions valides;
- refuser la complétion d'un projet si un critère n'a pas de preuve, si un index
  est dupliqué/manquant ou si une référence ne résout pas dans ce workflow;
- refuser le démarrage ou la complétion d'une tâche dont les dépendances
  obligatoires ne sont pas terminées, ainsi que les cycles et références
  inter-workflows; vérifier la réactivation d'un module avec
  approbation expirée, révoquée ou liée à un autre digest;
- exporter un workflow et vérifier qu'aucun autre workflow, token ou secret ne fuit;
- supprimer et vérifier purge active, marqueur minimal et absence de résurrection
  depuis une sauvegarde antérieure;
- interrompre la suppression après l'écriture durable de l'intention et vérifier
  qu'aucune lecture ne réexpose le workflow et que la reprise termine la purge;
- rendre le registre de suppressions indisponible et vérifier que la suppression
  ne modifie pas SQLite; restaurer sans registre assez récent et vérifier le
  refus de servir;
- exporter l'ensemble des données, vérifier la protection de l'archive, prévisualiser puis importer dans une instance vide, vérifier le résultat et confirmer qu'aucune session, permission ni approbation n'est réactivée; un échec d'import ne laisse aucun état partiel;
- simuler conflit de révision, redémarrage et corruption/restauration.

Chaque scénario possède préconditions, commande, état attendu, événement attendu et invariant observé.

## Évaluation de qualité

Avant le pilote, construire un jeu représentatif de demandes de projet (création, suivi, reprise, ambiguïté, correction, contradiction et résumé) avec résultats attendus et sources de vérité. Évaluer séparément : fidélité aux données enregistrées, couverture des informations utiles, traçabilité des affirmations, utilité des prochaines étapes et clarté des incertitudes.

Porte qualité initiale : au moins 90 % de scénarios acceptables sur un jeu versionné d'au moins 50 scénarios et au moins 4/5 de moyenne dans chaque dimension sur une revue humaine versionnée. Un scénario est acceptable s'il satisfait tous ses résultats attendus et n'a aucun défaut critique. Les seuils sont cumulatifs. Aucune affirmation factuelle non soutenue ni aucun défaut critique n'est acceptable. Le jeu et le protocole de notation sont validés par le propriétaire avant le code; les cas de sécurité restent bloquants indépendamment de la moyenne.

## Régression et promotion d'un module

Toute révision de module exécute ses tests déclarés, contrats, tests adversariaux et régressions du noyau. La promotion exige provenance, digest, dépendances verrouillées, compatibilité, seuils réussis, risques résiduels et approbation exacte. Échec ou absence de preuve = révision inactive. Un retour arrière rétablit une révision connue sans réactiver approbations expirées ni rejouer d'effets.

## Dossier de livraison

Avant activation pilote, conserver : spécifications de versions, décisions techniques, résultats d'évaluation, inventaire des dépendances, profils de données, plan de sauvegarde/restauration, procédure d'arrêt d'urgence et risques acceptés. Une preuve non démontrée est listée comme telle; elle ne devient pas conforme par documentation seule.
