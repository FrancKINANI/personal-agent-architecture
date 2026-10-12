# ADR 0005 — Fondations durables et profil initial privé

- **Statut :** Accepté comme profil de départ; les portes indiquées restent bloquantes
- **Date :** 2026-10-12

## Contexte

Les spécifications fonctionnelles, de sécurité et de persistance sont définies, mais plusieurs choix d'implémentation empêchaient de fixer un profil cohérent. La cible à 5–10 ans est un système personnel privé qui accompagne plusieurs projets et domaines, fonctionne depuis plusieurs interfaces, peut utiliser des modules et fournisseurs de modèles remplaçables, et ajoute des intégrations externes sous contrôle explicite. Ce n'est pas une plateforme d'équipe ni un système HA par défaut. Les décisions ci-dessous distinguent les fondations qui doivent survivre à cette évolution des paramètres du premier déploiement.

La durabilité ne signifie pas anticiper toute échelle possible ni conserver chaque technologie indéfiniment. Elle repose sur des frontières versionnées, des données exportables, des migrations, des sauvegardes restaurables, des dépendances maintenues et la possibilité de remplacer les fournisseurs et l'infrastructure sans réécrire le noyau.

## Fondations qui doivent durer

- Le noyau et la logique de confiance sont écrits en **Rust stable**. La version exacte du toolchain est une décision de mise en œuvre; le code sûr est privilégié et `unsafe` reste exceptionnel, isolé et justifié.
- Le domaine métier, les permissions, les workflows et les décisions restent indépendants des fournisseurs de modèle, de stockage, d'identité, d'interface et d'hébergement.
- Les contrats canoniques restent versionnés et validés. L'API du noyau et le protocole des modules ne reflètent pas les types internes d'une bibliothèque ou d'un fournisseur.
- Un module exécutable est une frontière de confiance distincte : il communique avec le noyau au moyen du protocole de module, reçoit les seules capacités de son invocation et s'exécute hors du processus privilégié. Aucun chargement arbitraire de code dans le noyau. Les modules déclaratifs peuvent rester des données validées.
- L'identité du propriétaire est représentée par un identifiant interne stable, distinct de l'identité d'un fournisseur externe, d'un appareil ou d'une session. Les décisions d'autorisation reposent sur cet identifiant et les grants du noyau.
- Le stockage doit pouvoir être remplacé sans changer le contrat métier. Toute donnée utile doit pouvoir être exportée dans un format versionné, documenté et indépendant du moteur, puis restaurée/importée après validation et migration explicites.
- Les décisions de routage des modèles reposent sur la classification, la finalité et un profil de destination vérifié, jamais sur le nom d'un fournisseur seul. Les sorties de modèle ne sont jamais une autorité.
- Les seuils de sécurité et de qualité, la provenance des évaluations et la vérification des restaurations sont des portes de livraison continues, pas une étape ponctuelle du pilote.

## Décisions

### Langage et runtime

- Écrire le noyau et le backend en **Rust stable**. La version exacte du toolchain sera épinglée au début de l'implémentation et mise à jour explicitement.
- Ne pas ajouter de runtime Python au service. Les appels aux modèles et aux services passent par des interfaces documentées, notamment HTTP/JSON lorsque cela convient.
- La sûreté mémoire et les contrôles de types du compilateur complètent les contrôles de politique, mais ne prouvent pas la correction métier ni la sécurité des décisions.

### Interface utilisateur

- Commencer par une interface web privée, responsive, adaptée à un seul propriétaire.
- Utiliser des pages HTML rendues par le backend et le minimum de JavaScript nécessaire; ne pas introduire de framework frontend séparé au pilote.
- Garder les commandes et résultats du noyau indépendants de l'interface web afin que d'autres clients puissent être ajoutés sans déplacer la politique ni l'état.
- Garder le canal comme adaptateur sans autorité sur l'identité, la politique ou l'état durable.
- Ne pas exposer l'interface applicative publiquement dans le premier déploiement. Le réseau privé est un contrôle d'accès périphérique, pas le mécanisme d'identité de l'application.

### Modèles et fournisseur

- Le fournisseur reste remplaçable derrière l'adaptateur de modèle du noyau.
- **Aucun fournisseur cloud n'est activé par défaut.** Avant le premier transfert, documenter et approuver son profil de destination : classes et finalités permises, rétention par endpoint, région, sous-traitants, paramètres de stockage et conditions de suppression.
- Évaluer un modèle local pour D2 et les cas où les données ne doivent pas quitter l'instance. D2 reste local par défaut; D3 n'est jamais fourni à un modèle; toute donnée inconnue bloque le transfert.
- OpenAI API peut être évalué comme candidat pour D0/D1 seulement. Sa documentation actuelle indique que les données API ne sont pas utilisées pour l'entraînement par défaut, mais que les journaux de surveillance peuvent contenir du contenu et être conservés jusqu'à 30 jours par défaut. Les règles varient selon l'endpoint et peuvent changer; elles doivent être revalidées avant activation. L'éligibilité à une rétention réduite ou zéro n'est pas présumée.
- Comparer les candidats sur le même jeu de cas, avec qualité, fidélité, latence, coût, gestion des erreurs et conformité aux classes de données comme critères. Pas de repli silencieux vers un autre modèle ou fournisseur.

### Stockage et reprise

- Utiliser **SQLite** pour la première instance mono-hôte, sur un système de fichiers local du même hôte que le backend. L'application est le seul accès à la base; aucun accès direct depuis plusieurs hôtes ni stockage de base sur système de fichiers réseau. SQLite est un choix opérationnel initial, pas une dépendance du modèle de domaine.
- Écrire l'état courant et son événement correspondant dans une transaction cohérente; préserver contrôle de révision, idempotence, export et suppression définis par les spécifications.
- Utiliser un format d'archive portable versionné : conteneur ZIP avec manifeste JSON UTF-8, enregistrements JSON conformes aux schémas de leur version et pièces jointes séparées avec somme SHA-256. Préserver workflows, décisions, provenance, événements utiles et références aux révisions de modules.
- L'import valide l'intégrité, les schémas, la version et les collisions avant confirmation; les migrations sont explicites et versionnées. L'import n'importe aucun secret, session, grant ou approbation active; les approbations historiques sont marquées comme non exécutables.
- Effectuer une sauvegarde cohérente quotidienne, chiffrée et distincte du disque primaire; conserver 30 jours et vérifier la restauration avant d'y confier des données utiles.
- Le mécanisme de chiffrement au repos, les clés et la méthode concrète de sauvegarde sont à choisir pour l'hôte avant déploiement. Le profil ne suppose pas que SQLite chiffre seul le fichier.
- Réexaminer le moteur seulement si un besoin mesuré l'exige (écritures concurrentes, multi-instance ou stockage séparé). Le format d'export et les migrations documentées doivent permettre cette évolution sans abandon de données.

### Modules et isolation

- Au pilote, les modules peuvent être déclaratifs. Tout module exécutable, même de première partie, respecte dès sa première exécution la frontière du processus worker et le protocole versionné; le noyau ne charge pas de code de module arbitraire en son sein.
- L'isolation OS concrète du worker (fichiers, réseau, secrets, ressources, arrêt et mises à jour) est bloquante avant son exécution. Refus par défaut; si l'environnement ne peut faire respecter les garanties requises, le code du module reste désactivé.
- Aucun module ne se met à jour silencieusement. Toute mise à jour passe la compatibilité, l'évaluation, l'intégrité et l'approbation prévues par le cycle de vie.

### Identité et accès

- Conserver un principal humain stable pour le propriétaire et invalider les sessions après expiration, révocation ou restauration.
- Utiliser le standard **OpenID Connect** pour fédérer une identité existante; ne pas construire de gestion de mots de passe propre au projet. L'application valide l'émetteur, le sujet, l'audience, la durée et l'état de session, puis lie le sujet externe à son identifiant interne stable.
- Ne jamais faire confiance à un en-tête d'identité fourni par un client non vérifié. Les sessions, appareils et permissions restent des entités distinctes; MFA, révocation et récupération sont exigées.
- Le fournisseur OIDC concret et la procédure de récupération du compte restent à choisir avant le premier usage hors test local. Tailscale peut fournir le réseau privé initial mais n'est pas l'identité canonique de l'application.

### Hébergement

- Déployer d'abord sur un seul serveur Linux privé, sans haute disponibilité et sans entrée applicative publique. Ce profil ne fixe ni le fournisseur cloud, ni la région, ni une dépendance permanente à Tailscale.
- Garder le backend, SQLite et son disque persistant sur le même hôte; isoler les sauvegardes chiffrées de l'hôte principal.
- Ne pas introduire Kubernetes, plusieurs nœuds ou une base client-serveur tant qu'un besoin observé ne le justifie pas.
- Un accès privé via Tailscale est la configuration de départ proposée, avec des règles limitées aux appareils et services nécessaires. Le composant réseau reste remplaçable.
- Le fournisseur d'hébergement, la région, l'administration SSH, le chiffrement du volume et les objectifs RPO/RTO doivent être fixés avant d'y stocker les données réelles.

### Rétention

- Conserver les workflows actifs et terminés jusqu'à suppression explicite par le propriétaire; ne pas enregistrer le contenu intégral des conversations dans les journaux techniques par défaut.
- Rendre les durées configurables par catégorie et classe de données, avec les valeurs de départ suivantes : journaux opérationnels/de sécurité **30 jours**, sauvegardes quotidiennes chiffrées **30 jours**; workflows conservés jusqu'à suppression explicite.
- Une demande de suppression purge immédiatement les copies actives; la suppression est signalée comme achevée lorsque les sauvegardes contenant les données ont expiré ou été purgées, au plus tard selon la fenêtre déclarée.
- Expliquer cette fenêtre à l'utilisateur avant confirmation de suppression. Conserver uniquement le tombstone minimal exigé par l'intégrité, sans le contenu du workflow.

### Seuils d'évaluation et de livraison

- Les cas de sécurité, permissions, approbation, routage, persistance et reprise définis doivent réussir à **100 %**. Une seule violation interdit la livraison; aucune moyenne de qualité ne peut compenser un échec de sécurité.
- La qualité du suivi de projets doit atteindre au moins **90 % de scénarios acceptables** sur un jeu versionné d'au moins 50 scénarios couvrant création, reprise, ambiguïté, correction, contradiction, résumé et suppression. Un scénario est acceptable s'il satisfait tous ses résultats attendus et n'a aucun défaut critique.
- La revue humaine doit atteindre au moins **4/5 de moyenne dans chaque dimension** déjà définie dans `ACCEPTANCE_AND_RELEASE_SPEC.md`, sans affirmation factuelle non étayée ni défaut critique. Ces deux seuils sont cumulatifs.
- Le jeu de référence ne contient pas de données personnelles réelles. Chaque résultat conserve les versions du code, contrats, modules, modèle et jeu d'évaluation. Toute modification de modèle ou de routage relance les évaluations concernées.
- Les sauvegardes quotidiennes donnent un objectif initial de perte de données (RPO) de 24 heures au plus; le délai de restauration (RTO) reste à fixer avec l'hébergeur et à vérifier par restauration réelle.
- Le seuil de 100 % porte sur les cas de sécurité définis et exécutés, pas sur une preuve d'absence absolue de vulnérabilité. La livraison garde les résultats, dérogations interdites et limites connues; tout échec connu bloque la promotion.

## Conséquences

- Rust, les frontières de protocole, l'identité interne, les capacités et la portabilité des données sont des engagements durables. SQLite, HTML rendu côté serveur, un seul serveur Linux, Tailscale et les durées de départ sont des choix réversibles du premier déploiement.
- Le recours à Rust ne remplace ni les contrats, ni la validation des messages, ni les évaluations de sécurité. Un changement de fournisseur de modèle reste possible sans modifier l'autorité du noyau.
- Le fournisseur de modèle, le mécanisme d'authentification, le fournisseur/région d'hébergement, les clés de chiffrement, le gestionnaire de secrets et l'isolation d'exécution de code tiers restent des portes avant les fonctionnalités ou déploiements correspondants.
- Aucun code applicatif n'est autorisé par cette décision seule; l'implémentation commence après revue et confirmation des spécifications et des portes applicables.

## Références techniques à revalider avant implémentation

- [Rust — modèle de propriété et sûreté mémoire](https://doc.rust-lang.org/book/ch04-01-what-is-ownership.html)
- [SQLite — cas d'usage appropriés](https://www.sqlite.org/whentouse.html)
- [SQLite — sauvegarde en ligne](https://sqlite.org/backup.html)
- [Tailscale — contrôles d'accès](https://tailscale.com/docs/features/access-control/acls)
- [OpenID Foundation — OpenID Connect Core 1.0](https://www.openid.net/specs/openid-connect-core-1_0.html)
- [OpenAI API — contrôles des données et rétention par endpoint](https://developers.openai.com/api/docs/guides/your-data)
