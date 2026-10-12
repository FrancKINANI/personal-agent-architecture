# Spécification de sécurité et d'exploitation du pilote

## Modèle de principal

Le pilote a un seul propriétaire humain. Toute session privilégiée doit être liée à une identité authentifiée reconnue par l'adaptateur. Les sessions ont une expiration, peuvent être révoquées et ne confèrent pas de privilèges d'administration supplémentaires. Une approbation n'est acceptée que depuis une session authentifiée du propriétaire, liée à la proposition visible. Si l'identité ou le canal est incertain, la réponse est un refus.

Le pilote fédère l'authentification au moyen d'OpenID Connect; le fournisseur concret reste à sélectionner. Le backend valide l'émetteur, le sujet, l'audience, l'expiration et l'état de session, puis lie le couple immuable `(issuer, subject)` à un `principal_id` interne. L'adresse e-mail n'est pas une clé d'identité. Le fournisseur doit imposer MFA pour l'accès propriétaire; aucun canal public ou anonyme n'est admis pour l'administration, l'activation de modules ou l'approbation.

## Séparation des processus et modules

- Le noyau et le courtier sont les seules autorités de politique et d'accès aux secrets.
- Les modules sont des composants non fiables par défaut. Ils ne disposent pas d'accès réseau, disque ou secret implicite.
- Le pilote peut commencer avec des modules déclaratifs, qui sont des données validées. Tout code de module exécutable, y compris de première partie, tourne dans un processus worker séparé du noyau.
- Avant l'exécution d'un worker non fiable, l'environnement doit appliquer une sandbox vérifiée avec accès aux fichiers, réseau, secrets et ressources refusé par défaut. Si l'isolation demandée ne peut pas être appliquée, le module reste désactivé.
- Les communications module-module, module-outil et module-stockage transitent par des interfaces du noyau.

## Contrôle du flux de données

Tous les transferts passent par le routeur du noyau. Le profil de destination doit approuver la classe, la finalité, la région, la rétention et la version du service. Aucun profil = aucun transfert. Les données D2 restent locales par défaut; D3 n'est jamais remis à un modèle ou module; données inconnues interdites à l'egress jusqu'à classification. L'approbation d'une action n'outrepasse pas ces règles.

## Secrets

Aucun secret dans les workflows ordinaires, manifestes, prompts, réponses ou journaux. Les futurs connecteurs référencent un identifiant opaque de secret. Le courtier délivre uniquement le pouvoir d'effectuer une opération limitée, jamais la valeur secrète au modèle ou au module. La rotation ou révocation invalide les grants liés.

Le choix du gestionnaire de secrets est bloquant avant toute intégration exigeant un secret; aucun secret réel n'est utilisé dans le pilote tant que ce mécanisme n'existe pas.

## Défense et limites

Le noyau valide schémas, versions, identité, tailles, durée, permissions, classes, transitions et réponses. Toutes les limites sont bornées et configurées; une valeur absente ne signifie jamais illimité. Les erreurs ne déclenchent pas de repli vers un fournisseur ou une permission plus large. Les dépendances sont verrouillées et intégrité-vérifiées avant activation. Le digest approuvé est épinglé; une signature d'un signataire de confiance est obligatoire pour tout module exécutable distribué extérieurement.

Les sorties de modèle et les contenus importés sont des données non fiables. Les instructions qui y figurent ne modifient pas la politique, les permissions, les objectifs de sécurité ou les approbations. Le noyau n'exécute jamais une chaîne ou un script simplement parce qu'il a été généré.

## Journalisation

Le journal de sécurité consigne l'heure, principal, session pseudonymisée, requête/invocation, module et digest, décisions de politique, classes, destination, approbation, transition et statut. Il exclut par défaut le texte complet de conversation, secrets, tokens, pièces jointes brutes et payloads non nécessaires. Les erreurs visibles à l'utilisateur omettent les détails exploitables et secrets.

Le registre indépendant des suppressions ne contient que des identifiants opaques, empreintes de commande, révisions et horodatages. Il est chiffré au repos, accessible seulement au noyau et au chemin de restauration, et synchronisé sur la cible protégée avant le commit local de suppression. Une indisponibilité du registre bloque la suppression; une restauration sans registre assez récent bloque le service.

## Arrêt et réponse aux incidents

L'opérateur/propriétaire doit pouvoir :

1. bloquer les nouveaux appels de modules et tout egress;
2. suspendre un module et révoquer ses grants/sessions;
3. préserver un état minimal d'audit sans recopier le contenu privé;
4. révoquer/faire tourner les secrets concernés;
5. marquer les opérations externes en cours comme incertaines et les réconcilier avant reprise;
6. restaurer une sauvegarde cohérente et vérifier son intégrité;
7. notifier le propriétaire dans le canal authentifié.

Une compromission de module ou une fuite possible déclenche l'arrêt de la capacité concernée, et non une tentative automatique de réparation ou de reprise.

## Base d'exploitation

Le premier déploiement est privé, mono-instance et sans garantie de haute disponibilité. Il doit toutefois disposer d'un export et de sauvegardes protégées, ainsi que d'une restauration vérifiée avant stockage de données utiles. Les valeurs RPO/RTO, rétention, région, chiffrement au repos et technologie de sauvegarde doivent être fixées pour l'hébergement choisi avant mise en service. Aucun service n'est présenté comme HA sans test de bascule et cohérence des approbations/journaux.

## Points qui restent liés au choix technique

L'authentification concrète, sandbox, chiffrement/gestion de clés, gestionnaire de secrets, stockage, sauvegarde, réseau privé et surveillance doivent respecter ces exigences. Leur sélection est une porte de spécification avant implémentation du composant concerné, et non une permission de les ignorer.
