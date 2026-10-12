# Modèle de menaces initial

## Actifs

Données personnelles et de projet; identifiants et secrets; capacité d'agir sur des services externes; historique et approbations; intégrité du noyau, modules et workflows; disponibilité et récupérabilité.

## Frontières de confiance

Utilisateur ↔ adaptateurs; noyau ↔ modules; système ↔ fournisseurs de modèles; système ↔ outils externes; sources importées ↔ instructions de contrôle; stockage principal ↔ répliques/sauvegardes.

## Menaces et contrôles attendus

| Menace | Contrôle de conception |
|---|---|
| Instructions malveillantes dans documents ou sorties d'outils | Traiter le contenu externe comme des données; séparer contrôle et contenu; approuver les effets |
| Module compromis ou trop permissif | Manifeste, moindre privilège, isolation, intégrité, tests et suspension |
| Fuite par fournisseur inadapté | Classification, routage conditionnel, minimisation; refus si aucune route conforme |
| Action non voulue ou approbation détournée | Accord lié aux paramètres, identité et expiration; revalidation à l'exécution |
| Secret exposé dans journaux/manifeste | Secrets hors documents, filtrage et rétention contrôlée |
| Dépendance compromise | Versions verrouillées, provenance, intégrité et revue des changements |
| Rejeu après panne | Identifiants/idempotence, état durable et réconciliation avant reprise |
| Corruption ou indisponibilité | Sauvegardes vérifiées, restauration testée, réplication et objectifs à définir |
| Abus par enchaînement de modules | Permissions par invocation, limites, approbation des chaînes à effet et audit |

## Hypothèses et invariants

Le système est personnel, mais des données peuvent traverser des prestataires externes selon leur classification. Authentification, chiffrement, isolation d'exécution, rétention, réponse aux incidents et objectifs RPO/RTO restent à spécifier avant déploiement. La documentation ne prouve pas l'efficacité des contrôles.

Refuser par défaut si autorisation ou classification inconnue. Aucune permission du simple fait d'être installé. Aucun effet externe sans validation du noyau et approbation si la politique l'exige. Tracer les décisions sensibles sans conserver inutilement de contenu privé. Prévoir un moyen d'arrêter les capacités externes.
