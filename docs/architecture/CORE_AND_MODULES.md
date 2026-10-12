# Noyau central et modules greffables

## But

Permettre à un agent personnel d'acquérir de nouveaux domaines par ajout de blocs indépendants, tout en gardant dans un noyau restreint la cohérence, la sécurité et le contrôle utilisateur.

## Responsabilités du noyau

Le noyau est l'autorité pour l'identité et les permissions, le cycle de vie et la compatibilité des modules, le routage selon la classification des données, l'orchestration des workflows persistants, les approbations, l'arrêt d'urgence et l'audit. Il ne contient pas les connaissances détaillées de chaque domaine ni les intégrations propres aux interfaces de conversation.

## Modules

Un module est une unité versionnée et déclarative qui apporte une ou plusieurs briques : connaissances, outils, procédures et tests. Il déclare son but, ses dépendances, capacités demandées, données traitées, évaluations et compatibilité. Il ne peut pas élargir ses propres permissions ni contourner le noyau.

## Invariants

1. Tout appel à une capacité passe par le noyau et une autorisation explicite.
2. Un module ne reçoit que les données et outils transmis pour l'invocation.
3. Les modules communiquent par contrats versionnés, pas par accès aux états privés d'autres modules.
4. Le retrait d'un module ne doit pas rendre le noyau inutilisable; les workflows ouverts sont signalés.
5. L'approbation s'applique à une proposition précise, ses paramètres, son contexte et une durée limitée.
6. Canaux utilisateur, modèles et fournisseurs sont remplaçables par adaptateurs.
7. Un échec d'évaluation bloque l'activation; aucun apprentissage ne se promeut silencieusement.

Le noyau sélectionne un module, construit un contexte minimal, vérifie permissions et politique de données, puis l'invoque selon une interface versionnée. Une proposition d'action reste descriptive jusqu'à autorisation du noyau.

## Inspiration Linux et limites

L'inspiration porte sur le noyau minimal, les interfaces et l'extensibilité. Les modules sont des unités de capacités et de connaissances au niveau produit. Les modules déclaratifs sont des données validées; tout module exécutable communique avec le noyau par le protocole versionné et tourne dans un processus worker distinct. La sandbox au niveau du système d'exploitation doit être sélectionnée et vérifiée avant d'exécuter du code non fiable.
