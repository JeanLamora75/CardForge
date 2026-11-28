# Audit statique Amelia — 28 novembre 2026
Statut : conformité du manuscrit au code lu, non validation dynamique. Référence engine.ts (loot-the-loop), MidnightSyndicateBoard.tsx, midnight-card-art.ts, learning.ts et game-rules/loot-the-loop.md.
| Pages | Règle/code | Tests existants identifiés |
|---|---|---|
| 01–02 | createInitialState, getLegalActions, getVictoryScore | loot-the-loop-quality, midnight-syndicate-start |
| 03–05 | isNumeric, transitionRaw explore, inspectMidnightSyndicate | loot-the-loop-explore, loot-the-loop-quality |
| 06–09 | aces, transitionRaw destination, midnightCardArt | loot-the-loop-destinations, midnight-card-art |
| 10–14 | getLegalActions, look-around, explore, inspect | loot-the-loop-observe, loot-the-loop-explore, loot-the-loop-quality |
| 15–17 | mark-path, return-to-path, notes.length, board drag/keyboard | loot-the-loop-paths, loot-the-loop-quality |
| 18–20 | transition, isProvenMidnightSyndicateDeadEnd, getVictoryScore, tutorial | loot-the-loop-destinations, loot-the-loop-results, loot-the-loop-quality, learning |
| 21–24 | getLegalActions, transition, note rescue fixture | loot-the-loop-quality, loot-the-loop-explore |
Le test de sauvetage par note a été lu : il couvre la configuration de la page 22. Les autres fichiers de test sont identifiés par leur nom, pas tous lus ni exécutés. Les fixtures et schémas futurs doivent être testés contre le moteur. Limite de recherche d’impasse 4096 états : dépassement non fatal, aucune promesse de résolution exhaustive. La preuve d’impasse considère les actions de notes, l’observation et les destinations sûres ; une menace observée peut coïncider avec une impasse, sans déclencher elle-même la sanction d’arrivée.
## Critères d’acceptation
| ID | Preuve attendue |
|---|---|
| MS-RULES-01–04 | couverture/sommaire/24 pages et navigation |
| MS-RULES-05–11 | ressources réelles, schémas exacts, quatre preuves et douze menaces |
| MS-RULES-12 | lexique public FR/EN, absence de noms traditionnels dans texte joueur |
| MS-RULES-13–14 | navigation accessible, aucune troncature ni scroll aux tailles cibles |
| MS-RULES-15–16 | parité FR/EN, précache et navigation hors ligne |
| MS-RULES-17–18 | tests du manuscrit, fixtures moteur, non-régression Jouer/Apprendre |
## Gate
Exécuter npm run test, npm run build, npm run verify:pwa, npm run test:e2e:production et vérifier CI ; ajouter tests manuel, références de visuels et parcours FR/EN. Aucun test exécuté à cette étape. Aucune modification du moteur. Droits de publication restent à vérifier avant diffusion.
