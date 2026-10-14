# Vue d'architecture

## Résumé

L'agent est personnel et repose sur un noyau central. Les transports de conversation, fournisseurs de modèles et capacités métier sont remplaçables. Le noyau contrôle les frontières de confiance sans absorber les connaissances spécialisées.

```mermaid
flowchart TB
  U[Propriétaire] --> UI[Canaux et interfaces]
  UI --> K[Noyau de confiance\nidentité · politique · état · autorisations]
  K <--> S[Adaptateurs de stockage\nétat et événements autoritaires]
  K <--> P[Classification et politique de données]
  K <--> A[Approbations et audit]
  K --> H[Harness / runtime agentique\nbudgets · échéances · reprises · arrêt]
  H --> R[Adaptateurs de modèles]
  R --> H
  H -->|proposition d'outil ou de mutation| K
  K -->|grant d'invocation limité| W[Workers de capacités isolés]
  W -->|résultat non fiable avec provenance| K
  W --> X[Connecteurs vers services externes\nsi autorisés]
  K --> E[Évaluations et monitoring]
  E -->|suspension / rollback| K
  A --> U
```

## Chemin d'une demande

1. Un adaptateur de canal normalise la demande et la session; il ne détient
   ni l'identité de confiance ni l'état durable.
2. Le noyau charge l'état autoritaire, établit le principal, la portée et la
   classe de données, puis applique la politique.
3. Le noyau choisit une procédure ou un profil d'agent et accorde au harness
   un contexte minimal, une route de modèle et un budget bornés.
4. Le harness sollicite le modèle. Toute sortie, y compris une demande d'outil,
   est une proposition non fiable.
5. Le noyau valide indépendamment chaque opération demandée. Si elle est
   autorisée, un worker reçoit un grant limité et uniquement les données
   nécessaires.
6. Le résultat du worker revient avec sa provenance; le noyau valide les
   données et la transition avant une nouvelle étape ou toute présentation.
7. Les actions qui l'exigent sont liées à une approbation exacte. État,
   événements et décision sont persistés selon la transaction définie.
8. Les budgets, délais, évaluations et signaux opérationnels peuvent arrêter
   ou suspendre le runtime; ils ne délèguent jamais sa politique au modèle.

Le terme « plugin » désigne un paquet de capacités; « agent » désigne un
profil de travail exécuté par le harness. Un agent peut utiliser plusieurs
plugins, mais il n'obtient pas leurs droits par simple présence dans le
registre. Voir [Noyau, agents et capacités](CORE_AND_MODULES.md) et
[Runtime et harness](AGENT_RUNTIME_AND_HARNESS.md).

## Évolution sur 1, 5 et 10 ans

Le déploiement immédiat est volontairement local sur le portable du propriétaire;
ce n'est pas la limite de l'architecture. Les contrats versionnés, les
adaptateurs remplaçables, les migrations et les exports portables préservent la
possibilité d'utiliser du matériel plus puissant ou de nouveaux canaux au fil
du temps. Ils ne rendent pas automatiquement la synchronisation ou le
multi-appareil sûrs : ces fonctions demanderont leurs propres décisions de
cohérence, identité, chiffrement et résolution de conflits.

La [roadmap](../../ROADMAP.md) fixe les horizons et portes d'évolution; la
[feuille de route des ADR](ADR_ROADMAP.md) ordonne les décisions d'architecture
à prendre avant chaque nouvelle frontière. Aucune
haute disponibilité, redondance, synchronisation ou infrastructure cloud n'est
requise au premier pilote. Toute évolution vers plusieurs nœuds devra préserver
la cohérence des approbations, événements, révocations et reprises.

Ce diagramme n'impose ni framework, fournisseur de modèle, VPS, base de données
à long terme ou protocole de plugin propriétaire. Il ne permet aucune action
sans supervision.
