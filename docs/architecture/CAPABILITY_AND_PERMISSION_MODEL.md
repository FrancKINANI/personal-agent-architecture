# Modèle des capacités et permissions

## Objet

Ce document définit comment le noyau transforme une capacité déclarée par un module en autorisation limitée. Il complète le [protocole des modules](../contracts/MODULE_PROTOCOL.md), le [manifeste](../contracts/MODULE_MANIFEST.md), les [règles d'impact et d'approbation](ACTION_IMPACT_AND_APPROVAL.md) et les [frontières de sécurité](SECURITY_BOUNDARIES.md). Il s'agit d'un modèle conceptuel, pas d'un format exécutable.

## Vocabulaire

- **Capacité déclarée** : opération que le module sait proposer ou effectuer. Elle apparaît dans son manifeste; elle ne confère aucun droit.
- **Permission demandée** : portée précise que le module sollicite pour une tâche ou une révision.
- **Permission accordée** : décision du noyau, limitée par l'intention de l'utilisateur, la politique, les données, la portée et la durée.
- **Approbation** : accord humain pour une action précise, lorsqu'exigé par le niveau d'impact. Elle ne remplace pas la permission du noyau.

Un module peut déclarer et demander; seul le noyau peut autoriser, réduire, suspendre ou révoquer. Le courtier du noyau applique l'autorisation au moment de l'opération.

## Forme d'une permission

Une permission accordée est décrite au minimum par :

- identifiant stable de capacité et version du contrat;
- ressource ou sélecteurs de ressources autorisés;
- finalité et workflow concernés;
- classes de données qui peuvent être lues, produites ou transmises;
- niveau d'impact maximal;
- limites quantitatives et temporelles;
- conditions de destination et d'approbation;
- module, révision et invocation auxquels elle s'applique;
- expiration et état de révocation.

Les valeurs sont émises par le noyau et liées à l'invocation. Les jokers génériques, portées implicites et permissions « tous comptes/toutes ressources » sont refusés par défaut. Une liste de ressources vide signifie qu'aucune ressource n'est accessible, jamais « toutes ».

## Familles de capacités

Les noms ci-dessous illustrent le niveau de précision attendu, sans imposer une taxonomie technique complète :

| Famille | Exemple borné | Exemples de portée à préciser |
|---|---|---|
| Lecture de données | `notes.read` | Espace de notes, dossiers, période, classe maximale |
| Préparation interne | `workflow.draft.create` | Workflow donné, emplacement privé, durée de conservation |
| Lecture de service | `calendar.events.read` | Compte et calendrier précis, période, champs nécessaires |
| Effet externe | `calendar.event.create` | Compte, calendrier, invités, intervalle et champs autorisés |
| Communication | `mail.message.send` | Compte expéditeur, destinataires, pièces jointes et contenu approuvés |
| Usage de secret | `secret.handle.use` | Référence opaque, opération unique, service et audience autorisés |
| Cycle de vie de module | `module.propose`, `module.activate` | Révision exacte; l'activation reste soumise à l'approbation prévue |

Une capacité de lecture n'inclut pas l'écriture. Une capacité de préparation n'inclut pas l'envoi. Les opérations de suppression, paiement, publication et envoi sont distinctes et identifiées comme telles; aucune capacité générique `admin`, `shell` ou `network` n'est présumée.

## Décision du noyau

Pour chaque opération, le noyau vérifie toutes les conditions suivantes :

1. le module est actif, intègre et compatible avec les versions requises;
2. l'opération est déclarée et la permission demandée correspond à sa portée;
3. l'opération sert la demande ou le workflow autorisé par l'utilisateur;
4. la ressource, la finalité et les données respectent la classification et le profil de destination;
5. l'impact reste dans les limites de la permission;
6. les quotas, échéances, dépendances et conditions d'approbation sont satisfaits;
7. la permission n'est ni expirée ni révoquée.

Une condition manquante entraîne un refus. Le noyau peut accorder une portée plus étroite que celle demandée, jamais plus large. Il renvoie une raison compréhensible sans révéler de secrets ni d'informations auxquelles le module n'a pas droit.

## Séparation préparation/exécution

Les opérations qui préparent un résultat sont séparées des opérations qui produisent un effet externe. Par exemple, `calendar.event.propose` construit une proposition; `calendar.event.create` effectue réellement la création par le courtier. Le noyau valide la proposition, obtient l'approbation requise et revalide les paramètres avant d'autoriser l'exécution.

L'approbation ne transforme pas un droit absent en droit accordé. Elle n'autorise que la proposition liée et ne vaut pas pour une autre cible ou une modification matérielle.

## Composition et délégation

Un module ne transmet pas ses permissions à un autre module ou outil. Toute composition repasse par le noyau. Celui-ci calcule une autorisation enfant qui est l'intersection de la portée déjà accordée, de la demande utilisateur, de la politique et des besoins déclarés par le composant appelé. Aucune étape ne peut élargir cette intersection.

## Durée, révocation et audit

Les permissions d'invocation expirent avec l'échéance de la tâche ou une durée plus courte. Le noyau peut révoquer une permission lors d'une annulation, d'un changement de politique, d'une suspension de module ou d'un incident. Les nouvelles invocations réévaluent l'autorisation; un ancien accord n'est pas réutilisé implicitement.

L'audit consigne l'identité de la capacité, les portées décidées, la politique appliquée, la décision, l'approbation associée et le résultat. Il évite de copier les valeurs secrètes ou le contenu privé non nécessaire.

## Exemple : créer un événement

Le module déclare qu'il sait lire les disponibilités et proposer ou créer un événement. Pour la demande « prépare une réunion avec Sam demain », le noyau accorde la lecture du calendrier concerné et la préparation d'un brouillon limité. Le module propose l'heure, la durée et les invités. Le noyau présente les détails. Après accord, il vérifie que la cible et les paramètres n'ont pas changé, puis autorise le courtier à créer l'événement. Si l'accord expire ou que la liste d'invités change, il redemande un accord.

## Décisions restant à prendre

Avant l'implémentation, définir les identifiants et schémas machine, l'interface du courtier, les limites par famille, les modalités d'identité et les traces d'audit. Le modèle ne prescrit ni langage, ni transport, ni fournisseur d'outils.
