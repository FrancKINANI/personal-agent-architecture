# Spécification des interfaces et du protocole des modules

## Statut

Le format conceptuel devient un contrat d'échange agnostique du transport. La représentation canonique est un objet JSON UTF-8 validé par [JSON Schema Draft 2020-12](schemas/core-contracts.schema.json). Le validateur doit appliquer la vérification du format `date-time`, pas seulement l'annoter. Les champs inconnus sont rejetés dans les messages de contrôle; les extensions passent par un espace `extensions` explicitement versionné. Le transport entre noyau et composants reste un choix technique, mais ne modifie pas la sémantique ci-dessous.

Les identifiants sont opaques, uniques et non réutilisés. Les horodatages sont UTC avec fuseau explicite. Les nombres non finis, clés dupliquées, contenu au-delà de la limite configurée et messages non valides sont rejetés.

## Enveloppe de requête

Les schémas canoniques des structures principales se trouvent dans [`schemas/core-contracts.schema.json`](schemas/core-contracts.schema.json); les règles ci-dessous précisent leur sémantique. Champs obligatoires :

| Champ | Type conceptuel | Règle |
|---|---|---|
| `protocol_version` | chaîne | Version majeure/mineure prise en charge |
| `request_id` | identifiant | Identifiant créé par le noyau pour la demande utilisateur |
| `invocation_id` | identifiant | Unique pour cette invocation de module |
| `module` | objet `{id, version, digest}` | Révision exacte autorisée par le registre |
| `operation` | chaîne | Opération déclarée dans le manifeste |
| `input` | objet JSON | Entrée validée selon le schéma versionné de l'opération |
| `context` | tableau de références/valeurs | Chaque élément porte `ref`, `class`, `source` et contenu minimal |
| `workflow` | objet ou `null` | `{id, revision}`; requis si l'opération concerne un projet |
| `granted_capabilities` | tableau | Grants issus du noyau, limités à l'invocation |
| `deadline_at` | horodatage | Échéance absolue; aucune prolongation par le module |
| `trace_id` | identifiant | Corrélation des événements internes sans exposer le contenu privé |
| `extensions` | objet | Absent par défaut; chaque extension nomme son propriétaire et sa version |

Une invocation interrompue reçoit un signal de cancellation du runtime; le module ne contrôle pas le signal ni le délai. Le noyau invalide l'appel à l'échéance même si l'exécution continue.

## Objet de grant

Un élément de `granted_capabilities` contient : `grant_id`, `capability_id`, `resource_scope`, `purpose`, `allowed_data_classes`, `impact_ceiling`, `limits`, `issued_at` et `expires_at`. Il identifie la décision du noyau; le module ne peut le modifier ni le réutiliser dans une invocation ultérieure.

## Enveloppe de réponse

Champs obligatoires : `protocol_version`, `request_id`, `invocation_id`, `module`, `status`, `result`, `proposed_actions`, `evidence` et `errors`.

`status` vaut exactement l'un de : `succeeded`, `failed`, `cancelled`, `timed_out`, `partial`, `uncertain`. `result` est absent/null en cas d'échec complet et ne peut pas être interprété comme une autorisation. `partial` indique explicitement les sous-résultats valides et les éléments manquants. `uncertain` interdit une répétition automatique d'un effet.

Chaque référence de preuve contient `source_ref`, `claim_ref` facultatif, `provenance`, `observed_at` facultatif et une note de limite. La preuve fournie par un module reste non fiable et est vérifiée par l'appelant selon le domaine.

## Proposition d'action

Chaque action proposée contient :

- `action_id` unique dans la réponse;
- `capability_id` déclarée et ressource cible;
- paramètres complets et versionnés;
- classes des données lues et envoyées;
- niveau d'impact I0–I4 et justification;
- effets attendus, conséquences, risques et réversibilité;
- préconditions, dépendances et échéance;
- `idempotency_key` si le service le permet;
- référence de données/provenance utilisée.

Une proposition n'est jamais une commande d'exécution. Le noyau recalcule classes, impact, cible et permissions; les valeurs du module sont des indications, non une autorité.

## Format d'erreur

Chaque erreur a `code`, `message`, `retryable`, `details` facultatif et `correlation_id`. Codes de noyau normalisés :

- `invalid_envelope`, `unsupported_version`, `schema_violation`;
- `unauthenticated`, `forbidden`, `capability_denied`, `scope_exceeded`;
- `data_classification_unknown`, `route_not_allowed`, `provider_unavailable`;
- `module_inactive`, `module_integrity_failed`, `dependency_unavailable`;
- `revision_conflict`, `idempotency_conflict`;
- `approval_required`, `approval_expired`, `approval_mismatch`;
- `deadline_exceeded`, `cancelled`, `resource_limit_exceeded`;
- `storage_unavailable`, `state_uncertain`, `internal_error`.

Le message destiné à l'utilisateur ne contient pas de secret. `retryable=true` n'implique jamais un nouvel essai automatique; la politique de répétition doit être sûre et explicite.

## Contrat des adaptateurs

### Adaptateur de communication

Entrée normalisée : `principal_id`, `session_id`, `message_id`, `received_at`, `text_or_attachment_refs`, `channel_metadata` filtrées. Sortie : `response_id`, texte/éléments présentables, références de workflow, demandes d'approbation séparées. L'adaptateur authentifie le principal et transmet les métadonnées de transport minimales; il ne décide ni accès ni accord.

### Adaptateur de modèle

Entrée : `provider_profile_id`, `purpose`, `prompt_parts` classés, schéma de sortie attendu, limites et échéance. Sortie : contenu généré, références aux entrées, usage technique et statut. L'adaptateur ne reçoit pas de secrets D3. Toute sortie est non fiable. Le noyau vérifie le profil avant l'appel.

### Runtime de module

Opérations : `describe`, `invoke`, `cancel`, `health`. `describe` doit correspondre au manifeste approuvé. `invoke` reçoit uniquement une enveloppe noyau. `cancel` est idempotent. `health` n'accorde aucun privilège.

### Courtier de capacités

Opérations : `authorize`, `execute`, `reconcile`, `revoke`. `execute` exige une référence de grant et, si nécessaire, une approbation non consommée liée à une empreinte d'action. Le courtier ne reçoit jamais une instruction arbitraire de module sans vérification de politique.

## Manifeste et versionnement

Le manifeste associe chaque entrée à un identifiant, version, schéma d'entrée, schéma de sortie, capacités déclarées, classes de données, dépendances, évaluations, provenance et digest de l'artefact. Une version majeure incompatible exige une nouvelle révision évaluée et approuvée. Les versions mineures n'ajoutent aucune permission par défaut. Une dépendance ou une permission ajoutée est une modification matérielle même si le numéro déclaré prétend le contraire.

## Limites

Aucune taille, durée ou consommation n'est illimitée. Le profil d'exécution fixe des plafonds globaux et par module avant activation; le manifeste peut demander des limites plus strictes, jamais relever un plafond global. Le runtime retourne `resource_limit_exceeded` si une limite est dépassée. Les valeurs numériques sont un paramètre de déploiement documenté, à approuver avant le premier module exécutable.

## Commande normalisée du propriétaire

L'adaptateur remet au noyau une `UserRequest` comprenant :

| Champ | Type conceptuel | Règle |
|---|---|---|
| `request_version` | chaîne | Version de ce contrat |
| `request_id` | identifiant | Unique; déduplique les reprises de transport |
| `principal_id`, `session_id` | identifiants | Références authentifiées; jamais fournis par le texte libre |
| `channel_id` | chaîne | Identifiant de l'adaptateur déclaré |
| `received_at` | horodatage | Émis par l'adaptateur de confiance |
| `message` | objet | Texte et références de pièces jointes, pas de contenu binaire implicite |
| `workflow_ref` | identifiant ou `null` | Workflow concerné si résolu; sinon le noyau peut demander une clarification |
| `expected_revision` | entier ou `null` | Obligatoire pour une commande de mutation résolue |
| `locale` | chaîne ou `null` | Préférence de rendu, ne change pas la politique |
| `trace_id` | identifiant | Corrélation interne |

Le noyau produit une `CommandDecision` avec `request_id`, `status`, `intent`, `workflow_ref`, `base_revision`, `proposed_changes`, `questions`, `response`, `provenance_refs` et `errors`. `status` vaut `completed`, `needs_clarification`, `proposal_ready`, `rejected` ou `failed`. Une demande de clarification ou proposition ne modifie pas l'état autoritaire. Une réponse `completed` inclut la révision nouvelle et l'événement persistant, le cas échéant.

`project.complete` demande une `completion_evidence` par critère courant : `criterion_index` (index dans le tableau de critères de la révision attendue) et au moins un `source_ref`. Les index doivent former exactement `0..N-1` sans doublon; toute source doit résoudre dans le workflow. L'opération est une confirmation explicite du propriétaire que les sources satisfont les critères; le noyau vérifie la complétude et la portée des références, pas la vérité d'une source externe.

Les pièces jointes sont d'abord représentées par une référence contrôlée et une classe; l'adaptateur ne donne pas un chemin de fichier arbitraire au module. L'importeur vérifie type, taille, provenance et classe avant extraction.

## Structure conceptuelle du manifeste

Le manifeste de module contient obligatoirement :

- `manifest_version`, `module_id`, `name`, `summary`, `module_version`;
- `protocol_versions` et `contract_versions` pris en charge;
- `component_types` parmi connaissances, outil, procédure et évaluation;
- `owner` et `provenance` (créateur, sources, dates, licences/transformation si pertinent);
- `artifact_digest` et référence de l'artefact immuable;
- `dependencies` (id, plage de versions, nature, facultatif/obligatoire, comportement si absent);
- `operations[]` où chaque entrée fournit `operation_id`, résumé, `input_schema`, `output_schema`, limites demandées et capacités requises;
- `data_handling` (classes lues/produites, finalités, destinations et rétention demandées);
- `model_requirements`, si applicable;
- `evaluations` (identifiant/version, commande, critères/seuils et résultats attendus);
- `failure_modes`, conditions de suspension et comportement de repli;
- `approval_scope` indiquant activation, permissions nouvelles et changements matériels.

Les références de schémas sont immuables et incluses dans la révision. Un module exécutable distribué extérieurement exige une signature vérifiable par une clé de confiance; au pilote, aucun module exécutable tiers n'est activé. Un module intégré ou fourni directement par le propriétaire doit avoir un digest épinglé, revu et conservé dans le registre du noyau. `retention_days: 0` signifie que le module ne demande aucune conservation persistante; la durée est une demande maximale, et la politique noyau peut imposer une durée plus courte ou refuser l'activation. L'absence de champ requis, une dépendance circulaire ou non résolue, un digest divergent, une opération sans schéma ou une capacité non justifiée rend la révision invalide. Le registre du noyau conserve le manifeste approuvé; une réponse d'exécution du module ne peut le remplacer.

## Cycle d'activation d'un module

États : `proposed`, `prepared`, `evaluated`, `awaiting_approval`, `active`, `suspended`, `rejected`, `failed`, `retired`.

Transitions autorisées :

- `proposed` → `prepared`, `rejected`, `failed`;
- `prepared` → `evaluated`, `rejected`, `failed`;
- `evaluated` → `awaiting_approval`, `rejected`, `failed`;
- `awaiting_approval` → `active` uniquement après approbation valide, non expirée, non révoquée et liée au digest, aux permissions et à la révision exacts; sinon `rejected`/`failed`;
- `active` → `suspended`, `retired`;
- `suspended` → `active` après nouvelle vérification; une nouvelle approbation valide est requise si la révision ou le risque matériel a changé. La révision peut aussi passer à `retired`;
- `retired`, `rejected` et `failed` sont terminaux pour cette révision.

Le noyau seul applique une transition. Toute correction crée une nouvelle révision liée à celle d'origine; l'état `active` d'une version n'implique pas l'approbation d'une autre.

## Objet d'approbation

Une demande d'approbation contient `approval_id`, `principal_id`, `request_id`, `workflow_id`, `action_id`, `action_fingerprint`, `capability_id`, `target`, `parameters_summary`, `outbound_data_classes`, `destination`, `impact_level`, `consequences`, `reversibility`, `expires_at` et `status`. Le noyau génère le fingerprint à partir de paramètres canoniques complets, pas du seul résumé visible.

L'adaptateur affiche au propriétaire le résumé exact avant de recueillir sa décision. Il retourne uniquement le choix authentifié `approve` ou `reject`, le `approval_id` et l'identité de session. Le noyau compare fingerprint, cible, classes, échéance et statut avant consommation; il ne se fie pas à une valeur `approved=true` envoyée par un adaptateur ou module.

## Canonicalisation et validation

Les objets de contrôle ont une version explicite, un encodage UTF-8 et des champs obligatoires documentés. Les champs supplémentaires sont refusés, sauf sous `extensions` versionné. Les limites de taille, nombre d'éléments, durée, fréquence et ressources sont finies et déclarées dans le profil d'exécution. Un composant ne peut jamais demander une limite au-dessus du plafond noyau.


## Version et évolution des schémas

La version `1.0` est le contrat initial. Les champs requis ne changent pas de sens dans une même version majeure. Une évolution incompatible incrémente la version majeure et laisse les anciens validateurs identifiables; une évolution additive nécessite une nouvelle version mineure et une entrée explicite dans `protocol_versions`. Les objets de contrôle continuent de rejeter les propriétés inconnues pour une version donnée. Aucun module ne négocie silencieusement un schéma différent.


## Commande noyau validée

Après interprétation, le noyau manipule un `KernelCommand` comprenant `command_version` (`1.0`), `command_id`, `request_id`, `principal_id`, `operation`, `workflow_id` (ou `null` pour création/liste), `expected_revision` (ou `null` pour lecture), `input`, `source_refs` et `trace_id`. Son schéma machine se trouve dans `schemas/core-contracts.schema.json`. Le noyau valide le schéma, puis les invariants d'autorisation, d'état, de révision et de classe avant toute lecture ou mutation.

Les entrées exactes de chaque opération sont définies dans [la spécification système](SYSTEM_SPEC.md). Aucun `patch` générique n'est admis : chaque mutation possède une opération et une liste de champs modifiables propres. `project.delete` exige un `confirmation_id` séparé, émis après affichage du périmètre de suppression et de la politique des sauvegardes.
