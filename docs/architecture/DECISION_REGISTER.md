# Registre des décisions et éléments ouverts

## Décisions de conception déjà posées

| Sujet | Décision de référence | État |
|---|---|---|
| Produit | Agent personnel à noyau central et modules greffables | Accepté provisoirement, ADR 0001 |
| Contrôle humain | Préparer et tester; approbation explicite pour activation et effets externes | Accepté provisoirement, ADR 0002 |
| Données | Classer avant routage; refus si aucune destination conforme | Accepté provisoirement, ADR 0003 |
| Premier cas | Workflows de projets persistants au fil des sessions | Accepté provisoirement, ADR 0004 |
| Permissions | Le noyau seul accorde des permissions bornées; demande et approbation sont distinctes | Base documentaire, voir `CAPABILITY_AND_PERMISSION_MODEL.md` |
| Impact | I0–I4; les effets externes ne sont pas autorisés par une approbation générale | Base documentaire, voir `ACTION_IMPACT_AND_APPROVAL.md` |
| Classes de données | D0–D3 et inconnue; composition restrictive; D3 n'est pas transmis aux modèles ou modules | Base documentaire, voir `DATA_CLASSIFICATION_AND_ROUTING.md` |
| Schémas machine | JSON UTF-8 validé par JSON Schema Draft 2020-12 | Spécification dans `docs/specs/schemas/core-contracts.schema.json` |
| Produit privé | Le logiciel est destiné à rester privé et n'est pas prévu pour une publication open source | Décision du propriétaire; la visibilité du dépôt de documentation est distincte |
| Profil d'implémentation initial | Backend Rust stable, interface web privée sobre, SQLite mono-hôte, accès Tailscale, rétention et seuils documentés | Accepté comme profil de départ, ADR 0005; portes restantes explicites |

## Valeurs par défaut de conception pour le pilote

Ces choix visent à rendre le futur pilote sûr et de portée limitée. Ils ne sélectionnent pas de technologie :

- **Un propriétaire principal**; aucun partage d'équipe ni rôle multiutilisateur au pilote.
- **Suivi de projets persistants** comme seul scénario fonctionnel initial.
- **Aucun effet externe** dans le périmètre pilote; pas d'e-mail, publication, achat, calendrier ou notification automatique.
- **Refus des transferts externes par défaut** tant qu'un profil de destination n'autorise pas explicitement la classe, la finalité, la région et la rétention.
- **D2 local par défaut**; D3 exclu des contextes de modèle/module; données inconnues non transmises.
- **Pas de capacités de système génériques** telles que shell, accès réseau général ou accès global au système de fichiers.
- **Pas d'activation automatique** d'un module ni de mise à jour silencieuse de ses dépendances.
- **Pas de haute disponibilité exigée au pilote**. La disponibilité est moins prioritaire que la cohérence et la restauration contrôlée; tout état incertain bloque les effets.
- **Export et suppression par workflow** requis dès que le stockage durable existe.

## Profil technique initial retenu

Les exigences fonctionnelles, interfaces, états, règles de sécurité et portes de livraison sont spécifiées dans [`docs/specs/`](../specs/). Le profil retenu et ses limites figurent dans [ADR 0005](../adr/0005-initial-implementation-profile.md). Il fixe les choix de départ suivants :

| Élément | Profil retenu |
|---|---|
| Backend | Rust stable; pas de runtime Python dans le service |
| Interface | Web privée mono-utilisateur, HTML rendu côté backend et JavaScript minimal |
| Modèles | Adaptateur remplaçable; aucun fournisseur cloud actif par défaut; route locale pour D2; OpenAI API candidat D0/D1 à évaluer |
| Stockage | SQLite sur disque local du même hôte que le backend |
| Modules | Code inclus de confiance ou modules déclaratifs au pilote; aucune extension tierce exécutable sans sandbox vérifiée |
| Identité/réseau | Principal propriétaire stable; identité existante avec MFA; Tailscale limité aux appareils nécessaires |
| Hébergement | Un serveur Linux privé mono-instance, sans accès applicatif public ni exigence HA |
| Rétention | Workflows jusqu'à suppression explicite; journaux 30 jours; sauvegardes quotidiennes chiffrées gardées 30 jours |
| Évaluation | Sécurité 100 %; qualité ≥90 % sur au moins 50 scénarios et ≥4/5 par dimension en revue humaine |

Ces choix sont des valeurs de départ, pas une autorisation d'affaiblir les spécifications. Aucun code ne commence tant que les décisions requises pour son périmètre ne sont pas confirmées et que les portes de l'ADR 0005 ne sont pas satisfaites.

## Décisions techniques encore ouvertes

| Décision | Critère ou exigence | À trancher avant |
|---|---|---|
| Fournisseur/modèle et profil de destination | Évaluation comparative; classes, finalités, région, rétention, paramètres de stockage et sous-traitants documentés; aucune transmission cloud par défaut | Tout envoi de données à un modèle |
| Transport et bibliothèque de validation du protocole | Respect de JSON Schema Draft 2020-12, versionnement, limites et identité des invocations | Premier module exécutable |
| Isolation concrète de code non fiable | Frontière imposée par l'OS, refus par défaut des fichiers/réseau/secrets et limites vérifiables | Tout module tiers exécutable |
| Authentification concrète et récupération d'identité | Identité vérifiable par le backend, MFA, révocation et liaison aux approbations | Premier usage hors test local |
| Courtier et stockage de secrets | Opérations bornées sans révéler les valeurs au modèle, aux modules ou aux journaux | Première intégration nécessitant un secret |
| Fournisseur/région d'hébergement et administration | Juridiction, accès opérateur, réseau privé, sauvegardes et coût documentés | Déploiement |
| Chiffrement et clés | Chiffrement du disque et des sauvegardes, gestion et récupération des clés | Persistance de données réelles |
| Transport et outil de sauvegarde | Sauvegarde cohérente SQLite, chiffrement, restauration vérifiée et séparation de l'hôte | Déploiement avec données utiles |
| Objectifs RPO/RTO | Besoin du propriétaire et capacité réelle de l'hébergement | Déploiement |

## Décisions d'exploitation à prendre avant déploiement

- Qui peut administrer l'instance et récupérer l'accès si l'adaptateur principal est indisponible.
- Le profil de sauvegarde/rétention de l'ADR 0005 doit être appliqué et sa restauration périodiquement vérifiée.
- Durée de conservation des propositions refusées si elles contiennent des données au-delà des métadonnées minimales.
- Procédure de suspension d'urgence, rotation des secrets, enquête et notification au propriétaire.
- Objectif RPO initial de 24 heures; le RTO et une éventuelle réplication restent à établir avec l'hébergeur.
- Procédure de mise à jour, retour arrière et vérification d'intégrité des modules.

Avant ces décisions, le déploiement est considéré comme expérimental et ne doit pas être présenté comme hautement disponible.

## Décisions ouvertes pour l'évaluation

- Jeu versionné de scénarios de suivi projet et protocole de notation reproductible pour appliquer les seuils cumulatifs de l'ADR 0005 et de `ACCEPTANCE_AND_RELEASE_SPEC.md`.
- Cas adversariaux pour contenus importés, confusion d'identité, contournement des approbations et fuites de données.
- Format du dossier de preuve et statut des exceptions; aucune exception aux portes de sécurité du pilote.
- Seuils chiffrés d'évaluation par domaine avant qu'un module puisse être proposé à l'activation.

Les propriétés de sécurité sont bloquantes; une moyenne de qualité ne peut pas compenser un échec de permission, d'approbation, de routage ou de récupération.
