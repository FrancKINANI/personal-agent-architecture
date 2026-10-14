# Spécification de l'état et de la persistance

## Entités autoritaires

| Entité | Champs requis | Règles |
|---|---|---|
| Principal | `principal_id`, état, dates de création/révocation | Un seul propriétaire au pilote; identifiant stable; aucune identité anonyme ne peut approuver |
| Agent/profil d'agent | `agent_id`, version, état, provenance, capacités déclarées, évaluations | Identité distincte du propriétaire, du modèle et du paquet; ne détient pas d'autorité ou d'historique autoritaire séparé |
| Session | `session_id`, principal, adaptateur, création, expiration, révocation | Liée au propriétaire; une session révoquée n'autorise plus de commande |
| Workflow/projet | `workflow_id`, propriétaire, titre, objectif, critères d'achèvement, état, classe maximale, révision, dates | Un propriétaire; révision monotone; exportable et supprimable |
| Tâche | `task_id`, workflow, titre, description, état, priorité, dépendances, échéance facultative, révision | Les dépendances restent dans le même workflow au pilote |
| Décision | `decision_id`, workflow, contenu, auteur, horodatage, provenance, révision | Distinction entre décision utilisateur, résultat observé et suggestion d'agent |
| Événement | `event_id`, workflow, séquence, type, auteur, date, `command_id`, payload minimal | Append-only; agent identifié/versionné si acteur; pas de secret ni de contenu complet de conversation par défaut |
| Module/révision | identifiant, version, digest, manifeste, état, évaluations, provenance | Une version approuvée est immuable; mise à jour = nouvelle révision, voir [cycle d’activation](INTERFACES_AND_PROTOCOL.md) |
| Grant | id, capability, scope, principal/module, invocation, classes, limite, expiration, révocation | Pas de réutilisation entre invocations |
| Approbation | id, approbateur, proposition fingerprint, cible, classes sortantes, impact, dates, état | À usage unique; consumée atomiquement ou expirée/révoquée |
| Profil destination | id, fournisseur, finalités/classes autorisées, région, rétention, version, état | Désactivé par défaut jusqu'à revue et approbation du propriétaire |

Plusieurs profils d'agent autorisés peuvent consulter le même historique
autoritaire au nom du propriétaire. Le noyau assemble une projection par
invocation selon la tâche, la portée et la classe maximale; il n'envoie pas
automatiquement tout l'historique à chaque agent. Toute mémoire ou index
propre à un agent est dérivé, marqué par version et source, et reconstructible
ou invalidable sans perdre l'état autoritaire.

## État transactionnel

Le stockage maintient un état courant et un historique d'événements append-only pendant la durée de vie du workflow. Il n'est pas nécessaire d'adopter l'event sourcing intégral. Pour toute mutation conservée, le nouvel état, l'incrément de révision et l'événement correspondant sont écrits dans une même transaction logique. Si une transaction atomique n'est pas disponible, un protocole de journal de reprise doit garantir le même résultat observable. La suppression explicite d'un workflow purge également ses événements; l'append-only n'empêche pas cette purge contrôlée.

Toutes les mutations d'un workflow existant exigent `expected_revision` agrégée et `command_id`; `project.create` exige seulement `command_id`. Une révision concurrente renvoie `revision_conflict`; le noyau ne fusionne pas automatiquement des changements contradictoires. Une répétition de commande identique renvoie le résultat antérieur tant que son entrée d'idempotence est retenue; même identifiant avec payload différent renvoie `idempotency_conflict` pendant cette période.

Le stockage est l'autorité pour l'état; un cache, un canal ou un contexte de modèle ne l'est jamais. Les index et résumés dérivés peuvent être reconstruits depuis l'état et les événements source.

## Transitions

Les transitions de projet et tâche sont celles de [la spécification système](SYSTEM_SPEC.md). Une commande non autorisée ne crée ni événement métier ni effet secondaire. Les événements de refus de sécurité peuvent être consignés séparément avec contenu minimisé.

Les champs textuels peuvent être modifiés avec révision; l'historique indique
l'auteur, l'identité/version de l'agent si applicable, la demande initiatrice
et la source du changement. Les suggestions de l'agent sont enregistrées
comme propositions jusqu'à acceptation si elles changent durablement l'état.
Deux agents travaillant sur une même révision rencontrent le contrôle
`expected_revision`; le noyau retourne un conflit et ne fusionne pas
silencieusement leurs propositions.

## Approbation durable et consommation

Une approbation stocke l'empreinte de l'action exacte (capacité, cible, paramètres, classes sortantes, impact, workflow et version du module), l'identité du propriétaire, l'heure d'expiration et l'état `pending`, `approved`, `rejected`, `expired`, `revoked` ou `consumed`.

Au moment d'un effet externe, le courtier revérifie toutes les conditions et marque l'approbation consommée dans la même opération logique que l'émission idempotente de l'effet. Une approbation modifiée ou consommée ne peut pas être réutilisée. Le pilote ne possède pas d'effets externes; cette règle est exigée avant d'ajouter un connecteur.

## Export, suppression et rétention

- L'export d'un workflow inclut son état actuel, tâches, décisions, événements utiles, versions et classes; il exclut secrets, identifiants de session et contenu d'autres workflows.
- Un export complet doit permettre de déplacer les données vers une autre instance ou un autre moteur. Il suit le format défini dans [ADR 0005](../adr/0005-initial-implementation-profile.md) : archive ZIP versionnée, manifeste JSON UTF-8, enregistrements structurés conformes aux schémas, pièces jointes avec sommes SHA-256 et aucun secret/session/grant actif. Les sommes détectent la corruption, elles ne prouvent pas l'identité de l'émetteur. Les transformations nécessaires à une migration sont versionnées et documentées.
- L'archive peut contenir des données D2; elle doit être protégée pendant la génération, le téléchargement et le stockage. Le format ou mécanisme de chiffrement est une porte avant le stockage de données réelles; aucune cryptographie propriétaire ne sera conçue.
- Un import traite l'archive comme entrée non fiable : limites de taille/expansion, chemins sans traversal, absence de liens symboliques et validation d'intégrité et de chaque schéma avant écriture. Il signale les versions inconnues et les collisions, puis demande confirmation sur la portée. L'import n'est appliqué qu'à une instance vide; les approbations historiques sont des traces uniquement. Un import échoué ne laisse pas un état partiel et ne réactive jamais de session, grant ou approbation.
- La suppression initiée par le propriétaire purge le workflow, ses tâches, décisions, index et événements actifs dans une transaction. Un tombstone sans clé étrangère conserve uniquement l'identifiant opaque du workflow, l'identifiant de la commande de suppression, la date et la révision finale; il ne conserve ni texte métier ni événement de suppression. Le journal de commande conserve juste assez d'empreinte pour rendre la répétition de la même commande idempotente. Les pages SQLite résiduelles ne sont pas considérées comme une purge physique garantie.
- La suppression écrit d'abord une intention minimale dans un registre de suppressions indépendant, durable et synchronisé sur la cible de sauvegarde avant le commit local. Chaque génération de sauvegarde inclut ce registre et son numéro de séquence, chiffré au repos et accessible uniquement au chemin de restauration. Lors d'une restauration, le noyau fusionne le registre du point de restauration avec le plus récent disponible, puis réapplique les suppressions avant d'ouvrir le service. Si le registre requis est manquant ou illisible, la restauration échoue fermée. Un reçu de suppression et son tombstone sont retenus pendant toute la fenêtre de sauvegarde, 30 jours dans le profil initial.
- Les sauvegardes expirent selon la période de rétention configurée. La suppression est considérée achevée après purge des copies actives et expiration/purge des sauvegardes applicables; l'état l'indique clairement. Tant qu'une sauvegarde peut encore contenir le workflow, toute restauration indique le délai restant et applique le tombstone avant service.
- Le système doit informer l'utilisateur de la portée d'export et du délai de purge des sauvegardes avant confirmation.
- La durée de conservation des workflows actifs, terminés, événements et sauvegardes est un paramètre explicite de déploiement; aucune durée illimitée ou suppression immédiate des sauvegardes n'est supposée.
- Le profil initial retenu est défini dans [ADR 0005](../adr/0005-initial-implementation-profile.md) : workflows conservés jusqu'à suppression explicite, journaux opérationnels/de sécurité conservés 30 jours et sauvegardes quotidiennes chiffrées conservées 30 jours. Ces valeurs doivent être confirmées pour l'hébergeur avant mise en service; l'utilisateur est informé du délai de purge des sauvegardes.

## Reprise et cohérence après panne

Au redémarrage, les commandes dont le résultat n'est pas enregistré sont marquées `state_uncertain`. Les commandes internes peuvent être résolues par `command_id` et le dernier événement transactionnel. Les futurs effets externes requièrent une réconciliation via le courtier; aucune répétition non idempotente ne se fait automatiquement.

La restauration d'une sauvegarde reprend un point cohérent, invalide les sessions et grants actifs, réévalue les approbations selon expiration et identité, puis réconcilie les commandes. L'approbation enregistrée dans une sauvegarde ne vaut pas autorisation actuelle.

## Concurrence

Le pilote est à un propriétaire mais peut avoir plusieurs sessions ouvertes. Les mutations utilisent contrôle optimiste par révision. La première écriture gagne; les autres obtiennent un conflit et doivent recharger/présenter les différences. Une action de suppression ou d'archivage invalide les commandes concurrentes sur l'ancienne révision.
