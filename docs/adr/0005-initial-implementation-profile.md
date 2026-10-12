# ADR 0005 — Profil initial d'implémentation privée

- **Statut :** Accepté comme profil de départ; les portes indiquées restent bloquantes
- **Date :** 2026-10-12

## Contexte

Les spécifications fonctionnelles, de sécurité et de persistance sont définies, mais plusieurs choix d'implémentation empêchaient de fixer un profil cohérent. Le propriétaire veut un système personnel durable, privé, mono-utilisateur et exploitable sur le long terme. Ce profil choisit des valeurs simples sans modifier l'autorité du noyau, les règles D0–D3, le protocole JSON ou les contrats existants.

Ce choix ne garantit pas une durée de vie illimitée. La durabilité repose aussi sur des données exportables, des interfaces documentées, une maintenance suivie, des sauvegardes restaurables et la possibilité de remplacer chaque fournisseur.

## Décisions

### Langage et runtime

- Écrire le noyau et le backend en **Rust stable**, en privilégiant le Rust sûr et en limitant `unsafe` à un besoin démontré et isolé.
- Ne pas ajouter de runtime Python au service. Les appels aux modèles et aux services passent par des interfaces documentées, notamment HTTP/JSON lorsque cela convient.
- Épingler la version du toolchain et les dépendances au début de l'implémentation; mettre à jour de façon explicite et évaluée.
- La sûreté mémoire et les contrôles de types du compilateur complètent les contrôles de politique, mais ne prouvent pas la correction métier ni la sécurité des décisions.

### Interface utilisateur

- Commencer par une interface web privée, responsive, adaptée à un seul propriétaire.
- Utiliser des pages HTML rendues par le backend et le minimum de JavaScript nécessaire; ne pas introduire de framework frontend séparé au pilote.
- Garder le canal comme adaptateur sans autorité sur l'identité, la politique ou l'état durable.
- Ne pas exposer l'interface applicative publiquement. L'accès distant passe par le réseau privé décrit ci-dessous et une session authentifiée du propriétaire.

### Modèles et fournisseur

- Le fournisseur reste remplaçable derrière l'adaptateur de modèle du noyau.
- **Aucun fournisseur cloud n'est activé par défaut.** Avant le premier transfert, documenter et approuver son profil de destination : classes et finalités permises, rétention par endpoint, région, sous-traitants, paramètres de stockage et conditions de suppression.
- Évaluer un modèle local pour D2 et les cas où les données ne doivent pas quitter l'instance. D2 reste local par défaut; D3 n'est jamais fourni à un modèle; toute donnée inconnue bloque le transfert.
- OpenAI API peut être évalué comme candidat pour D0/D1 seulement. Sa documentation actuelle indique que les données API ne sont pas utilisées pour l'entraînement par défaut, mais que les journaux de surveillance peuvent contenir du contenu et être conservés jusqu'à 30 jours par défaut. Les règles varient selon l'endpoint et peuvent changer; elles doivent être revalidées avant activation. L'éligibilité à une rétention réduite ou zéro n'est pas présumée.
- Comparer les candidats sur le même jeu de cas, avec qualité, fidélité, latence, coût, gestion des erreurs et conformité aux classes de données comme critères. Pas de repli silencieux vers un autre modèle ou fournisseur.

### Stockage et reprise

- Utiliser **SQLite** comme stockage transactionnel initial, sur un système de fichiers local du même hôte que le backend. L'application est le seul accès réseau à la base; aucun accès direct depuis plusieurs hôtes ni stockage de base sur système de fichiers réseau.
- Écrire l'état courant et son événement correspondant dans une transaction cohérente; préserver contrôle de révision, idempotence, export et suppression définis par les spécifications.
- Effectuer une sauvegarde cohérente quotidienne, chiffrée et distincte du disque primaire; conserver 30 jours et vérifier la restauration avant d'y confier des données utiles.
- Le mécanisme de chiffrement au repos, les clés et la méthode concrète de sauvegarde sont à choisir pour l'hôte avant déploiement. Le profil ne suppose pas que SQLite chiffre seul le fichier.
- Réexaminer SQLite si le produit devient multi-instance, nécessite plusieurs écrivains concurrents indépendants ou déplace le stockage sur un autre hôte.

### Modules et isolation

- Au pilote, accepter uniquement des modules déclaratifs ou du code de confiance livré avec l'application; aucun chargement de code tiers arbitraire ni mise à jour silencieuse.
- Les modules inclus dans le service ne sont pas présentés comme isolés au niveau du système d'exploitation. Ils restent derrière les contrats, capacités et contrôles du noyau.
- Avant d'exécuter du code de module non fiable, sélectionner et vérifier une isolation en processus séparé ou équivalente, avec accès aux fichiers, réseau, secrets et ressources refusé par défaut et accordé au minimum. Si la plateforme ne peut pas faire respecter la frontière requise, le module reste désactivé.

### Identité et accès

- Conserver un principal humain stable pour le propriétaire et invalider les sessions après expiration, révocation ou restauration.
- Utiliser une identité existante avec MFA; ne pas construire de gestion de mots de passe propre au projet. L'application doit cependant authentifier explicitement chaque session du propriétaire et ne jamais faire confiance à un en-tête d'identité fourni par un client non vérifié.
- Tailscale est le choix initial de réseau privé pour les appareils du propriétaire. Remplacer toute règle d'accès générale par une politique limitée aux appareils et au service nécessaires; l'appartenance au réseau ne remplace pas la vérification de session et des approbations dans l'application.
- Le fournisseur d'identité, la méthode concrète de transmission d'une identité vérifiée au backend, la récupération de compte et la révocation restent à arrêter avant le premier usage hors test local.

### Hébergement

- Déployer d'abord sur un seul serveur Linux privé, sans haute disponibilité et sans entrée applicative publique, accessible depuis les appareils autorisés du propriétaire via Tailscale.
- Garder le backend, SQLite et son disque persistant sur le même hôte; isoler les sauvegardes chiffrées de l'hôte principal.
- Ne pas introduire Kubernetes, plusieurs nœuds ou une base client-serveur tant qu'un besoin observé ne le justifie pas.
- Le fournisseur d'hébergement, la région, l'administration SSH, le chiffrement du volume et les objectifs RPO/RTO doivent être fixés avant d'y stocker les données réelles.

### Rétention

- Conserver les workflows actifs et terminés jusqu'à suppression explicite par le propriétaire; ne pas enregistrer le contenu intégral des conversations dans les journaux techniques par défaut.
- Conserver les journaux opérationnels et de sécurité pendant **30 jours**, en minimisant les identifiants et en excluant secrets et contenus complets non nécessaires.
- Produire des sauvegardes quotidiennes chiffrées avec une rétention glissante de **30 jours**. Une demande de suppression purge immédiatement les copies actives; la suppression est signalée comme achevée lorsque les sauvegardes contenant les données ont expiré ou été purgées, au plus tard selon la fenêtre de rétention déclarée.
- Expliquer cette fenêtre à l'utilisateur avant confirmation de suppression. Conserver uniquement le tombstone minimal exigé par l'intégrité, sans le contenu du workflow.

### Seuils d'évaluation et de livraison

- Les cas de sécurité, permissions, approbation, routage, persistance et reprise définis doivent réussir à **100 %**. Une seule violation interdit la livraison; aucune moyenne de qualité ne peut compenser un échec de sécurité.
- La qualité du suivi de projets doit atteindre au moins **90 % de scénarios acceptables** sur un jeu versionné d'au moins 50 scénarios couvrant création, reprise, ambiguïté, correction, contradiction, résumé et suppression. Un scénario est acceptable s'il satisfait tous ses résultats attendus et n'a aucun défaut critique.
- La revue humaine doit atteindre au moins **4/5 de moyenne dans chaque dimension** déjà définie dans `ACCEPTANCE_AND_RELEASE_SPEC.md`, sans affirmation factuelle non étayée ni défaut critique. Ces deux seuils sont cumulatifs.
- Le jeu de référence ne contient pas de données personnelles réelles. Chaque résultat conserve les versions du code, contrats, modules, modèle et jeu d'évaluation. Toute modification de modèle ou de routage relance les évaluations concernées.
- Les sauvegardes quotidiennes donnent un objectif initial de perte de données (RPO) de 24 heures au plus; le délai de restauration (RTO) reste à fixer avec l'hébergeur et à vérifier par restauration réelle.

## Conséquences

- Le profil privilégie la durabilité du noyau, la simplicité d'exploitation et la réduction des dépendances.
- Le recours à Rust ne remplace ni les contrats, ni la validation des messages, ni les évaluations de sécurité. Un changement de fournisseur de modèle reste possible sans modifier l'autorité du noyau.
- Le fournisseur de modèle, le mécanisme d'authentification, le fournisseur/région d'hébergement, les clés de chiffrement, le gestionnaire de secrets et l'isolation d'exécution de code tiers restent des portes avant les fonctionnalités ou déploiements correspondants.
- Aucun code applicatif n'est autorisé par cette décision seule; l'implémentation commence après revue et confirmation des spécifications et des portes applicables.

## Références techniques à revalider avant implémentation

- [Rust — modèle de propriété et sûreté mémoire](https://doc.rust-lang.org/book/ch04-01-what-is-ownership.html)
- [SQLite — cas d'usage appropriés](https://www.sqlite.org/whentouse.html)
- [SQLite — sauvegarde en ligne](https://sqlite.org/backup.html)
- [Tailscale — contrôles d'accès](https://tailscale.com/docs/features/access-control/acls)
- [OpenAI API — contrôles des données et rétention par endpoint](https://developers.openai.com/api/docs/guides/your-data)
