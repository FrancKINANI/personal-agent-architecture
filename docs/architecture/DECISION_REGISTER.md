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

## Décisions techniques à prendre avant l'implémentation

Les exigences fonctionnelles, interfaces, états, règles de sécurité et portes de livraison sont spécifiées dans [`docs/specs/`](../specs/). Les choix suivants ne sont plus des lacunes de spécification : ce sont des préférences ou contraintes de produit qui doivent être confirmées avant de coder le composant concerné. Ils seront documentés dans un profil d'implémentation après sélection :

| Décision | Critère de sélection | À trancher avant |
|---|---|---|
| Langage et runtime du noyau | Isolation exploitable, écosystème maintenable, facilité de test | Prototype |
| Interface utilisateur initiale | Canal privé, identité fiable, export des approbations | Prototype |
| Modèle et fournisseur | Profil compatible avec les classes/finalités, rétention connue, résultats évaluables | Tout envoi de données à un modèle |
| Stockage transactionnel | Transactions ou mécanisme équivalent pour état + événements, export et suppression | Persistance réelle |
| Transport et bibliothèque de validation du protocole | Respect des schémas JSON Draft 2020-12, versionnement, limites et identité des invocations | Premier module exécutable |
| Isolation d'exécution | Empêcher accès ambiant aux fichiers, réseau et secrets | Tout module exécutable non fiable |
| Identité et sessions | Authentifier le propriétaire et lier une approbation à son identité | Tout usage hors test local |
| Courtier de secrets | Utiliser un secret sans l'exposer au modèle/module/journal | Première intégration nécessitant un secret |
| Hébergement privé | Menace, juridiction, sauvegardes, accès d'administration et coût | Déploiement |
| Chiffrement et gestion de clés | Protection des données stockées et sauvegardes | Persistance de données personnelles |
| Sauvegarde, RPO/RTO et rétention | Besoin réel du propriétaire et capacités de l'hébergement | Déploiement avec données utiles |
| Fournisseurs et régions | Classes autorisées, conditions de rétention et sous-traitants | Premier transfert externe |

Le dialecte des schémas est fixé à JSON Schema Draft 2020-12; le transport et la bibliothèque de validation restent à sélectionner. Aucune autre technologie, fournisseur ou région n'est choisi par ce registre. Aucun code ne commence tant que les décisions requises pour son périmètre ne sont pas confirmées, comparées à ces critères et documentées dans les ADR ou le profil d'implémentation concernés.

## Décisions d'exploitation à prendre avant déploiement

- Qui peut administrer l'instance et récupérer l'accès si l'adaptateur principal est indisponible.
- Fréquence et durée de conservation des sauvegardes; test périodique de restauration.
- Durées de conservation des workflows terminés, journaux et propositions refusées.
- Procédure de suspension d'urgence, rotation des secrets, enquête et notification au propriétaire.
- Niveau de disponibilité et objectifs RPO/RTO; stratégie de réplication si la haute disponibilité est nécessaire.
- Procédure de mise à jour, retour arrière et vérification d'intégrité des modules.

Avant ces décisions, le déploiement est considéré comme expérimental et ne doit pas être présenté comme hautement disponible.

## Décisions ouvertes pour l'évaluation

- Jeu d'évaluation du suivi de projets et seuils de qualité des résumés, tâches et détection de contradictions.
- Cas adversariaux pour contenus importés, confusion d'identité, contournement des approbations et fuites de données.
- Format du dossier de preuve, statut des exceptions et personne autorisée à les accepter.
- Seuils chiffrés d'évaluation par domaine avant qu'un module puisse être proposé à l'activation.

Les propriétés de sécurité sont bloquantes; une moyenne de qualité ne peut pas compenser un échec de permission, d'approbation, de routage ou de récupération.
