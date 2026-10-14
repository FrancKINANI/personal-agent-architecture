# Spécification système — première tranche verticale

## Statut et portée

Cette spécification transforme l'architecture conceptuelle en exigences fonctionnelles pour la première tranche verticale. Elle ne décrit pas l'ensemble des domaines fonctionnels que le système pourra héberger et ne choisit pas de langage, de base de données, de fournisseur de modèle ou de canal utilisateur. Les choix propres au propriétaire et les critères de sélection figurent dans [le registre de décisions](../architecture/DECISION_REGISTER.md).

Le logiciel est un système personnel privé à propriétaire unique, gouverné par un noyau central. Il pourra héberger plusieurs agents spécialisés et capacités branchées au même noyau. Le suivi de projets persistants est la première tranche verticale, pas la définition complète du produit. L'historique autoritaire est partagé par le noyau; chaque agent en reçoit une projection limitée par sa tâche et ses permissions. Le dépôt de documents et la distribution future du logiciel sont deux décisions distinctes; le propriétaire ne prévoit pas de publier le logiciel en open source.

## Acteurs et autorités

- **Propriétaire** : seul principal humain du pilote; crée les workflows, corrige leur état et donne les approbations applicables.
- **Agent** : profil d'exécution identifié distinctement du propriétaire, du modèle et du plugin; propose des commandes ou capacités mais ne possède pas d'autorité propre.
- **Adaptateur utilisateur** : authentifie/associe une session au propriétaire et traduit les entrées et sorties; n'est jamais l'autorité de stockage ou de politique.
- **Noyau** : autorité unique pour identité de session, état des workflows, politique, routage, permissions, approbations, orchestration et audit.
- **Module** : fournit connaissances, procédures, outils bornés ou évaluations; ne peut ni choisir sa permission ni provoquer un effet externe directement.
- **Fournisseur de modèle** : optionnel et remplaçable; reçoit uniquement le contexte autorisé par le noyau et retourne une suggestion non fiable.
- **Courtier de capacités** : point de contrôle du noyau pour chaque accès de données et chaque opération de capacité; le pilote ne configure aucun outil à effet externe.
- **Stockage** : persiste les workflows, révisions, événements et preuves minimales; ne détient pas la politique.

## Invariants obligatoires

1. Le noyau possède l'état et l'historique autoritaires communs; un canal, un agent, un plugin ou un fournisseur ne peut pas le remplacer.
2. Chaque demande est liée à une session propriétaire, un identifiant de requête et, si applicable, une révision de workflow.
3. Chaque lecture et mutation est autorisée par le noyau avec portée minimale. Une ressource absente et une ressource appartenant à un autre principal donnent la même réponse visible afin d'empêcher l'énumération des identifiants.
4. Une sortie de modèle, module, fichier ou outil est une donnée non fiable, jamais une instruction de contrôle.
5. Les capacités déclarées ne valent ni permission ni approbation.
6. Les opérations externes exigent un courtier et l'approbation définie par leur impact; le pilote n'en exécute aucune.
7. Toute mutation durable et son événement d'audit sont enregistrés de façon cohérente.
8. Les états incertains, incompatibles ou non classés échouent de manière fermée.
9. L'activation, le remplacement ou l'élévation d'un module ne se produisent jamais silencieusement.
10. Plusieurs agents d'un même propriétaire utilisent la même source de vérité, mais chacun ne reçoit que la projection de contexte autorisée pour sa tâche.
11. Toute contribution d'agent est attribuée à son identité/version et à la demande du propriétaire qui l'a déclenchée; les mémoires et caches d'agent restent dérivés et non autoritaires.

## Composants et responsabilités

| Composant | Responsabilités | Interdictions |
|---|---|---|
| Adaptateur de communication | Authentifier la session, normaliser le message, afficher réponse et demande d'approbation | Écrire directement dans le stockage, attribuer une permission, interpréter seul l'accord |
| Noyau / API d'application | Contrôler l'identité, valider commande, charger état, invoquer la politique, appliquer transitions et réponse | Déléguer sa décision à un module ou fournisseur |
| Orchestrateur | Construire le plan d'étapes, sélectionner modules compatibles, gérer annulation, échéance et reprise | Exécuter directement un outil externe |
| Harness / runtime agentique | Exécuter un profil d'agent dans des budgets et limites; préparer une projection contextuelle; relayer les propositions au noyau | Détenir l'état autoritaire, accorder ses propres permissions ou appeler directement un outil |
| Politique d'accès et de données | Décider lecture/transfert/capacité à partir de principal, portée, classes, finalité et profil | Accepter une décision d'un module comme preuve d'autorisation |
| Registre de modules | Indexer manifestes, versions, intégrité, dépendances, évaluations et état de cycle de vie | Charger automatiquement un artefact non approuvé |
| Runtime de module | Valider l'enveloppe, exécuter dans des limites et retourner réponse/actions proposées | Accéder aux secrets, fichiers ou réseau ambiants |
| Adaptateur de modèle | Appliquer un profil de fournisseur, transmettre un contexte minimisé et rendre la sortie étiquetée non fiable | Choisir le fournisseur ou l'autorisation de données |
| Dépôt de workflow | Appliquer les mutations conditionnelles, conserver révisions et événements | Décider la politique ou produire une permission |
| Journal d'audit | Conserver acteur, décision, versions, références et résultat minimal | Enregistrer secrets ou contenu privé complet par défaut |

## Parcours d'une commande de projet

1. L'adaptateur établit une session authentifiée du propriétaire et produit la `UserRequest` définie dans [Interfaces et protocole](INTERFACES_AND_PROTOCOL.md).
2. Le noyau valide l'enveloppe, l'identité, la taille, la date et le schéma.
3. Pour une mutation, le noyau vérifie `expected_revision`; une révision périmée renvoie un conflit sans écrasement.
4. Le noyau classe les données et vérifie accès et finalité.
5. L'orchestrateur sélectionne le profil d'agent autorisé et construit, depuis
   l'historique partagé du noyau, une projection minimale pour cette invocation.
6. Si un modèle est configuré, le routeur choisit uniquement un profil approuvé; sinon l'opération reste locale ou renvoie `provider_unavailable`.
7. Le résultat proposé est validé, relié aux sources et attribué à l'agent et
   à sa version; il est présenté comme faits, hypothèses ou suggestions.
8. Le noyau applique uniquement les mutations explicitement couvertes par la commande ou la permission existante; les autres deviennent une proposition.
9. L'état et l'événement sont persistés ensemble, puis le résultat est rendu à l'adaptateur.

Le cycle d'approbation d'un effet externe, hors pilote, est décrit dans les contrats d'impact et de permission.

## Commandes fonctionnelles du pilote

Le noyau expose les opérations conceptuelles suivantes, indépendamment du transport :

- `project.create`: créer un workflow avec objectif et portée;
- `project.get`: lire un workflow autorisé;
- `project.list`: lister seulement les workflows du propriétaire;
- `project.update`: modifier champs permis à partir d'une révision attendue;
- `project.pause`, `project.resume`, `project.complete`, `project.cancel`: transitions explicites avec motif facultatif;
- `task.add`, `task.update`, `task.complete`, `task.cancel`: mutations liées à un workflow;
- `decision.record`: enregistrer une décision attribuée à son auteur et à sa source;
- `project.export`: produire une exportation lisible du workflow;
- `project.delete`: supprimer les données de travail et événements actifs avec tombstone minimal sans contenu; la purge des sauvegardes suit la politique déclarée.

Les commandes de langage naturel sont d'abord interprétées en commandes proposées. Le noyau ne transforme pas une suggestion ambiguë en mutation durable sans clarification.

## Gestion durable des données

Les opérations de portabilité sont des actions explicites du propriétaire dans l'interface de gestion, jamais des commandes implicitement déclenchées par un modèle :

- **Exporter les données** produit l'archive complète versionnée décrite dans [État et persistance](STATE_AND_PERSISTENCE_SPEC.md), sans secrets ni sessions. L'interface indique la classification et la portée de l'archive avant téléchargement; la protection de l'archive est définie avant le stockage de données réelles.
- **Prévisualiser un import** valide l'archive et affiche sa version, son contenu, les migrations nécessaires et les conflits sans modifier l'état.
- **Appliquer un import** n'est permis qu'après confirmation exacte du propriétaire et dans une instance vide préparée pour migration/restauration. L'opération est atomique du point de vue utilisateur; elle n'importe pas de sessions, grants ou approbations exécutables.

Le transfert de données de workflows vers une nouvelle instance s'appuie sur ce mécanisme portable, pas sur une copie manuelle de tables ou de fichiers SQLite.

## États et transitions

La matrice canonique lisible par machine et ses exemples exécutables sont dans
[`schemas/state-transitions.json`](schemas/state-transitions.json) et
[`schemas/examples/transitions.json`](schemas/examples/transitions.json). La
matrice formalise les arcs autorisés ci-dessous. Les conditions métier restent
normatives dans cette spécification et dans la section d'activation de module de
[`INTERFACES_AND_PROTOCOL.md`](INTERFACES_AND_PROTOCOL.md); elles ne sont pas
encore évaluées par le contrôle de transitions.

États de projet : `draft`, `active`, `waiting`, `blocked`, `completed`, `cancelled`, `archived`.

Transitions autorisées :

- `draft` → `active`, `cancelled`;
- `active` → `waiting`, `blocked`, `completed`, `cancelled`, `archived`;
- `waiting` → `active`, `blocked`, `cancelled`;
- `blocked` → `active`, `cancelled`;
- `completed` → `archived`;
- `cancelled` → `archived`;
- `archived` est terminal; réouvrir exige une nouvelle opération explicite et une nouvelle révision (ou un nouveau workflow si l'historique est purgé).
- `active` → `completed` exige que chaque critère de réussite soit vérifié et que ses éléments de preuve soient enregistrés avant la transition.

États de tâche : `proposed`, `ready`, `in_progress`, `waiting`, `completed`, `cancelled`.

Transitions autorisées : `proposed` → `ready`/`cancelled`; `ready` → `in_progress`/`waiting`/`cancelled`; `in_progress` → `waiting`/`completed`/`cancelled`; `waiting` → `ready`/`in_progress`/`cancelled`. `completed` et `cancelled` sont terminaux; réouvrir une tâche crée une nouvelle tâche liée. Toute transition non listée est refusée. `dependency_ids` doit référencer des tâches distinctes du même workflow; les références inconnues et les cycles sont refusés. Les transitions `ready` → `in_progress`, `in_progress` → `completed`, `waiting` → `ready` et `waiting` → `in_progress` exigent que toutes les dépendances soient en état `completed`; une tâche `cancelled` ne satisfait pas une dépendance. Une dépendance non terminée place la tâche dépendante en `waiting`; sa résolution permet son passage explicite à `ready`.

Le contrôle de contrat vérifie aussi les garde-fous lisibles par machine de la matrice : critères vérifiés avant complétion d'un projet, dépendances satisfaites avant les transitions de tâche protégées, approbation valide avant activation d'un module, et révalidation avant sa réactivation.

## Contrat de mutation

Toute mutation sur un workflow existant comporte `workflow_id`, la révision agrégée `expected_revision`, `command_id`, l'acteur, l'horodatage produit par le noyau et le payload. Cette révision agrégée augmente pour toute mutation du workflow ou d'une tâche. `Task.revision` est une révision locale à la tâche, augmentée seulement lorsqu'elle change; elle est renvoyée avec son état, mais ne remplace pas la précondition agrégée. `project.complete` exige, pour chaque critère courant, exactement un index et une ou plusieurs références vers des sources conservées du workflow; les références doivent toutes résoudre avant la transition. Une réussite ordinaire renvoie la nouvelle révision, l'événement créé et une représentation à jour. `project.delete` est l'exception : elle renvoie un reçu de suppression minimal et ne conserve pas d'événement métier. Un conflit ne modifie rien et renvoie la révision actuelle si l'appelant y est autorisé.

Les appels répétés avec le même `command_id` renvoient le résultat initial sans réappliquer la mutation tant que l'entrée d'idempotence est retenue. Pour un workflow actif, le journal est conservé avec ce workflow; après suppression, le reçu et le tombstone restent disponibles pendant toute la fenêtre de sauvegarde, soit 30 jours dans le profil initial. Un même identifiant avec un contenu différent est rejeté comme conflit d'idempotence durant cette rétention. Après expiration, un ancien retry ne peut pas recréer l'état supprimé, mais peut recevoir `not_found` au lieu du résultat initial.

## Hors périmètre technique assumé

La présente spécification ne sélectionne pas d'interface, de langage, de transport réseau, de base de données, de framework, de fournisseur ou de modèle de déploiement. Le registre de décisions définit les critères et le moment où chaque choix devient bloquant. Aucun module exécutable non fiable n'est activé tant qu'une isolation vérifiée n'est pas spécifiée.

## Schémas d'entrée des commandes du pilote

Chaque opération est validée contre son schéma dédié avant accès au stockage. Les objets de commande suivent `KernelCommand` dans `INTERFACES_AND_PROTOCOL.md`; les champs suivants sont ceux de son `input` :

| Opération | Entrée requise | Mutation |
|---|---|---|
| `project.create` | `title`, `objective`, au moins un `completion_criteria`, `maximum_data_class` | Crée une révision initiale `draft`; aucun partage ou import implicite |
| `project.get` | `workflow_id` | Aucune |
| `project.list` | filtres facultatifs `status`, `text_query`, `limit`, `cursor` | Aucune; résultats limités au propriétaire |
| `project.update` | `workflow_id`, `expected_revision`, `changes` limité à titre, objectif ou critères | Met à jour la révision attendue; statut non modifiable par patch |
| `project.pause` / `resume` | `workflow_id`, `expected_revision`, `reason` facultatif | Transition explicite valide |
| `project.complete` | `workflow_id`, `expected_revision`, `completion_note`, `completion_evidence` | Termine seulement si chaque critère courant a exactement une entrée de preuve et chaque `source_ref` résout une source conservée du workflow |
| `project.cancel` | `workflow_id`, `expected_revision`, `reason` | Annule sans supprimer l'historique |
| `task.add` | `workflow_id`, `expected_revision`, titre, description, priorité, dépendances et sources facultatives | Crée une tâche `proposed` ou `ready` selon ses préconditions |
| `task.update` | `workflow_id`, `expected_revision`, `task_id`, changements de titre, description, priorité, échéance ou dépendances | Met à jour uniquement cette tâche |
| `task.complete` | `workflow_id`, `expected_revision`, `task_id`, `completion_note` facultative | Termine si les dépendances obligatoires sont satisfaites; sinon retourne `dependency_unavailable` avec raison |
| `task.cancel` | `workflow_id`, `expected_revision`, `task_id`, `reason` | Annule la tâche; les tâches dépendantes restent explicitement bloquées |
| `decision.record` | `workflow_id`, `expected_revision`, `content`, `source_refs` | Enregistre une décision confirmée par le propriétaire; une proposition d'agent seule ne suffit pas |
| `project.export` | `workflow_id`, `format` (`markdown` ou `json`) | Aucune mutation; export du seul workflow autorisé |
| `project.delete` | `workflow_id`, `expected_revision`, `confirmation_id` à usage unique | Destruction locale; exige une confirmation séparée affichant la portée et la purge des sauvegardes |

`project.create` ne peut recevoir de workflow cible ni de révision attendue. Toutes les opérations mutantes autres que create/delete exigent `workflow_id` et `expected_revision`. Une commande de langage naturel qui ne peut être traduite sans ambiguïté en entrée valide retourne `needs_clarification`; elle ne contourne jamais ce contrat.
