# Impact des actions et règles d'approbation

## Objet

Ce document précise quand une capacité peut être exécutée sans approbation ponctuelle, et quand le noyau doit suspendre le workflow pour demander un accord. Il complète le [protocole des modules](../contracts/MODULE_PROTOCOL.md), les [frontières de sécurité](SECURITY_BOUNDARIES.md) et l'[ADR sur l'approbation humaine](../adr/0002-human-approval-gates.md).

Ces niveaux sont conceptuels. Ils ne constituent pas encore des permissions exécutables.

## Deux axes à garder séparés

L'impact d'une action et la sensibilité des données qu'elle utilise sont deux choses différentes. Une opération peut être locale mais traiter des données très sensibles; une opération publique peut ne contenir aucune donnée privée. Le noyau évalue donc séparément :

1. **Impact de l'opération** : ce qui change ou devient visible à cause de l'opération.
2. **Exposition des données** : quelles données sont consultées, transformées ou envoyées, et vers quelle destination.

La classe de données ne baisse jamais parce qu'un module la reformule ou la résume. Toute sortie vers un fournisseur ou service externe passe par les règles de classification et de routage.

## Niveaux d'impact

| Niveau | Type | Exemples | Règle par défaut |
|---|---|---|---|
| **I0 — Calcul local** | Calcul sans lecture de nouvelles données privées ni modification durable | Résumer le texte déjà fourni, comparer deux options en mémoire | Pas d'approbation ponctuelle; limites et politique restent applicables |
| **I1 — Lecture** | Lecture seule d'une source autorisée, sans changement demandé dans cette source | Rechercher dans les notes déjà accessibles, consulter un calendrier | Pas d'approbation ponctuelle si la source et sa portée sont déjà autorisées; contrôler toute donnée envoyée à la source |
| **I2 — Préparation interne** | Création ou modification réversible d'un brouillon ou de l'état privé du workflow | Préparer un brouillon d'e-mail, enregistrer une tâche proposée | Autorisée seulement dans la portée demandée ou explicitement permise; jamais publiée ni envoyée par cette seule permission |
| **I3 — Effet externe réversible** | Modification d'un service externe qui peut généralement être annulée | Créer un événement privé, modifier un élément de projet, envoyer une invitation révocable | Approbation explicite, ponctuelle, liée à l'action et à ses paramètres exacts |
| **I4 — Effet externe à forte conséquence** | Action publique, financière, juridiquement significative, destructive ou difficile à annuler | Publier publiquement, payer, supprimer définitivement, envoyer un engagement formel | Approbation explicite renforcée; afficher la conséquence et demander une confirmation dédiée immédiatement avant exécution |

Une action composée prend le niveau le plus élevé de ses étapes. Une incertitude sur l'impact ou la réversibilité conduit à suspendre et demander une clarification; elle ne justifie pas un niveau inférieur.

## Règles transversales

- L'installation d'un module, sa déclaration d'une capacité ou la réussite de ses tests ne valent pas permission.
- Les permissions de lecture sont bornées par source, portée, finalité et durée. La lecture externe peut exposer une requête au service consulté; le noyau évalue donc aussi les données transmises.
- L'approbation d'I3 ou I4 est à usage unique et porte sur l'opération, le compte ou la cible, les paramètres, les données sortantes, les conséquences et une échéance.
- Une approbation n'autorise pas les étapes suivantes d'un workflow, une autre cible ou une variation matérielle des paramètres.
- Le silence, un accord ambigu, une ancienne approbation ou une approbation donnée par une identité non autorisée ne comptent pas comme accord.
- L'approbation d'I4 est demandée au moment de l'exécution, après vérification de l'état et juste avant l'effet; une suppression locale est soumise à la même confirmation renforcée. Elle ne peut pas être absorbée par une approbation générale du workflow.
- Si l'état externe est incertain après une panne, ne pas répéter I3/I4 avant réconciliation.
- Une approbation ne rend pas conforme un transfert de données interdit par la politique. Le noyau doit refuser les destinations incompatibles même si l'utilisateur confirme l'action.

## Présentation d'une demande d'approbation

Avant de demander un accord, le noyau présente en termes compréhensibles :

- l'action et son niveau d'impact;
- la cible ou le compte concerné;
- les paramètres qui seront appliqués;
- les données envoyées et leur destination;
- les conséquences attendues, la réversibilité et les risques connus;
- les limites de l'accord et son expiration.

L'utilisateur peut approuver ou refuser. Le refus laisse l'effet inexécuté; le noyau peut conserver un brouillon sûr et expliquer la suite possible.

## Exemples de parcours

**Brouillon d'e-mail** : rédaction locale I0, sauvegarde dans le brouillon privé I2 si cette portée est demandée, envoi I3 avec approbation liée au destinataire, à l'objet et au contenu. Toute modification du destinataire ou du contenu après l'accord invalide celui-ci.

**Recherche externe** : une recherche peut être en lecture seule (I1) tout en transférant des termes de recherche au fournisseur. Le noyau vérifie séparément la classification de ces termes, le fournisseur autorisé et sa politique de rétention; l'étiquette I1 ne contourne pas ces contrôles.

**Suppression** : déplacer un élément vers une corbeille récupérable est généralement I3; suppression définitive est I4 et demande une confirmation renforcée. Si la réversibilité n'est pas connue, traiter comme I4 ou s'arrêter.

## Décisions restant à prendre

Les listes de fournisseurs, les permissions persistantes de lecture, la gestion des brouillons, les modalités concrètes de confirmation renforcée et les règles par domaine devront être décidées avant l'implémentation. Aucune exception ou approbation permanente n'est implicite dans cette première version.
