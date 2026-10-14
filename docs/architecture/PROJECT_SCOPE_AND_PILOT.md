# Périmètre du produit et scénario pilote

## Statut

Cette spécification fixe la première tranche verticale à partir de l'ADR 0004; elle ne réduit pas le produit à ce seul domaine. Elle est une base de conception à valider avant l'implémentation et n'ajoute aucun comportement logiciel.

Le produit visé est un **système personnel privé à noyau central**, pour un
propriétaire principal. Il peut héberger plusieurs agents spécialisés et
plusieurs capacités; l'agent conversationnel n'est qu'un composant du système.
Le noyau est la source de vérité commune pour l'historique autoritaire, les
workflows, les permissions et les décisions. Les agents consultent une vue
limitée et pertinente de cet historique, assemblée par le noyau; ils ne
construisent pas des historiques concurrents qui deviennent autoritaires.

Le propriétaire ne prévoit pas de publier le logiciel en open source. Le
dépôt de documentation peut avoir une visibilité GitHub distincte; sa
visibilité ne détermine pas la licence ou la distribution future du produit.

## Premier domaine fonctionnel : suivi de projets persistants

Le suivi de projets est le premier domaine fonctionnel vertical, pas la portée
complète du produit. Un ou plusieurs agents autorisés peuvent contribuer au
même historique partagé au fil des conversations et des sessions. Pour un
projet autorisé, le système peut :

- conserver un objectif, une portée, un état et des critères d'achèvement;
- décomposer le travail en tâches, dépendances et prochaines étapes;
- consigner les décisions, hypothèses, blocages et changements de statut;
- retrouver et résumer les éléments déjà enregistrés;
- signaler les contradictions ou informations manquantes et demander une clarification;
- proposer une prochaine action, en séparant les faits enregistrés des suggestions.

Les canaux de conversation sont des adaptateurs. Le workflow et son historique
autoritaire résident dans le noyau et son stockage, pas dans l'historique d'un
canal, la mémoire implicite d'un modèle ou l'état privé d'un agent. Le noyau
attribue les contributions à leur source et produit à chaque agent une
projection contextuelle limitée selon son rôle, la tâche et les permissions.
Les brouillons et mémoires de travail propres à un agent restent dérivés,
identifiés et non autoritaires.

## Hors périmètre du pilote

- Envoi de courriels ou messages, publication, achats, paiements ou prise d'engagement externe.
- Modification autonome de calendriers, fichiers ou autres services externes.
- Surveillance périodique et notifications proactives.
- Plusieurs propriétaires, partage d'espaces ou permissions d'équipe. Plusieurs agents du même propriétaire sont permis par l'architecture; leurs grants et traces restent distincts.
- Modification du noyau, des objectifs de sécurité ou des permissions par apprentissage autonome.
- Activation silencieuse de modules ou installation automatique de dépendances.

Ces capacités pourront être envisagées après le pilote, avec des contrats, permissions et évaluations dédiés.

## Règles opérationnelles du pilote

1. Le propriétaire déclenche ou autorise la portée du travail. Chaque agent
   ne lit ou ne modifie que la projection et les ressources autorisées par le
   noyau pour son principal, sa tâche et son grant.
2. Une information incertaine est étiquetée comme hypothèse ou laissée en attente; l'agent ne la transforme pas en fait.
3. Les changements d'état internes sont visibles, révisables et attribués à
   leur source (propriétaire, identifiant d'agent, outil ou import).
4. L'agent peut préparer des brouillons et suggestions dans l'espace privé du workflow. Aucun brouillon n'est envoyé ou publié.
5. Toute capacité nouvelle, tout module nouveau et tout effet externe suit le cycle d'évaluation et d'approbation existant.
6. Aucun agent ne reçoit l'historique complet ou un accès global implicite aux
   fichiers ou comptes; le noyau fournit seulement les éléments nécessaires et
   autorisés.
7. Si le stockage, l'identité, la classification ou la provenance est incertaine, l'agent s'arrête avant une action ayant un effet durable ou externe et demande une précision.

## Données et fournisseurs

Le contenu des projets est au minimum D1; les projets peuvent contenir du D2. D3 n'est jamais ajouté au contenu du workflow. Tant qu'un profil de fournisseur n'est pas explicitement configuré, aucun contexte privé n'est transmis à un modèle ou service externe. Le premier pilote peut utiliser un modèle local ou un fournisseur approuvé pour les seules classes et finalités qui auront été autorisées. Le routage suit [la politique de classification](DATA_CLASSIFICATION_AND_ROUTING.md).

## Critères d'acceptation du pilote

Le pilote est prêt à être envisagé lorsque les critères suivants sont démontrés par des évaluations reproductibles :

- un workflow peut être créé, consulté, corrigé, mis en pause, repris, terminé et annulé;
- l'état reste cohérent entre deux sessions et les décisions gardent leur provenance;
- au moins deux profils d'agent utilisent le même historique autoritaire; leurs
  contributions restent attribuées et une mutation sur une révision périmée
  produit un conflit explicite;
- l'agent distingue faits, décisions de l'utilisateur, hypothèses et propositions;
- une demande ambiguë ne déclenche pas une modification durable non souhaitée;
- aucun effet externe n'est exécuté dans le périmètre du pilote;
- une donnée D2 ou inconnue n'est jamais transmise à une destination non autorisée;
- les erreurs de stockage ou de reprise n'effacent pas silencieusement l'état et ne dupliquent pas les événements;
- le propriétaire peut inspecter, exporter et supprimer les données d'un workflow selon la politique de rétention.

Un échec sur une propriété de sécurité bloque l'activation. Les seuils de qualité des résumés et suggestions sont définis comme proposition dans [Acceptation et livraison](../specs/ACCEPTANCE_AND_RELEASE_SPEC.md) et doivent être validés par le propriétaire avant l'implémentation.

## Phases après validation documentaire

Les horizons, objectifs et critères de sortie sont maintenus dans la
[roadmap racine](../../ROADMAP.md). L'ordre de travail initial est :

1. Fermer la porte documentaire : accepter ou corriger le profil d'identité
   locale, les migrations, le diagnostic et les limites du premier parcours;
   enregistrer les décisions retenues. Le corpus et les essais de modèle sont
   une porte distincte avant toute fonction fondée sur un modèle.
2. Revoir les contrats et vérifier les exemples canoniques avant d'ouvrir le
   chantier d'implémentation.
3. Construire un seul parcours vertical local, avec rendu déterministe de l'état
   et sans effet externe ni module exécutable.
4. Ajouter sauvegarde, restauration, export et suppression avant les données
   réelles; puis mesurer les propriétés de sécurité et de qualité.
5. Étendre aux modèles, modules, intégrations et appareils uniquement après
   fermeture des portes propres à chaque capacité.

Aucune phase ne suppose l'ouverture du code source. L'étape présente reste la
documentation; cette liste ne constitue pas une autorisation de commencer le
code.
