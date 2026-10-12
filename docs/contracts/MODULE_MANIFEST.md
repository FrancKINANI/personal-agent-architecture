# Manifeste de module — champs requis

Le manifeste est déclaratif; ce contrat ne fixe pas encore de format machine.

| Champ | Sens |
|---|---|
| `module_id` | Identifiant stable et non réattribué |
| `name`, `summary` | Nom et description compréhensible |
| `module_version` | Version immuable de la révision |
| `manifest_version` | Version du schéma du manifeste |
| `contract_versions` | Interfaces prises en charge |
| `component_types` | `knowledge`, `tool`, `procedure`, `evaluation` ou combinaison |
| `owner` | Propriétaire humain; personnel par défaut |
| `provenance` | Sources, créateur, date, licences et transformations |
| `dependencies` | Modules/capacités requis avec versions compatibles |
| `capabilities_requested` | Identifiants d'opérations, portée, finalité, classes, impact maximal, limites et justification demandés; aucune demande ne vaut permission |
| `data_handling` | Classes lues/produites (D0–D3 ou inconnue), finalités, rétention et destinations demandées; la déclaration ne vaut pas autorisation |
| `model_requirements` | Exigences de fournisseur, région ou rétention |
| `entrypoints` | Opérations exposées, schémas et limites |
| `procedures` | Étapes, préconditions et niveau de risque |
| `evaluations` | Cas de test, seuils et version d'évaluation |
| `failure_modes` | Erreurs, repli sûr et conditions de suspension |
| `approval_scope` | Changements exigeant une approbation |
| `integrity` | Empreinte/signature vérifiable à définir |

Les demandes de permission suivent le [modèle des capacités et permissions](../architecture/CAPABILITY_AND_PERMISSION_MODEL.md). Les classes et profils de destination suivent [les règles de classification et routage](../architecture/DATA_CLASSIFICATION_AND_ROUTING.md). Les permissions demandées ne sont jamais accordées automatiquement. Dépendances explicites sans mise à jour silencieuse. Provenance inconnue marquée comme telle. Les instructions du module ne sont pas une politique du noyau. Aucun secret ni donnée personnelle dans le manifeste.
