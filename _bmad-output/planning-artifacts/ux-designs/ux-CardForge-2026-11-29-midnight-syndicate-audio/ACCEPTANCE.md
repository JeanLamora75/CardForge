# Critères MS-AUDIO-01 à 20
Validation utilisateur le 29 novembre 2026.

- MS-AUDIO-01 : Identité sonore propre.
- MS-AUDIO-02 : 20 ressources V1.
- MS-AUDIO-03 : Sans voix.
- MS-AUDIO-04 : Trois volumes existants.
- MS-AUDIO-05 : Compositions originales.
- MS-AUDIO-06 : Boucles sans rupture perceptible.
- MS-AUDIO-07 : Transitions progressives.
- MS-AUDIO-08 : Effets après action acceptée.
- MS-AUDIO-09 : Aucune fuite d’information cachée.
- MS-AUDIO-10 : Lieu et preuve distincts.
- MS-AUDIO-11 : Quatrième preuve valorisée.
- MS-AUDIO-12 : Menace fatale et impasse distinctes.
- MS-AUDIO-13 : Limiter la superposition.
- MS-AUDIO-14 : Suspendre en arrière-plan.
- MS-AUDIO-15 : Arrêter en quittant le jeu.
- MS-AUDIO-16 : Parité Jouer/Apprendre.
- MS-AUDIO-17 : Hors ligne.
- MS-AUDIO-18 : Optimiser le poids.
- MS-AUDIO-19 : Contrôles individuels.
- MS-AUDIO-20 : Tests et non-régression.

Tests attendus : catalogue complet et chemins, décodage, boucles, volumes zéro indépendants, changement de route et visibilité, action refusée silencieuse, états publics identiques malgré cartes cachées différentes, quatrième preuve, victoire/défaite une seule fois, reprise de sauvegarde sans rejouer un événement, Jouer/Apprendre, hors ligne. CI build/test/verify:pwa/test:e2e:production. Aucun test d'intégration exécuté à cette étape. Adaptation manuelle BMAD sans uv, pas de memlog généré ni reviewer externe. Aucun code applicatif ni Jira modifié. Références : src/application/skydeck-audio.ts, src/application/shared-settings.ts, vite.config.ts, docs/sally-quality-rules.md.
