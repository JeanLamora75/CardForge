# Thunderfighter — Sound Design V1
Validation porteur : 28 novembre 2026. Catalogue réduit à 20 ressources sans voix. Voix reportées à V2, non engagées.
 
| ID | Chemin relatif à public/assets/audio/thunderfighter/ | Usage |
|---|---|---|
| TF-MUSIC-01 | music/menu.wav | Menu, manuel, statistiques ; boucle |
| TF-MUSIC-02 | music/gameplay.wav | Jouer et Apprendre ; boucle |
| TF-MUSIC-03 | music/victory.wav | Victoire, une fois |
| TF-MUSIC-04 | music/defeat.wav | Défaite et abandon, une fois |
| TF-AMB-01 | ambience/command-deck.wav | Réacteur, ventilation, électronique |
| TF-AMB-02 | ambience/space-watch.wav | Radar, grésillements radio sans voix |
| TF-SFX-01 | sfx/interface/button.wav | Navigation et manuel |
| TF-SFX-02 | sfx/interface/activation.wav | Début, reprise, panneaux |
| TF-SFX-03 | sfx/cards/radar.wav | Pioche et recherche |
| TF-SFX-04 | sfx/cards/deploy.wav | Placement et déplacement |
| TF-SFX-05 | sfx/interface/alert.wav | Saturation, contact hostile, refus |
| TF-SFX-06 | sfx/interface/undo.wav | Annulation et Undo |
| TF-SFX-07 | sfx/combat/lock.wav | Acquisition, sans résultat anticipé |
| TF-SFX-08 | sfx/combat/laser.wav | Tir |
| TF-SFX-09 | sfx/combat/impact.wav | Impact |
| TF-SFX-10 | sfx/combat/neutralize.wav | Neutralisation |
| TF-SFX-11 | sfx/combat/dissipate.wav | Tir insuffisant |
| TF-SFX-12 | sfx/combat/armor.wav | Blindage |
| TF-SFX-13 | sfx/combat/alpha.wav | Extraction |
| TF-SFX-14 | sfx/combat/singularity.wav | Distorsion |
 
## Revue technique Amelia (documentaire)
Compatible avec le principe HTMLAudioElement de skydeck-audio.ts, WAV PCM 16 bits, musique stéréo 44,1 kHz (ou fréquence inférieure si qualité suffisante), effets mono possibles. Durées indicatives musique 90/120/15/15 s. Boucles à raccord continu, fins non bouclées avec extinction. Aucun écrêtage, contrôle de chaque fichier, manifeste SHA-256 et mesures. Budget à surveiller : WAV stéréo 44,1 kHz 240 s ≈ 42,3 Mo avant ZIP ; envisager compression compatible navigateur lors de l'intégration si nécessaire. Pas de voix, aucun service distant ni sample tiers.
 
Le système de préférences possède déjà musicVolume, ambienceVolume et soundsVolume. Préserver leur indépendance et les valeurs zéro. Étendre vite.config.ts qui ne précache actuellement que les WAV Skydeck ; ne pas prétendre le hors-ligne acquis avant intégration et test. Suspendre en arrière-plan, déverrouillage par geste, éviter musique générique simultanée, limites de polyphonie, arrêt des effets lors d'un changement de scène. Sons déclenchés par transitions acceptées et état public, aucun indice de pioche cachée. Prévisualisation silencieuse ou signal unique au changement de cible ; pas de répétition au survol. Animations non bloquantes et mouvement réduit. Jouer/Apprendre partagent le comportement. Transmissions écrites FR/EN conservées. Aucun changement des règles.
 
## Production
Lots 1 (4 musiques), 2 (2 ambiances), 3 (6 effets interface), 4 (8 effets combat). Contrôle technique individuel avant lot suivant, écoute artistique à confirmer si indisponible. Répertoire documentation docs/assets/thunderfighter/audio-v1/. Aucun changement applicatif dans cette étape ; aucun uv. Sources : src/application/skydeck-audio.ts, shared-settings.ts, audio.ts, vite.config.ts, docs/sally-quality-rules.md.
