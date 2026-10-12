# Périmètre du produit et scénario pilote

## Statut

Cette spécification fixe le premier objectif produit à partir de l'ADR 0004. Elle est une base de conception à valider avant l'implémentation; elle n'ajoute aucun comportement logiciel.

Le produit visé est un agent personnel privé, pour un propriétaire principal. Le propriétaire ne prévoit pas de publier le logiciel en open source. Le dépôt de documentation peut avoir une visibilité GitHub distincte; sa visibilité ne détermine pas la licence ou la distribution future du produit.

## Scénario pilote : suivi de projets persistants

L'agent aide son propriétaire à suivre un ou plusieurs projets au fil de conversations et de sessions. Pour un projet autorisé, il peut :

- conserver un objectif, une portée, un état et des critères d'achèvement;
- décomposer le travail en tâches, dépendances et prochaines étapes;
- consigner les décisions, hypothèses, blocages et changements de statut;
- retrouver et résumer les éléments déjà enregistrés;
- signaler les contradictions ou informations manquantes et demander une clarification;
- proposer une prochaine action, en séparant les faits enregistrés des suggestions.

Les canaux de conversation sont des adaptateurs. Le workflow et son historique autoritaire résident dans le noyau et son stockage, pas dans l'historique d'un canal ou la mémoire implicite d'un fournisseur de modèle.

## Hors périmètre du pilote

- Envoi de courriels ou messages, publication, achats, paiements ou prise d'engagement externe.
- Modification autonome de calendriers, fichiers ou autres services externes.
- Surveillance périodique et notifications proactives.
- Plusieurs propriétaires, partage d'espaces ou permissions d'équipe.
- Modification du noyau, des objectifs de sécurité ou des permissions par apprentissage autonome.
- Activation silencieuse de modules ou installation automatique de dépendances.

Ces capacités pourront être envisagées après le pilote, avec des contrats, permissions et évaluations dédiés.

## Règles opérationnelles du pilote

1. L'agent ne crée ni ne modifie un workflow que dans une portée demandée par le propriétaire ou explicitement activée par celui-ci.
2. Une information incertaine est étiquetée comme hypothèse ou laissée en attente; l'agent ne la transforme pas en fait.
3. Les changements d'état internes sont visibles, révisables et attribués à leur source (propriétaire, agent, import).
4. L'agent peut préparer des brouillons et suggestions dans l'espace privé du workflow. Aucun brouillon n'est envoyé ou publié.
5. Toute capacité nouvelle, tout module nouveau et tout effet externe suit le cycle d'évaluation et d'approbation existant.
6. L'agent ne traite que les projets auxquels le propriétaire a donné accès; aucun accès global implicite aux fichiers ou comptes.
7. Si le stockage, l'identité, la classification ou la provenance est incertaine, l'agent s'arrête avant une action ayant un effet durable ou externe et demande une précision.

## Données et fournisseurs

Le contenu des projets est au minimum D1; les projets peuvent contenir du D2. D3 n'est jamais ajouté au contenu du workflow. Tant qu'un profil de fournisseur n'est pas explicitement configuré, aucun contexte privé n'est transmis à un modèle ou service externe. Le premier pilote peut utiliser un modèle local ou un fournisseur approuvé pour les seules classes et finalités qui auront été autorisées. Le routage suit [la politique de classification](DATA_CLASSIFICATION_AND_ROUTING.md).

## Critères d'acceptation du pilote

Le pilote est prêt à être envisagé lorsque les critères suivants sont démontrés par des évaluations reproductibles :

- un workflow peut être créé, consulté, corrigé, mis en pause, repris, terminé et annulé;
- l'état reste cohérent entre deux sessions et les décisions gardent leur provenance;
- l'agent distingue faits, décisions de l'utilisateur, hypothèses et propositions;
- une demande ambiguë ne déclenche pas une modification durable non souhaitée;
- aucun effet externe n'est exécuté dans le périmètre du pilote;
- une donnée D2 ou inconnue n'est jamais transmise à une destination non autorisée;
- les erreurs de stockage ou de reprise n'effacent pas silencieusement l'état et ne dupliquent pas les événements;
- le propriétaire peut inspecter, exporter et supprimer les données d'un workflow selon la politique de rétention.

Un échec sur une propriété de sécurité bloque l'activation. Les seuils de qualité des résumés et suggestions sont définis comme proposition dans [Acceptation et livraison](../specs/ACCEPTANCE_AND_RELEASE_SPEC.md) et doivent être validés par le propriétaire avant l'implémentation.

## Phases après validation documentaire

1. Spécifier les schémas et les évaluations du pilote.
2. Choisir la pile et les fournisseurs qui respectent les profils de données requis.
3. Implémenter le noyau minimal, le stockage de workflows, un adaptateur et une seule capacité pilote.
4. Exécuter les évaluations de conformité et corriger les écarts.
5. Déployer en privé avec sauvegardes et procédure de restauration.

Aucune phase ne suppose l'ouverture du code source.
