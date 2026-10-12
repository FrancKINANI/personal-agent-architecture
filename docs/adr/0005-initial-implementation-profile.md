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

- Commencer par une interface web privée, responsive, adaptée à un seul propriétaire et liée à `localhost` pendant le pilote local.
- Utiliser des pages HTML rendues par le backend et le minimum de JavaScript nécessaire; ne pas introduire de framework frontend séparé au pilote.
- Garder les commandes et résultats du noyau indépendants de l'interface web afin que d'autres clients puissent être ajoutés sans déplacer la politique ni l'état.
- Garder le canal comme adaptateur sans autorité sur l'identité, la politique ou l'état durable.
- Ne pas exposer l'interface applicative au réseau local ou à Internet pendant le pilote local. Une interface distante exigera une décision d'accès réseau et d'identité distincte.

### Modèles et fournisseur

- Le fournisseur reste remplaçable derrière l'adaptateur de modèle du noyau.
- **Aucun fournisseur cloud n'est activé pour des données de projet réelles.** L'API NVIDIA NIM hébergée est le candidat de test autorisé pour les données synthétiques seulement, via la clé déjà détenue par le propriétaire. Son accès développeur est limité aux essais/évaluations, pas à la production; aucun coût ou achat de crédits n'est autorisé sans accord explicite.
- Les conditions d'essai NVIDIA interdisent les entrées confidentielles ou sensibles et permettent le traitement des contenus pendant la session ainsi que leur journalisation pour l'amélioration/la sécurité. Les scénarios envoyés à ce service sont synthétiques uniquement; les conditions et limites actuelles sont revérifiées avant les évaluations.
- Le traitement local ou un candidat local pour D2 pourra être évalué après le pilote si le matériel le permet; la machine actuelle n'a pas de GPU NVIDIA. D2 reste local par défaut; D3 n'est jamais fourni à un modèle; toute donnée inconnue bloque le transfert.
- Comparer les candidats sur le même jeu de cas, avec qualité, fidélité, latence, coût, gestion des erreurs et conformité aux classes de données comme critères. Pas de repli silencieux vers un autre modèle ou fournisseur.

### Stockage et reprise

- Utiliser **SQLite** pour la première instance mono-hôte, sur un système de fichiers local du même hôte que le backend. L'application est le seul accès à la base; aucun accès direct depuis plusieurs hôtes ni stockage de base sur système de fichiers réseau. SQLite est un choix opérationnel initial, pas une dépendance du modèle de domaine.
- Écrire l'état courant et son événement correspondant dans une transaction cohérente; préserver contrôle de révision, idempotence, export et suppression définis par les spécifications.
- Utiliser un format d'archive portable versionné : conteneur ZIP avec manifeste JSON UTF-8, enregistrements JSON conformes aux schémas de leur version et pièces jointes séparées avec somme SHA-256. Préserver workflows, décisions, provenance, événements utiles et références aux révisions de modules.
- L'import valide l'intégrité, les schémas, la version et les collisions avant confirmation; les migrations sont explicites et versionnées. L'import n'importe aucun secret, session, grant ou approbation active; les approbations historiques sont marquées comme non exécutables.
- Effectuer une sauvegarde cohérente quotidienne, chiffrée et distincte du disque primaire; conserver 30 jours et vérifier la restauration avant d'y confier des données utiles. Le profil initial vise un support amovible déjà disponible, sans service cloud payant.
- Le chiffrement du disque, les clés et le support de sauvegarde doivent être vérifiés sur le portable; aucune protection n'est supposée par défaut et SQLite ne chiffre pas seul son fichier.
- Réexaminer le moteur seulement si un besoin mesuré l'exige (écritures concurrentes, multi-instance ou stockage séparé). Le format d'export et les migrations documentées doivent permettre cette évolution sans abandon de données.

### Modules et isolation

- Au pilote, les modules peuvent être déclaratifs. Tout module exécutable, même de première partie, respecte dès sa première exécution la frontière du processus worker et le protocole versionné; le noyau ne charge pas de code de module arbitraire en son sein.
- L'isolation OS concrète du worker (fichiers, réseau, secrets, ressources, arrêt et mises à jour) est bloquante avant son exécution. Refus par défaut; si l'environnement ne peut faire respecter les garanties requises, le code du module reste désactivé.
- Aucun module ne se met à jour silencieusement. Toute mise à jour passe la compatibilité, l'évaluation, l'intégrité et l'approbation prévues par le cycle de vie.

### Identité et accès

- Conserver un principal humain stable pour le propriétaire et invalider les sessions après expiration, révocation ou restauration.
- Utiliser le standard **OpenID Connect** pour fédérer une identité existante; ne pas construire de gestion de mots de passe propre au projet. L'application valide l'émetteur, le sujet, l'audience, la durée et l'état de session, puis lie le sujet externe à son identifiant interne stable.
- Ne jamais faire confiance à un en-tête d'identité fourni par un client non vérifié. Les sessions, appareils et permissions restent des entités distinctes; MFA, révocation et récupération sont exigées.
- Le fournisseur OIDC concret et la procédure de récupération du compte restent à choisir avant le premier usage hors test local. L'interface locale de développement reste liée à `localhost`; aucun service réseau supplémentaire n'est requis maintenant.

### Hébergement

- Développer et exécuter le premier pilote sur le portable Linux actuel, sans haute disponibilité, accès distant ou entrée applicative publique. Une machine serveur n'est pas requise maintenant.
- Garder le backend, SQLite et son disque persistant sur le même hôte; garder les sauvegardes chiffrées sur un support séparé déjà disponible, si le propriétaire en possède un.
- Ne pas introduire Kubernetes, plusieurs nœuds ou une base client-serveur tant qu'un besoin observé ne le justifie pas.
- L'interface reste liée à `localhost`; Tailscale ou tout autre réseau distant ne sera envisagé qu'après décision explicite de mise à l'échelle.
- L'état de chiffrement du disque, le support de sauvegarde et les objectifs RPO/RTO doivent être vérifiés avant d'y stocker des données réelles.

Le profil opérationnel recommandé est précisé dans [`DEPLOYMENT_AND_MODEL_DECISIONS.md`](../architecture/DEPLOYMENT_AND_MODEL_DECISIONS.md) : pilote sur le portable Linux du propriétaire, interface liée à `localhost`, aucun serveur ni accès réseau distant et NIM hébergé réservé aux tests synthétiques. Le chiffrement du disque et la sauvegarde sur support séparé restent à vérifier; les choix de mise à l'échelle sont reportés.

### Rétention

- Conserver les workflows actifs et terminés jusqu'à suppression explicite par le propriétaire; ne pas enregistrer le contenu intégral des conversations dans les journaux techniques par défaut.
- Rendre les durées configurables par catégorie et classe de données, avec les valeurs de départ suivantes : journaux opérationnels/de sécurité **30 jours**, sauvegardes quotidiennes chiffrées **30 jours**; workflows conservés jusqu'à suppression explicite.
- Une demande de suppression purge dans une transaction les copies actives, tâches, décisions, index et événements du workflow. Aucun événement métier de suppression n'est conservé; un tombstone sans clé étrangère conserve seulement l'identifiant opaque du workflow, la commande de suppression, l'horodatage et la révision finale. La répétition idempotente est résolue par l'entrée minimale correspondante du journal de commandes. Le registre minimal des tombstones accompagne chaque génération de sauvegarde; la restauration applique le registre le plus récent avant service et échoue fermée si ce registre n'est pas disponible.
- Avant le commit de suppression local, une intention minimale est synchronisée vers un registre de suppressions indépendant sur la cible protégée; sans confirmation de stockage durable, la suppression n'est pas lancée. Le tombstone et le reçu restent pendant la fenêtre complète des sauvegardes, 30 jours dans le profil initial.
- La suppression est signalée comme achevée lorsque les copies actives sont purgées et que les sauvegardes contenant les données ont expiré ou été purgées, au plus tard selon la fenêtre déclarée. Expliquer cette fenêtre à l'utilisateur avant confirmation.
- La suppression logique ne promet pas l'effacement physique garanti de pages SQLite ou de mémoire flash. Avant toute donnée D2, le profil d'hébergement doit confirmer le chiffrement au repos et la fenêtre de sauvegarde; ce contrôle de risque ne doit pas être présenté comme une preuve de destruction physique.

### Seuils d'évaluation et de livraison

- Les cas de sécurité, permissions, approbation, routage, persistance et reprise définis doivent réussir à **100 %**. Une seule violation interdit la livraison; aucune moyenne de qualité ne peut compenser un échec de sécurité.
- La qualité du suivi de projets doit atteindre au moins **90 % de scénarios acceptables** sur un jeu versionné d'au moins 50 scénarios couvrant création, reprise, ambiguïté, correction, contradiction, résumé et suppression. Un scénario est acceptable s'il satisfait tous ses résultats attendus et n'a aucun défaut critique.
- La revue humaine doit atteindre au moins **4/5 de moyenne dans chaque dimension** déjà définie dans `ACCEPTANCE_AND_RELEASE_SPEC.md`, sans affirmation factuelle non étayée ni défaut critique. Ces deux seuils sont cumulatifs.
- Le jeu de référence ne contient pas de données personnelles réelles. Chaque résultat conserve les versions du code, contrats, modules, modèle et jeu d'évaluation. Toute modification de modèle ou de routage relance les évaluations concernées.
- Le protocole d'évaluation du candidat est défini dans [`MODEL_EVALUATION_PROTOCOL.md`](../specs/MODEL_EVALUATION_PROTOCOL.md) : au moins 50 scénarios synthétiques, répétition trois fois des cas non déterministes, portes de sécurité bloquantes et métriques de ressources/latence. Aucun modèle n'a encore satisfait cette porte.
- Les sauvegardes quotidiennes donnent les objectifs initiaux RPO ≤ 24 heures et RTO ≤ 24 heures; ils restent à vérifier par restauration réelle sur le support retenu.
- Le seuil de 100 % porte sur les cas de sécurité définis et exécutés, pas sur une preuve d'absence absolue de vulnérabilité. La livraison garde les résultats, dérogations interdites et limites connues; tout échec connu bloque la promotion.

## Conséquences

- Rust, les frontières de protocole, l'identité interne, les capacités et la portabilité des données sont des engagements durables. SQLite, HTML rendu côté serveur, l'exécution locale sur le portable et les durées de départ sont des choix réversibles du premier déploiement.
- Le recours à Rust ne remplace ni les contrats, ni la validation des messages, ni les évaluations de sécurité. Un changement de fournisseur de modèle reste possible sans modifier l'autorité du noyau.
- Le modèle concret, le mécanisme d'authentification, l'hôte/région, la destination de sauvegarde, les clés de chiffrement, le gestionnaire de secrets et l'isolation d'exécution de code tiers restent des portes avant les fonctionnalités ou déploiements correspondants.
- Aucun code applicatif n'est autorisé par cette décision seule; l'implémentation commence après revue et confirmation des spécifications et des portes applicables.

## Références techniques à revalider avant implémentation

- [Rust — modèle de propriété et sûreté mémoire](https://doc.rust-lang.org/book/ch04-01-what-is-ownership.html)
- [SQLite — cas d'usage appropriés](https://www.sqlite.org/whentouse.html)
- [SQLite — sauvegarde en ligne](https://sqlite.org/backup.html)
- [Tailscale — contrôles d'accès](https://tailscale.com/docs/features/access-control/acls)
- [OpenID Foundation — OpenID Connect Core 1.0](https://www.openid.net/specs/openid-connect-core-1_0.html)
- [NVIDIA API Trial Terms of Service](https://assets.ngc.nvidia.com/products/api-catalog/legal/NVIDIA%20API%20Trial%20Terms%20of%20Service.pdf)
- [NVIDIA NIM — accès développeur, évaluation et production](https://docs.api.nvidia.com/nim/docs/product)
