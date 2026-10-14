# Runtime agentique et harness

**Statut :** cadre d'architecture à préciser avant l'activation d'agents
exécutables. Ce document ne sélectionne ni framework ni protocole externe.

## Définitions

- **Modèle** : composant probabiliste qui produit du texte, des données
  structurées ou des propositions d'appel d'outil.
- **Agent** : politique de travail composée d'un objectif limité, d'un rôle,
  d'instructions, d'une stratégie, de critères d'arrêt et d'un ensemble de
  capacités candidates. Un agent n'est ni une identité humaine ni une autorité
  de sécurité.
- **Harness/runtime** : boucle d'exécution qui prépare le contexte, appelle un
  modèle, valide ses sorties, demande les capacités nécessaires, applique les
  budgets et gère la reprise, l'annulation et l'arrêt.
- **Plugin** : paquet versionné qui peut fournir des connaissances,
  procédures, outils, agents spécialisés et évaluations. Un plugin peut être
  déclaratif ou inclure un worker exécutable.
- **Noyau** : autorité qui vérifie les demandes du runtime, émet les capacités
  bornées, applique la politique et enregistre les changements autorisés.

## Séquence d'une boucle

1. Le noyau identifie le propriétaire, l'agent, le workflow, la classe de données et
   les contraintes de la tâche.
2. Il sélectionne un agent et une route de modèle compatibles, puis construit
   un contexte minimal avec les sources et leur niveau de confiance.
3. Le harness envoie ce contexte au modèle avec les outils disponibles pour
   cette invocation seulement.
4. Une sortie de modèle est traitée comme une proposition non fiable. Le
   harness vérifie le format, l'identifiant de tâche, la taille, l'échéance et
   le nombre d'étapes.
5. Toute demande d'outil ou mutation revient au noyau. Le noyau revérifie les
   grants, les arguments, les gardes d'état, l'impact et l'approbation avant
   chaque effet.
6. Le résultat de l'outil est marqué avec sa provenance et n'est pas élevé au
   rang d'instruction de confiance. Le noyau peut réduire ou refuser sa
   réutilisation dans le contexte.
7. Le harness continue dans les limites de budget, demande une clarification,
   remet une proposition à l'utilisateur ou termine la tâche.
8. Le noyau enregistre les événements autoritaires et les mesures
   opérationnelles avec une politique de rétention et de minimisation.

## Limites obligatoires

Chaque exécution reçoit au minimum une identité d'invocation, un workflow
portée, une classe de données maximale, une liste de capacités autorisées, un
deadline, un budget d'étapes, un budget d'appels et des limites de ressources.
Les capacités sont émises par le noyau, expirent, peuvent être révoquées et ne
sont pas transmissibles sauf délégation explicite. Les reprises sont bornées
et ne rejouent pas un effet non idempotent sans réconciliation.

Une hiérarchie d'agents ne crée pas de hiérarchie d'autorité. Un agent parent
peut demander une délégation pour une tâche enfant; le noyau calcule
l'intersection des droits du parent, de l'enfant et de la tâche. L'enfant ne
peut pas créer un autre agent, élargir le périmètre ou conserver un droit après
expiration. Les communications interagents portent l'identité des participants,
la tâche, la provenance, la portée et le statut de confiance.

Les limites s'appliquent au niveau du runtime ou de l'OS, pas uniquement par
consigne au modèle. Un agent bloqué, incohérent, sans progrès ou hors budget est
arrêté proprement. Un état incertain bloque les actions suivantes qui
dépendraient du résultat.

## Évaluation et surveillance

Évaluer le système agentique complet, pas seulement le modèle : harness,
prompt/configuration, outils, données récupérées, permissions, runtime,
stockage et interaction humaine. Séparer au moins :

- conformité déterministe des contrats, permissions, transitions, budgets et
  invariants de sécurité;
- performance de tâche sur des scénarios versionnés, avec répétitions pour les
  sorties non déterministes;
- scénarios adversariaux de prompt injection, mémoire empoisonnée, résultats
  d'outils malveillants, confusion de principal, délégation excessive et
  épuisement de ressources;
- métriques opérationnelles comme étapes par tâche, appels par outil, délais,
  refus, reprises, coûts, interventions et annulations.

Le monitoring détecte les régressions et déclenche l'arrêt ou la suspension;
il ne transforme pas une exécution réussie en preuve de sécurité. Les
événements d'effet et les décisions sont auditables; la conservation du texte
brut, des prompts et du raisonnement est minimale et soumise à la politique de
données. Un évaluateur fondé sur un modèle peut aider à trier, mais ne remplace
pas les assertions déterministes ni la revue humaine pour les seuils qui
l'exigent.

## Évolution prévue

- **Premier socle :** le modèle de données et le noyau prennent en charge
  plusieurs profils d'agent sur un historique autoritaire partagé. Le premier
  parcours peut exécuter un profil à la fois et rester soumis à la revue du
  propriétaire; aucune délégation autonome ni action externe.
- **Étape suivante :** workers isolés, tâches longues récupérables, plusieurs
  profils de modèles et de capacités, et délégations entre agents limitées par
  le noyau, avec budgets et évaluations propres à chaque composition.
- **Horizon long :** agents multimodaux, appareils et agents distants peuvent
  être ajoutés si nécessaire. Le noyau conserve une politique d'autorisation
  vérifiable et une histoire faisant autorité; la cohérence multi-appareil,
  l'identité, la révocation, la provenance et la reprise reçoivent leurs
  propres contrats.

Ce sont des directions de conception, pas des prédictions sur un modèle, un
framework ou un protocole qui dominera. Toute capacité nouvelle doit apporter
un bénéfice mesuré et rester révocable sans rendre les données autoritaires
inaccessibles.

## Décisions associées

L'ordre des décisions durables et les critères de création des ADR sont dans
[la feuille de route des ADR](ADR_ROADMAP.md). Les contrats de module et
d'approbation continuent de définir les invariants normatifs.
