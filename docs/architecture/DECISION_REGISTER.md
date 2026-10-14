# Registre des décisions et éléments ouverts

## Décisions de conception déjà posées

| Sujet | Décision de référence | État |
|---|---|---|
| Produit | Système personnel privé à noyau central et capacités greffables; plusieurs agents spécialisés partagent une source de vérité gérée par le noyau | Accepté provisoirement, ADR 0001; préciser l'identité et la délégation dans les ADR prévus |
| Modèle agentique | Le noyau possède l'historique autoritaire; chaque agent reçoit une projection bornée et chaque contribution est attribuée à son profil/version | Base documentaire dans [Core, agents et capacités](CORE_AND_MODULES.md) et [Runtime/harness](AGENT_RUNTIME_AND_HARNESS.md); ADR 0006 proposé |
| Contrôle humain | Préparer et tester; approbation explicite pour activation et effets externes | Accepté provisoirement, ADR 0002 |
| Données | Classer avant routage; refus si aucune destination conforme | Accepté provisoirement, ADR 0003 |
| Premier domaine | Suivi de projets persistant servant de première tranche verticale; le produit dépasse ce domaine et l'agent n'est qu'un composant | Accepté provisoirement, ADR 0004 |
| Permissions | Le noyau seul accorde des permissions bornées; demande et approbation sont distinctes | Base documentaire, voir `CAPABILITY_AND_PERMISSION_MODEL.md` |
| Impact | I0–I4; les effets externes ne sont pas autorisés par une approbation générale | Base documentaire, voir `ACTION_IMPACT_AND_APPROVAL.md` |
| Classes de données | D0–D3 et inconnue; composition restrictive; D3 n'est pas transmis aux modèles ou modules | Base documentaire, voir `DATA_CLASSIFICATION_AND_ROUTING.md` |
| Schémas machine | JSON UTF-8 validé par JSON Schema Draft 2020-12 | Spécification dans `docs/specs/schemas/core-contracts.schema.json` |
| Produit privé | Le logiciel est destiné à rester privé et n'est pas prévu pour une publication open source | Décision du propriétaire; la visibilité du dépôt de documentation est distincte |
| Fondations durables | Rust stable, contrats versionnés, modules exécutables hors processus, identité interne stable, données portables | Cible d'architecture, ADR 0005 |
| Profil du premier déploiement | Portable Linux actuel, interface liée à localhost, SQLite local, aucun accès distant ou serveur ajouté | ADR 0005; toute mise à l'échelle est reportée |
| Profil opérationnel recommandé | Vérifier chiffrement du disque, sauvegarde chiffrée sur support séparé, cibles RPO/RTO ≤ 24 h | Recommandation dans [`DEPLOYMENT_AND_MODEL_DECISIONS.md`](DEPLOYMENT_AND_MODEL_DECISIONS.md); support et preuves restent à établir |
| Cible à long terme | Évolution matérielle et fonctionnelle sur 1, 5 et 10 ans, sans faire du portable une limite ni ajouter de complexité sans besoin | [Roadmap](../../ROADMAP.md); synchronisation, multi-appareil et multi-utilisateur sont différés |
| Profil de première implémentation | Profil local mono-propriétaire, parcours workflow, migrations, diagnostics et portes de pilote proposés pour revue | [First implementation profile](FIRST_IMPLEMENTATION_PROFILE.md); acceptation propriétaire requise |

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

## Fondations durables et profil initial

Les exigences fonctionnelles, interfaces, états, règles de sécurité et portes de livraison sont spécifiées dans [`docs/specs/`](../specs/). [ADR 0005](../adr/0005-initial-implementation-profile.md) sépare les contrats qui doivent durer des choix opérationnels réversibles.

| Fondation d'architecture | Engagement durable |
|---|---|
| Noyau | Rust stable; logique métier et sécurité indépendantes des fournisseurs et de l'interface |
| Contrats | Protocoles versionnés; validation des messages et des capacités au noyau |
| Modules exécutables | Processus worker séparé du noyau; sandbox OS exigée avant exécution non fiable |
| Identité | Identifiant de principal interne stable, distinct du fournisseur OIDC, de l'appareil et de la session |
| Données | Archive ZIP portable versionnée, manifeste JSON, données structurées et pièces jointes vérifiées; migrations/import explicites indépendants du moteur |
| Modèles | Adaptateurs remplaçables; routage par classe/finalité/profil, sans autorité accordée au modèle |

Valeurs du premier déploiement :

| Élément | Profil retenu |
|---|---|
| Backend | Rust stable; pas de runtime Python dans le service |
| Interface | Web privée mono-utilisateur, HTML rendu côté backend et JavaScript minimal |
| Modèles | Adaptateur remplaçable; NVIDIA NIM API hébergée candidat de test sur données synthétiques uniquement; aucun modèle cloud autorisé pour données de projet |
| Stockage | SQLite sur disque local du même hôte que le backend |
| Modules | Modules déclaratifs d'abord; tout code exécutable passe par worker séparé et sandbox conforme |
| Identité/réseau | OIDC avant usage hors développement local; principal interne stable; interface locale liée à localhost |
| Hébergement | Portable Linux actuel; aucune infrastructure distante requise pour le pilote |
| Rétention | Durées configurables; départ : workflows jusqu'à suppression, journaux 30 jours, sauvegardes quotidiennes chiffrées gardées 30 jours |
| Évaluation | Sécurité 100 %; qualité ≥90 % sur au moins 50 scénarios et ≥4/5 par dimension en revue humaine |

Ces choix sont des valeurs de départ, pas une autorisation d'affaiblir les spécifications. Aucun code ne commence tant que les décisions requises pour son périmètre ne sont pas confirmées et que les portes de l'ADR 0005 ne sont pas satisfaites.

## Décisions techniques encore ouvertes

| Décision | Critère ou exigence | À trancher avant |
|---|---|---|
| Fournisseur/modèle et profil de destination | NIM hébergé pour tests synthétiques seulement; conditions et limites d'essai revérifiées; aucune donnée de projet privée transmise | Évaluation via API; tout usage avec données réelles reste bloqué |
| Validateur JSON Schema de l'implémentation Rust | Draft 2020-12, formats réellement appliqués, limites explicites et compatibilité avec les exemples canoniques | Premier code qui lit ou écrit un message de contrôle |
| Transport et encadrement de l'invocation de module | Respect de JSON Schema Draft 2020-12, versionnement, limites et identité des invocations | Premier module exécutable |
| Sandbox OS du worker | Frontière imposée par l'OS, refus par défaut des fichiers/réseau/secrets et limites vérifiables | Tout module exécutable |
| Fournisseur OIDC et récupération d'identité | Identité vérifiable par le backend, MFA, révocation et liaison aux approbations; lien immuable par couple issuer/subject | Premier usage hors test local |
| Courtier et stockage de secrets | Opérations bornées sans révéler les valeurs au modèle, aux modules ou aux journaux | Première intégration nécessitant un secret |
| Fournisseur/région d'hébergement et administration | Non applicable au pilote local; documenter région, accès opérateur, réseau, sauvegardes et coût avant toute mise à l'échelle | Déploiement distant futur |
| Chiffrement et clés | Vérifier chiffrement complet du portable et récupération; sauvegardes chiffrées côté client | Persistance de données réelles; état du portable à vérifier |
| Transport et outil de sauvegarde | restic recommandé; sauvegarde cohérente SQLite sur cible distincte, registre de suppressions propagé et restauration vérifiée | Déploiement avec données utiles; support à confirmer |
| Objectifs RPO/RTO | Cibles initiales recommandées ≤ 24 h chacune; preuve par restauration chronométrée | Déploiement |

## Décisions d'exploitation à prendre avant déploiement

- Qui peut administrer l'instance et récupérer l'accès si l'adaptateur principal est indisponible.
- Le profil de sauvegarde/rétention de l'ADR 0005 doit être appliqué; vérifier si un support séparé est disponible et chronométrer sa restauration avant données utiles.
- Durée de conservation des propositions refusées si elles contiennent des données au-delà des métadonnées minimales.
- Procédure de suspension d'urgence, rotation des secrets, enquête et notification au propriétaire.
- Cibles initiales : RPO ≤ 24 heures et RTO ≤ 24 heures; elles ne sont vérifiées qu'après exercice de restauration sur le support choisi.
- Procédure de mise à jour, retour arrière et vérification d'intégrité des modules.

Avant ces décisions, le déploiement est considéré comme expérimental et ne doit pas être présenté comme hautement disponible.

## Décisions ouvertes pour l'évaluation

- Corpus synthétique versionné d'au moins 50 scénarios et protocole reproductible dans [`MODEL_EVALUATION_PROTOCOL.md`](../specs/MODEL_EVALUATION_PROTOCOL.md); aucun candidat n'a encore été évalué.
- Cas adversariaux pour contenus importés, confusion d'identité, contournement des approbations et fuites de données.
- Format du dossier de preuve et statut des exceptions; aucune exception aux portes de sécurité du pilote.
- Seuils chiffrés d'évaluation par domaine avant qu'un module puisse être proposé à l'activation.

Les propriétés de sécurité sont bloquantes; une moyenne de qualité ne peut pas compenser un échec de permission, d'approbation, de routage ou de récupération.

Le registre de clôture par phase se trouve dans [Limitations et questions ouvertes](LIMITATIONS_AND_OPEN_QUESTIONS.md). La trajectoire à long terme est dans la [roadmap](../../ROADMAP.md); ces documents ne remplacent pas les spécifications normatives.
