# MS-STAT-01 à 20 — critères d'acceptation
Validation utilisateur du 28 novembre 2026 : maquette C, recommandations 01–20 et seuils dynamiques.
| ID | Critère |
|---|---|
| 01 | Une de journal années 1930, pas de copie du registre Skydeck |
| 02 | Logo réel Midnight Syndicate |
| 03 | Manchette The Daily Chronicle |
| 04 | Titre selon seuils et états définis |
| 05 | Brève bilingue cohérente sans événements inventés |
| 06 | Total won+lost+abandoned |
| 07 | Won |
| 08 | Lost |
| 09 | Abandoned |
| 10 | Won/(won+lost), tiret si dénominateur nul |
| 11 | Max scores de victoires valides disponibles, tiret si inconnus |
| 12 | Deux photos sépia, secondaire réutilisée si adaptée |
| 13 | Édition d'accueil sans résultat |
| 14 | Retour fonctionnel, aucun bouton fictif |
| 15 | Pas de scroll aux résolutions mobiles cibles |
| 16 | Paysage adapté |
| 17 | FR/EN |
| 18 | PWA hors ligne, ressources précachées |
| 19 | Aucune perte de données, lecture seule |
| 20 | Aucun entraînement comptabilisé |
Tests unitaires des seuils 0, .25, .5, .75, abandons seuls, données absentes, meilleurs scores historiques incomplets, filtrage jeu/outcome ; tests E2E des huit tailles et deux langues, navigation, hors ligne, erreurs et non-régression. Exécuter build/test/verify:pwa/test:e2e:production, CI. Aucun test exécuté à cette étape.
## Adaptation BMAD
Workflow UX adapté manuellement sans uv ; pas de memlog généré ni reviewer externe. Design/experience draft jusqu'à recette. Aucun code ni Jira modifié. Références : docs/cadrage.md, docs/sally-quality-rules.md, docs/graphic-assets-standard.md, src/ports/local-storage.ts, src/adapters/indexeddb-game-storage.ts, src/application/statistics-overview.ts, src/games/loot-the-loop/engine.ts.
