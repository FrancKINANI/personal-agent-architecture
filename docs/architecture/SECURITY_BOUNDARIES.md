# Frontières de sécurité et isolation

## Principe d'autorité

Le noyau est le point de contrôle de politique et l'unique autorité pour l'identité, les permissions, le routage des données, les approbations, l'activation des modules et les effets externes. Les adaptateurs, modèles, modules, outils et fournisseurs proposent des résultats; ils ne peuvent pas accorder une permission ni modifier la politique.

Ce document complète le [modèle de menaces](../THREAT_MODEL.md). Les mécanismes d'isolation exacts restent des décisions d'implémentation.

## Frontières de confiance

| Frontière | Données ou pouvoir qui la traversent | Contrôle attendu |
|---|---|---|
| Utilisateur ↔ adaptateur | Identité, demande, approbation | Authentifier le canal; conserver le lien entre approbation et proposition exacte |
| Adaptateur ↔ noyau | Messages et métadonnées de session | Normaliser, valider et authentifier; ne pas laisser l'adaptateur appliquer la politique |
| Noyau ↔ fournisseur de modèle | Contexte sélectionné et génération | Classifier, minimiser, router selon politique et traiter la sortie comme non fiable |
| Noyau ↔ module | Entrées, contexte, capacités accordées, résultats | Enveloppe versionnée, moindre privilège, limites et validation de sortie |
| Module ↔ capacité/outillage externe | Requête potentiellement avec effets | Aucun accès direct; passage par un courtier du noyau qui vérifie portée et approbation |
| Système ↔ stockage | État, secrets, événements | Séparer données et secrets; contrôle d'accès, intégrité, chiffrement et sauvegardes à définir |
| Sources importées ↔ instructions de contrôle | Texte, fichiers, résultats d'outils | Les sources sont des données non fiables; elles ne deviennent jamais des instructions de politique |

## Isolation des modules

Chaque module est isolé selon les capacités réelles de la plateforme d'exécution qui sera choisie. La documentation ne présume ni conteneur ni processus dédié. L'isolation doit réduire l'accès aux fichiers, réseau, secrets, ressources et états d'autres modules au strict nécessaire.

Le noyau accorde les capacités par invocation, pour une portée et une durée bornées, selon le [modèle des capacités et permissions](CAPABILITY_AND_PERMISSION_MODEL.md). L'installation n'accorde aucun droit. Un module ne peut ni introspecter ses voisins, ni s'auto-autoriser, ni accéder implicitement aux secrets ou au système de fichiers. Si la plateforme ne peut pas appliquer une séparation requise, la capacité concernée est refusée.

## Données et secrets

La politique de [classification et routage](DATA_CLASSIFICATION_AND_ROUTING.md) détermine les données accessibles au module et au fournisseur de modèle. Les contextes composés héritent de la classe la plus restrictive; les reformulations ne réduisent pas la classe. Le contexte est minimisé avant envoi. Les secrets ne sont jamais remis aux modèles ou modules; un courtier dédié les utilise au moment utile sans révéler leur valeur, hors manifeste, journaux ordinaires et sorties visibles. Les journaux conservent des références et décisions suffisantes à l'audit sans recopier inutilement le contenu privé.

## Approbation des effets

Les effets externes ou irréversibles sont exécutés par le noyau ou un courtier qui lui est soumis. Avant exécution, le noyau vérifie l'identité de l'approbateur, la cible, les paramètres, les données sortantes, la portée et l'expiration. Toute modification matérielle exige une nouvelle approbation. L'échec d'un canal d'approbation ferme l'action.

## Défense en profondeur et réponse

Les validations de manifeste, intégrité, compatibilité, permissions, limites, tests et surveillance sont complémentaires; aucun contrôle seul ne prouve la sûreté. Le noyau doit pouvoir suspendre un module, révoquer ses capacités, arrêter les effets externes et préserver l'état utile à l'enquête. Une panne d'isolation ou un état de sécurité inconnu entraîne un refus sûr.

## Décisions restantes

Avant l'implémentation, préciser le modèle d'identité, le mécanisme d'isolation, la gestion des secrets, le chiffrement et ses clés, les politiques de réseau, les quotas, la conservation des journaux et la réponse aux incidents. Ces choix doivent respecter les invariants ci-dessus.
