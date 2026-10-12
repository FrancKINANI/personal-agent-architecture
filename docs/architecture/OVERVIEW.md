# Vue d'architecture

## Résumé

L'agent est personnel et repose sur un noyau central. Les transports de conversation, fournisseurs de modèles et capacités métier sont remplaçables. Le noyau contrôle les frontières de confiance sans absorber les connaissances spécialisées.

```mermaid
flowchart TB
  U[Utilisateur] --> UI[Adaptateurs de communication]
  UI --> K[Noyau central]
  K <--> P[Politique de données et routage]
  K <--> O[Orchestrateur et état des workflows]
  K --> A[Registre des approbations]
  K --> L[Journal d'audit]
  O --> M[Registre des modules]
  M --> M1[Connaissances de domaine]
  M --> M2[Outils]
  M --> M3[Procédures]
  M --> M4[Tests et évaluations]
  O --> R[Adaptateurs de modèles]
  M --> E[Services externes via capacités autorisées]
  A --> U
```

## Chemin d'une demande

1. Un adaptateur normalise le message et la session.
2. Le noyau classe le contexte et applique la politique de données.
3. L'orchestrateur sélectionne les modules compatibles et routes de modèles autorisées.
4. La préparation peut inclure des appels en lecture ou un bac à sable.
5. Une action externe ou irréversible est présentée comme proposition avec cible, portée et conséquences.
6. Le noyau vérifie l'approbation liée exactement à cette proposition avant exécution.
7. Résultat, routage et approbation sont journalisés; le workflow persiste son état.

## Déploiement futur

La haute disponibilité et la redondance restent des objectifs à plus long terme; elles ne font pas partie du profil mono-instance initial défini dans [ADR 0005](../adr/0005-initial-implementation-profile.md). Le fournisseur/région d'hébergement, le chiffrement, la sauvegarde et la reprise restent à configurer avant déploiement. Toute évolution vers plusieurs nœuds doit préserver la cohérence des approbations et journaux.

Ce diagramme n'impose ni langage, framework, fournisseur de modèle, VPS, base de données ou protocole de plugin. Il ne permet aucune action sans supervision.
