# Critères de conformité architecturale

## Objet

Cette liste permet de vérifier une conception, une implémentation future ou un module contre les contrats du dépôt. Les critères opérationnels et scénarios de release sont précisés dans [Acceptation et livraison](../specs/ACCEPTANCE_AND_RELEASE_SPEC.md). Elle ne certifie pas un système et ne remplace pas les tests, l'analyse de sécurité ou une revue humaine.

## Niveaux de vérification

- **Architecture** : documents, diagrammes et décisions décrivent les propriétés requises.
- **Module** : un manifeste et ses évaluations démontrent son respect du contrat.
- **Système** : vérifications et preuves démontrent que le noyau applique les contrôles à l'exécution.

Une propriété déclarée mais sans mécanisme ou preuve est « non démontrée », pas conforme.

## Critères obligatoires

### Autorité du noyau et protocole

- [ ] Le noyau seul accorde et révoque les permissions; les autorisations sont bornées à l'invocation, et le module ne peut pas s'auto-autoriser ou déléguer ses droits.
- [ ] Chaque invocation est versionnée, identifiée et liée à une enveloppe à portée, classification et échéance définies.
- [ ] Les entrées, sorties et preuves de modules sont validées et considérées non fiables.
- [ ] Tout code de module s'exécute dans un worker séparé du noyau; le code non fiable n'est lancé que dans une sandbox OS vérifiée.
- [ ] Les incompatibilités, requêtes hors portée, réponses tardives et erreurs échouent de façon fermée.
- [ ] Les communications intermodules passent par des contrats explicites et n'exposent pas d'état privé.

### Sécurité et données

- [ ] Les capacités demandées sont nommées, justifiées et minimales; l'installation ne donne aucun privilège et la préparation est distincte de l'exécution d'effets externes.
- [ ] Les classes D0–D3 et les données inconnues sont traitées selon une politique explicite; les mélanges héritent de la classe la plus restrictive.
- [ ] Le contexte est minimisé et le routage respecte les profils de destination, la finalité, la rétention et les limites des fournisseurs.
- [ ] Les secrets ne sont pas exposés aux modèles, modules, manifestes, journaux ordinaires ou contenus publics; un courtier dédié est requis pour les utiliser.
- [ ] L'isolation, les limites de ressources, l'arrêt, la suspension et la révocation sont décrits et vérifiables.
- [ ] Les effets externes passent par le contrôle du noyau; l'approbation correspond aux paramètres et à la cible exacts.
- [ ] Les contenus importés ne peuvent pas modifier la politique ou les instructions de contrôle.

### Persistance et reprise

- [ ] Les transitions et événements sont durables, attribués et cohérents.
- [ ] La reprise relit l'état autoritaire et revalide les permissions et approbations.
- [ ] Les répétitions sont idempotentes ou précédées d'une réconciliation; les états incertains ne sont pas rejoués aveuglément.
- [ ] Les sauvegardes sont protégées et leur restauration est démontrée.
- [ ] Un export complet portable peut être validé et importé sans état partiel; aucune session, permission ou approbation importée ne devient active.
- [ ] Les objectifs de disponibilité, rétention et récupération sont explicités pour le déploiement.

### Apprentissage et activation

- [ ] Les connaissances, outils, procédures et tests sont distingués et traçables.
- [ ] La provenance, dépendances, versions, limites et modes d'échec sont documentés.
- [ ] Les évaluations déclarées sont reproductibles et leurs seuils sont justifiés.
- [ ] Une révision échouée ou non approuvée ne peut pas être activée.
- [ ] Le retour arrière, la suspension et le traitement des workflows actifs sont définis.

## Dossier de preuve attendu

Pour chaque critère, indiquer le statut (conforme, non conforme, non démontré, non applicable), la preuve ou référence, la version évaluée, la date et les limites connues. Une exemption doit avoir une justification, un propriétaire et une échéance de réexamen. Aucun critère ne peut être déclaré conforme uniquement sur la base d'une intention documentaire.

## Versionnement

Les critères évoluent avec les contrats. Toute modification incompatible doit identifier les versions concernées et prévoir une nouvelle évaluation. Les seuils d'évaluation par domaine, le format des preuves et l'autorité de validation restent à décider avant une certification ou un déploiement réel.
