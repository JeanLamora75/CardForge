---
status: implemented-pending-verification
updated: 2026-11-29
---
# EXPERIENCE — Grim Delve : Grimoire
## Foundation
Refonte UI et pédagogique sans changement du moteur, de gameId, des sauvegardes, des statistiques ni des probabilités. React/TypeScript, PWA offline, FR/EN.
## Information Architecture
Sommaire + cible 24 pages : I Quête (mission, objectif) ; II Factions (Humains/Elfes, Orcs/Nécromanciens) ; III Bestiaire (résistances 11,12,13) ; IV Préparation (54 cartes, quatre colonnes de trois, main initiale) ; V Combat (première puissance admissible, seconde puissance suffisante, déclencheur de même faction, exemple valide/invalide, attaques parallèles, reprises/déplacements, verrouillage et fin de main) ; VI Jokers (puissance fixe 10, déclencheur universel et deux jokers distincts) ; VII Blessures (défausse explicite, septième dégât) ; VIII Destin (victoire, dernière main/épuisement, score).
## Voice and Tone
Terminologie réelle via grimCardView ; noms de personnages, factions et armes ; explications concrètes ; règles distinctes des conseils. Attribution Clear the Dungeon Classic 1.1.0, Mark S. Ball, sans attribuer les arbitrages CardForge à l'auteur.
## Component Patterns
GrimDelveRulebook.tsx et grim-delve-manual.ts proposés. Réutiliser grimCardView et présentation de GrimDelveCard en mode lecture seule, sans gestes de jeu. Navigation depuis App.tsx et GameLearning.tsx ; même contenu pour Jouer/Apprendre ; retour à l'écran d'origine sans changer la session. Précédent/sommaire/suivant, repère page/chapitre, focus au changement, retour clavier.
## State Patterns
Sommaire, page, consultation en partie, fermeture ; aucun effet métier ou sauvegarde lors de la lecture. Pas d'iframe ni scroll global/interne ; pagination adaptative si texte déborde, sans couper le contenu. FR/EN, portrait/paysage, huit résolutions cibles selon matrice existante.
## Interaction Primitives
Tactile et clavier, boutons libellés, focus visible, contrastes suffisants, symboles + texte plutôt que couleur seule, animations facultatives.
## Key Flows
Depuis menu : ouvrir Règles → sommaire → chapitre → page → retour au menu. En partie ou tutoriel : aide → règles → chapitre → reprendre exactement la même session.
## Exactitude
Moteur engine.ts : première puissance +10 >= résistance (min 1/2/3), deuxième somme >= résistance, troisième correspond à faction ou joker ; deux pouvoirs max, trois cartes distinctes. Une carte posée dans la main courante peut être reprise/déplacée uniquement si la configuration restante et la cible sont légales. Main vide reste ouverte jusqu'à clôture explicite, puis placements verrouillés. Dernière pioche 1 à 3 cartes ; pioche vide seule ne termine pas la partie ; clôture finale avec monstres restants = défaite. Septième dégât et douzième monstre = résultats immédiats. Score victoire = pioche restante, main exclue. Aucun score de victoire en défaite.
## Critères de recette
GD-RULES-01 à 34 validés : identité, sommaire, huit chapitres, cible 24 pages, navigation, aucun scroll, retour bandeau, orientations, pagination, cartes réelles, noms/factions, résistances, exemples, attaques partielles, verrouillage, jokers, dégâts, épuisement, score, conseils distincts, composant dédié, FR/EN, offline, Jouer/Apprendre, sauvegarde intacte, accessibilité, exemples vérifiés contre moteur, huit résolutions, CF-QUAL-01 à 13, BMAD.
Tests à exécuter lors de l'intégration : npm test, npm run build, npm run verify:pwa, npm run test:e2e:production, tests ciblés de navigation et exemples déterministes. Aucun test exécuté à ce stade.
## Statut
Cadrage validé ; maquette de référence et inventaire physique non validés ; pas de code modifié. Workflow adapté sans uv, sans memlog automatisé ni revue indépendante. DESIGN et EXPERIENCE restent draft jusqu'à validation graphique.

## Révision V2 — 29 novembre 2026
Validation explicite du porteur : GD-RULES-35 à 68. Sommaire unique illustré (35–40), zone utile et pagination (41–45), cartes et démonstrations (46–53), règle/à retenir/conseil (54–56), navigation et accès direct (57–58), 24 pages enrichies (59–60), audio et composant partagé FR/EN (61–64). Réutilisation exclusive des ressources existantes. Revue statique des exemples contre engine.ts et tests déterministes ajoutés. GD-RULES-65 à 67 : exécution de la matrice huit résolutions, validation métier complète et non-régressions encore requises. GD-RULES-68 : présente mise à jour. Aucun changement du moteur ou des sauvegardes. Pas de uv. Les statuts historiques ci-dessus sont remplacés par ce statut V2 ; aucune recette réussie revendiquée.

## Révision V3 — 29 novembre 2026
GD-RULES-69 à 104 validées. Remplacement de la cascade CSS ; cinq modèles affectés aux 24 pages ; légendes indépendantes, présentation horizontale des cibles, piles du donjon, sélection directe par numéro, conservation du sommaire et de l'audio. Conseil introductif enrichi. Tests Playwright ajoutés pour 24 × 8 × 2 configurations, décodage, géométrie, chevauchements, débordements, captures et taille minimale des cartes. Les deux causes de refus restent distinguées par les messages de puissance et de faction. Revue statique des exemples contre le moteur et tests déterministes existants ; exécution et validation graphique non confirmées. GD-RULES-97 à 103 restent soumis à recette réelle. Aucun uv, aucune modification métier, aucun nouvel asset. GD-RULES-104 : documentation actualisée.
