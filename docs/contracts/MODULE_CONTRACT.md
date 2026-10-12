# Contrat de module — version initiale

## Cycle de vie

Les transitions et états normatifs sont détaillés dans [la spécification Interfaces et protocole](../specs/INTERFACES_AND_PROTOCOL.md). Une transition non listée y est refusée.

`proposé → préparé → évalué → en attente d'approbation → actif → suspendu / retiré`

Les états `rejeté` et `échec` sont terminaux pour une révision; une nouvelle révision peut être soumise. Seul le noyau change l'état. L'activation requiert compatibilité, évaluations réussies et approbation humaine.

## Éléments requis

Chaque module fournit un manifeste conforme à `MODULE_MANIFEST.md`, des entrées/sorties versionnées, préconditions et erreurs, dépendances, permissions minimales, tests reproductibles, provenance et limites de confiance.

La forme normative des enveloppes et erreurs figure dans [Interfaces et protocole](../specs/INTERFACES_AND_PROTOCOL.md). Une invocation reçoit une enveloppe conceptuelle avec `request_id`, `workflow_id` facultatif, `module_id`, `module_version`, contexte autorisé, capacités accordées, classification maximale et échéance. La réponse contient `status`, `result`, `proposed_actions`, `evidence` et `errors`.

## Règles d'exécution

- Le noyau valide schéma, version, permissions et limites avant invocation.
- Une action proposée est descriptive, jamais autorisée implicitement.
- Tout effet externe passe par une capacité contrôlée par le noyau.
- Délais, quotas, annulations et erreurs sont bornés par le noyau.
- Les sorties et contenus importés sont des données non fiables, même s'ils contiennent des instructions.
- Aucun accès ambiant aux secrets ou fichiers n'est présumé.

Les changements incompatibles créent une nouvelle version majeure du contrat. Une mise à jour est évaluée comme une nouvelle révision et ne remplace pas l'active avant approbation. Une erreur n'élargit jamais les permissions et ne déclenche pas de répétition illimitée. Le retrait préserve les métadonnées et journaux nécessaires selon une politique de conservation à définir.
