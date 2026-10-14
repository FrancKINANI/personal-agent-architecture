# Feuille de route des ADR

Les ADR consignent des décisions durables et leurs compromis. Les
spécifications décrivent le comportement normatif; les ADR ne les remplacent
pas. Un ADR n'est créé que lorsqu'un choix est mûr ou doit bloquer une étape.
Les numéros ci-dessous sont des emplacements proposés, pas des décisions déjà
acceptées. Un ADR peut être reporté si le besoin correspondant n'est pas
encore réel.

## Décisions existantes

Les ADR 0001–0005 établissent le noyau et les modules greffables, les portes
d'approbation, le routage des données, les workflows persistants et le profil
de départ local. La présente feuille de route précise les décisions agentiques
et de cycle de vie qui manquent; elle ne change pas ces ADR.

## Prochains ADR proposés

| Ordre | ADR proposé | Décision à prendre | À fermer avant |
|---|---|---|---|
| 0006 | Autorité du noyau, runtime agentique et délégation | Séparer agent, modèle, harness et plugin; fixer l'identité/version des agents, l'historique autoritaire partagé et ses projections, les limites d'autonomie, budgets, délégations et points de validation du noyau | Toute boucle qui laisse un modèle demander des outils ou exécuter une tâche longue |
| 0007 | Paquets de capacités et cycle de vie des plugins | Définir types de composants, manifeste, provenance, compatibilité, activation, suspension, retrait et retour arrière | Premier registre/installation de plugins au-delà des données intégrées au binaire |
| 0008 | Courtier de capacités et exécution isolée | Fixer les grants liés à invocation, limites d'accès, worker OS, secrets, réseau, ressources et révocation | Premier plugin exécutable, connecteur doté d'identifiants ou effet externe |
| 0009 | Routage des modèles, replis et seuils de qualité | Choisir la politique de sélection par tâche/classe, la gestion des versions/erreurs, les règles de repli et les portes d'évaluation/coût | Premier modèle capable d'influencer un workflow ou de demander un outil |
| 0010 | Protocoles d'interopérabilité des outils et agents | Décider où adopter des standards externes, et comment les traduire vers les contrats et permissions du noyau | Première intégration externe ou délégation à un agent distant |
| 0011 | Évaluation continue, observabilité et promotion | Fixer le dossier de preuve, les évaluations en prépromotion, les signaux runtime, les seuils de suspension, la régression et le rollback | Premier pilote utilisant des capacités évolutives ou une route de modèle |

Le stockage est déjà cadré dans ADR 0005 et les spécifications de persistance.
Ne pas créer un ADR de moteur supplémentaire avant un besoin mesuré de
remplacement. Si un nouveau moteur est nécessaire, amender ADR 0005 ou rédiger
un ADR ciblé sur la migration et les garanties opérationnelles.

## Ordre de dépendance

1. Fermer la définition et l'autorité du runtime (0006) avant de décider qui
   peut demander quelles capacités.
2. Définir l'identité/version/provenance des paquets (0007), puis leurs
   conditions d'exécution et grants (0008).
3. Définir la politique de modèle et d'évaluation (0009) avant d'activer un
   candidat ou d'affirmer qu'il est suffisamment capable.
4. Évaluer MCP, A2A ou un autre standard comme **adaptateur de frontière** dans
   l'ADR 0010. Aucun protocole d'interopérabilité ne devient la source de vérité
   des permissions, de l'état ou de l'identité interne.
5. Fermer l'observabilité/promotion (0011) avant d'étendre les capacités en
   production privée.

Les numéros n'imposent pas de commencer par écrire tous les ADR. Les invariants
peuvent être spécifiés maintenant; les choix de transport, framework,
fournisseur et sandbox concret restent associés à la feature et à l'hôte
réels.

## Règles de tenue

- Les ADR 0001–0005 restent la base acceptée; toute évolution met à jour le
  registre, les contrats normatifs et la roadmap concernée.
- Un ADR indique le statut (`Proposé`, `Accepté`, `Remplacé` ou `Rejeté`), le
  contexte, les options considérées, la décision, les conséquences, les
  contrôles et le déclencheur de réexamen.
- Ne pas créer un ADR pour chaque plugin, modèle ou fournisseur. Ces versions
  relèvent de manifests, profils et dossiers d'évaluation; l'ADR traite du
  mécanisme commun et des invariants.
- Toute décision qui augmente l'autorité d'un composant, la classe de données
  sortante ou le niveau d'autonomie exige une revue explicite du threat model
  et de la politique d'approbation.

## Documents associés

- [Noyau, agents et capacités greffables](CORE_AND_MODULES.md)
- [Runtime agentique et harness](AGENT_RUNTIME_AND_HARNESS.md)
- [Registre des décisions](DECISION_REGISTER.md)
- [Limites et questions ouvertes](LIMITATIONS_AND_OPEN_QUESTIONS.md)
- [Roadmap produit](../../ROADMAP.md)
