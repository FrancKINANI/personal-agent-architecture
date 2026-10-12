# Protocole de capacité et d'invocation des modules

## Objet et statut

Ce document complète [le contrat de module](MODULE_CONTRACT.md) en précisant les échanges entre le noyau et un module. Il décrit un contrat conceptuel, indépendant d'un langage, d'un transport ou d'un format de sérialisation. Il ne constitue pas une API implémentée.

Le noyau reste l'autorité : il découvre, valide, autorise, invoque et peut suspendre un module. Un module fournit des capacités déclarées, jamais des privilèges.

## Cycle d'invocation

1. **Découverte** : le noyau lit le manifeste et vérifie identité, intégrité, versions, dépendances et état actif.
2. **Autorisation** : il calcule les permissions effectivement accordées pour cette invocation, à partir de la politique et de l'approbation applicable.
3. **Préparation** : il construit une enveloppe limitée au contexte nécessaire, à la classification autorisée et à l'échéance.
4. **Exécution** : le module répond dans les limites de temps, taille, ressources et opérations fixées par le noyau.
5. **Validation** : le noyau vérifie forme, provenance, schémas et actions proposées. La réponse ne peut jamais autoriser sa propre action.
6. **Décision** : le noyau transmet un résultat sûr ou présente une proposition d'action à l'utilisateur.
7. **Clôture** : résultat, décision, versions et identifiants sont consignés selon les règles d'audit et de rétention.

## Enveloppe de requête conceptuelle

Chaque requête comporte au minimum : `protocol_version`, `request_id`, `module_id`, `module_version`, `operation`, `input`, `context_scope`, `data_classification`, `granted_capabilities`, `deadline` et, si applicable, `workflow_id` et `approval_reference`.

Les valeurs sont émises par le noyau. `granted_capabilities` contient uniquement les permissions accordées pour cette invocation, avec leur portée et leurs limites; les capacités déclarées ou demandées ne valent pas permission. Le module ne peut pas augmenter la portée, changer la classification à la baisse, prolonger l'échéance ni attribuer une approbation. Voir le [modèle des capacités et permissions](../architecture/CAPABILITY_AND_PERMISSION_MODEL.md).

## Réponse conceptuelle

La réponse indique `request_id`, `status`, `result` ou `error`, `proposed_actions`, `evidence` et les références de provenance pertinentes. Une action proposée précise l'opération, la cible, les paramètres, le niveau d'impact, les classes de données consultées et sortantes, les conséquences, les risques et les conditions préalables. Le noyau évalue l'impact et l'exposition des données séparément selon [les règles d'impact et d'approbation](../architecture/ACTION_IMPACT_AND_APPROVAL.md). La proposition demeure sans effet jusqu'à validation indépendante par le noyau et, pour les niveaux qui l'exigent, approbation humaine liée à cette action exacte.

Les erreurs distinguent au minimum : entrée invalide, capacité refusée, dépendance indisponible, expiration, annulation, échec interne et résultat incertain. Un résultat incertain ne doit pas être présenté comme une réussite.

## Invariants de protocole

- Refuser les versions de protocole ou schémas incompatibles; aucune négociation implicite de permissions.
- Lier toute réponse à son identifiant de requête et rejeter les réponses tardives, dupliquées ou hors contexte.
- Appliquer les limites et l'annulation au niveau du noyau, même si le module ne coopère pas.
- Traiter entrée, sortie et preuves fournies par le module comme données non fiables.
- Les interactions module-à-module passent par le noyau et des contrats explicites; aucun accès direct à leur état privé.
- Un changement de module, version, paramètres, cible, niveau d'impact ou données sortantes invalide l'approbation d'action correspondante.
- L'impact d'une action et la classification des données sont évalués séparément; un niveau d'impact faible ne permet pas un transfert de données interdit.
- Les permissions sont accordées au moindre privilège et limitées à l'invocation; les compositions intermodules passent par une intersection appliquée par le noyau.
- La répétition n'est permise que selon la politique de reprise et avec une protection contre les effets dupliqués.

## Compatibilité

Les versions du protocole et du contrat de module sont versionnées séparément. Les changements incompatibles exigent une nouvelle version majeure. L'activation exige une compatibilité déclarée et vérifiée; le repli vers une version antérieure doit rester explicite et auditable. Le transport, le format concret des schémas et la négociation de capacités seront fixés avant l'implémentation.
