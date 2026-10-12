# Classification des données et règles de routage

## Objet

Ce document précise la décision de l'[ADR 0003](../adr/0003-data-classification-and-routing.md). Il définit des classes de données de départ et les contrôles que le noyau applique avant de transmettre un contexte à un module, à un modèle ou à un service externe. Les classes sont conceptuelles; les fournisseurs et paramètres de déploiement restent à choisir.

## Classes de données

| Classe | Nom | Exemples indicatifs | Traitement par défaut |
|---|---|---|---|
| **D0 — Public** | Donnée destinée à être publique ou déjà publiée sans restriction | Documentation publique, contenu de site public | Peut être routée selon la politique de destination et les autres contraintes |
| **D1 — Personnel** | Donnée personnelle ordinaire ou opérationnelle | Préférences, listes de tâches, calendrier non sensible | Destination explicitement approuvée pour D1; minimisation et rétention contrôlée |
| **D2 — Sensible** | Donnée dont la divulgation peut causer un préjudice important ou révéler une sphère privée | Santé, finances, identité, conversations privées, localisation précise | Local par défaut; tout transfert externe exige une route explicitement autorisée pour D2 et le traitement concerné |
| **D3 — Secret** | Valeur d'authentification ou secret cryptographique | Mot de passe, clé API, jeton, clé privée, code de récupération | Jamais dans un contexte de modèle, manifeste, journal ordinaire ou sortie utilisateur. Accès uniquement via un mécanisme dédié qui effectue l'opération sans révéler la valeur |
| **Inconnue** | Classe non déterminée ou provenance insuffisante | Fichier importé non inspecté, champ sans étiquette fiable | Refus de transfert externe; classification locale prudente ou demande de précision |

Les exemples ne remplacent pas le jugement sur le contexte. Une donnée publique peut être combinée avec une donnée privée et devenir révélatrice.

## Propagation et réduction de classe

- Un contexte composé reçoit la classe la plus restrictive de ses éléments.
- Une synthèse, un résumé ou une reformulation conserve la classe de ses sources si elle peut encore révéler leur contenu.
- Un module ne peut pas abaisser une classe en déclarant sa sortie « anonymisée » ou « publique ».
- Une réduction n'est admise qu'après une transformation contrôlée par le noyau, selon un critère de déclassification documenté et vérifiable. Elle ne découle pas d'une approbation de transfert.
- La classe et la provenance sont conservées avec les données et les événements tant que nécessaire pour appliquer les règles de routage.

## Profil de destination

Avant tout transfert, le noyau évalue la destination au regard d'un profil comprenant au minimum :

- classes et finalités autorisées;
- données envoyées et nécessité de leur transmission;
- région de traitement et de stockage, si connue;
- rétention, réutilisation et entraînement éventuel;
- sous-traitants pertinents et mécanismes de suppression;
- identité du service et statut de confiance vérifié.

L'étiquette « local », « privé » ou « chiffré » ne suffit pas à établir la conformité. Le profil doit être explicite et adapté à la classe et à la finalité.

## Décision de routage

Le noyau suit cet ordre :

1. identifier les données nécessaires et leur provenance;
2. attribuer ou vérifier la classe, en traitant toute incertitude de manière restrictive;
3. retirer les éléments non nécessaires et appliquer la minimisation;
4. vérifier que le profil de destination autorise cette classe et cette finalité;
5. vérifier les règles d'approbation et l'impact de l'opération séparément;
6. transmettre uniquement le contexte autorisé, ou refuser et expliquer le blocage.

Une approbation humaine ne peut pas rendre acceptable une route interdite par la politique. L'absence de route conforme n'entraîne pas de repli silencieux vers un autre fournisseur.

## Traitement particulier des secrets

Les secrets sont représentés dans les workflows et modules par des références opaques. Un courtier dédié peut réaliser une opération autorisée sans remettre la valeur secrète au modèle ou au module. Les journaux enregistrent la référence, l'opération et le résultat nécessaire à l'audit, jamais la valeur. Si ce mécanisme n'existe pas, l'opération qui requiert le secret est refusée.

## Exemples

- **Demande de recherche web** : la question peut être D1 ou D2 selon son contenu. Le noyau vérifie le fournisseur et minimise la requête; l'approbation d'une action ne remplace pas cette vérification.
- **Résumé de dossier médical** : la sortie reste D2 même si elle est plus courte. Un fournisseur non approuvé pour D2 n'est pas utilisé.
- **Appel d'API authentifié** : le jeton est D3. Le connecteur obtient une référence via le courtier et réalise l'appel sans exposer le jeton au modèle ou aux journaux.
- **Fichier inconnu** : le noyau peut l'inspecter dans une voie locale limitée, mais ne le transmet pas à un fournisseur externe avant classification.

## Décisions à prendre avant l'implémentation

Définir les fournisseurs et profils autorisés, la manière de déterminer la résidence et la rétention, les règles de déclassification, la gestion de clés, ainsi que le modèle de classification des fichiers importés. Le système doit pouvoir appliquer un refus fiable avant tout transfert.
