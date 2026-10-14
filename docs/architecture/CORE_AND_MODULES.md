# Noyau, agents et capacités greffables

## But

Permettre au système d'acquérir de nouveaux domaines en ajoutant des capacités
indépendantes, tout en gardant dans un noyau restreint la cohérence, la
sécurité et le contrôle du propriétaire. Le noyau est le centre d'autorité et
d'orchestration; les agents, modèles et plugins sont des participants non
privilégiés.

## Responsabilités du noyau

Le noyau est la source de vérité pour l'identité, les permissions, les
workflows et leurs événements, la politique de données, les approbations, les
limites d'exécution, l'arrêt d'urgence et l'audit. Il décide si un appel,
changement d'état ou effet est autorisé. Il valide le résultat et l'enregistre.

Le noyau ne contient pas les connaissances détaillées de chaque domaine, les
modèles, les interfaces de conversation ni les implémentations propres aux
services externes. Il peut rester une autorité logique unique tout en étant
organisé en composants internes bien séparés. Le découper en services ou en
nœuds est une évolution d'exploitation, pas une condition de l'architecture.

## Modules

Dans les contrats actuels, `module` est le terme machine historique pour un
plugin/capability package. L'architecture distingue désormais ce paquet des
profils d'agent et composants qu'il contient; les contrats seront alignés à
l'étape prévue par [la feuille de route des ADR](ADR_ROADMAP.md).

Un plugin est un **paquet versionné** de composants déclaratifs et, lorsque
c'est nécessaire, de workers exécutables. Le paquet peut contenir plusieurs
types de composants, mais chaque composant déclare séparément son contrat,
sa provenance, ses dépendances, ses données, ses capacités demandées, ses
évaluations et sa compatibilité.

Types de composants à distinguer dans les contrats :

- **Connaissances et mémoire de domaine** : données, sources, règles et
  références; aucune exécution implicite.
- **Procédures et workflows** : étapes déclaratives, gardes et résultats
  attendus; le noyau vérifie les transitions et autorisations.
- **Outils et connecteurs** : opérations bornées; toute lecture ou écriture
  passe par le courtier de capacités du noyau.
- **Agents spécialisés** : configuration de rôle, objectifs limités,
  instructions, outils autorisés et critères d'arrêt; l'agent n'est pas un
  nouveau noyau et ne détient pas d'autorité implicite.
- **Évaluations** : corpus, scénarios adversariaux, seuils et preuves liés à la
  version exacte des autres composants.

Un plugin peut composer ces éléments, mais le paquet ne reçoit pas une
permission globale. Le manifeste décrit une demande; le noyau calcule les
permissions réellement accordées pour une invocation donnée.

## Runtime agentique et harness

Le runtime/harness est l'enveloppe contrôlée qui exécute une boucle agentique :
construire le contexte autorisé, appeler un modèle, interpréter une proposition,
appeler une capacité accordée, traiter son résultat et décider de continuer,
demander une clarification ou s'arrêter. Il applique les limites de temps,
étapes, ressources, taille de contexte, appels, reprises et coûts.

Le modèle et la boucle agentique restent non fiables, même si leurs capacités
augmentent. Ils produisent des propositions typées. Ils n'écrivent pas dans la
base autoritaire, ne modifient pas les permissions ou la politique et ne
parlent pas directement aux plugins ou services externes. Les agents enfants
reçoivent une délégation bornée, expirante et révocable; une délégation ne peut
jamais élargir les droits de son parent.

Pour toute proposition, le noyau revérifie l'identité, la portée, la classe de
données, les gardes métier, l'approbation requise et l'état courant. Une
approbation est liée à une cible et à des paramètres précis; tout changement
de cible, de version, de données ou de portée exige une nouvelle décision.

## Frontière de confiance

Le noyau et ses composants qui valident les politiques forment la base de
calcul de confiance minimale. Les sorties de modèles, contenus importés,
résultats de plugins, mémoire récupérée et messages d'autres agents sont des
données non fiables. Une bonne réponse du modèle ou une instruction système ne
constitue jamais un contrôle de sécurité.

Les permissions sont accordées au moindre privilège et bornées par action,
ressource, workflow, classe de données, durée et limites d'usage. Le noyau
peut limiter ou refuser une opération même si un agent, un modèle ou un
connecteur la demande. Les workers exécutables sont isolés du noyau par une
frontière imposée par l'OS avant activation; si la limite ne peut être
démontrée, le worker reste désactivé.

## Invariants

1. Tout accès durable ou effet passe par le noyau et une autorisation explicite.
2. Un module ne reçoit que les données et outils transmis pour l'invocation.
3. Les modules communiquent par contrats versionnés, pas par accès aux états privés d'autres modules.
4. Le retrait d'un module ne doit pas rendre le noyau inutilisable; les workflows ouverts sont signalés.
5. L'approbation s'applique à une proposition précise, ses paramètres, son contexte et une durée limitée.
6. Canaux, modèles, stockage et fournisseurs sont remplaçables derrière des
   contrats; chaque nouvel adaptateur doit passer les vérifications de
   conformité et de migration applicables.
7. Un échec d'évaluation bloque l'activation; aucun apprentissage ne se
   promeut silencieusement.
8. Les agents ne reçoivent jamais de capacité générale « tout faire »; les
   délégations sont limitées, vérifiables et révocables.
9. Les tâches longues ont des budgets, une échéance, un état récupérable et
   une condition d'arrêt; l'épuisement d'une limite arrête l'action en sécurité.

Le noyau choisit une procédure ou un agent adapté, construit le contexte
minimal, vérifie permissions et politique de données, puis invoque le runtime
ou le worker selon une interface versionnée. Toute réponse est validée avant
d'être utilisée. Une proposition d'action reste descriptive jusqu'à
autorisation du noyau.

## Remplaçabilité avec preuve

« Brancher et remplacer » décrit une frontière d'architecture, pas une
garantie que deux fournisseurs se comportent de façon identique. Un modèle doit
être évalué de nouveau; un stockage doit préserver les transactions, les
migrations, l'export et la reprise; un plugin doit respecter le protocole et
ses limites. Les suites de conformité et de migration démontrent cette
compatibilité avant activation.

## Inspiration Linux et limites

L'inspiration porte sur le noyau minimal, les interfaces et l'extensibilité,
pas sur la reproduction de l'architecture interne de Linux. Les plugins
déclaratifs sont des données validées; tout code exécutable passe par un
worker séparé et un protocole versionné. La sandbox au niveau du système
d'exploitation doit être sélectionnée et vérifiée avant toute exécution non
fiable.
