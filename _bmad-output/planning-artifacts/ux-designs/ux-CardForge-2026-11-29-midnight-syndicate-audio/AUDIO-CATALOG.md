# Catalogue validé — 20 ressources sans voix
Racine : `public/assets/audio/midnight-syndicate/`. WAV PCM 16 bits 44,1 kHz. Durées cibles, stéréo pour musique/ambiance et mono pour effets. Validation technique de principe : infrastructure Skydeck et réglages existants réutilisables, précache actuellement spécifique Skydeck à étendre. Lot 1 : 01–04 ; lot 2 : 05–06 ; lot 3 : 07–13 ; lot 4 : 14–18 ; lot 5 : 19–20. Un fichier par ressource.

| ID | Chemin relatif | Secondes | Canaux | Bus | Déclenchement | Lecture |
|---|---|---:|---|---|---|---|
| MS-SND-01 | music/menu.wav | 60 | stereo | music | Menu, règles, statistiques | loop |
| MS-SND-02 | music/gameplay.wav | 90 | stereo | music | Enquête Jouer/Apprendre | loop |
| MS-SND-03 | music/victory.wav | 8 | stereo | music | Victoire nouvelle | once |
| MS-SND-04 | music/defeat.wav | 8 | stereo | music | Défaite nouvelle | once |
| MS-SND-05 | ambience/night-rain.wav | 30 | stereo | ambience | Plateau actif | loop |
| MS-SND-06 | ambience/night-city.wav | 30 | stereo | ambience | Plateau actif | loop |
| MS-SND-07 | sfx/cards/shuffle.wav | 1.5 | mono | sounds | Nouvelle partie réelle ou entraînement | once |
| MS-SND-08 | sfx/cards/observe.wav | 0.7 | mono | sounds | Observer accepté | once |
| MS-SND-09 | sfx/cards/explore.wav | 1 | mono | sounds | Explorer accepté | once |
| MS-SND-10 | sfx/cards/collect-location.wav | 0.5 | mono | sounds | Lieu ajouté au butin | once |
| MS-SND-11 | sfx/cards/collect-evidence.wav | 1.2 | mono | sounds | Preuve ajoutée au butin | once |
| MS-SND-12 | sfx/cards/mark-path.wav | 0.6 | mono | sounds | Marquer accepté | once |
| MS-SND-13 | sfx/cards/return-note.wav | 0.6 | mono | sounds | Restituer accepté | once |
| MS-SND-14 | sfx/events/threat-revealed.wav | 1 | mono | sounds | Menace nouvellement visible | once |
| MS-SND-15 | sfx/events/fourth-evidence.wav | 2 | mono | sounds | Passage de 3 à 4 preuves | once |
| MS-SND-16 | sfx/events/fatal-threat.wav | 2 | mono | sounds | Défaite par menace | once |
| MS-SND-17 | sfx/events/dead-end.wav | 2 | mono | sounds | Défaite par impasse | once |
| MS-SND-18 | sfx/events/extraction.wav | 3 | mono | sounds | Victoire par exfiltration | once |
| MS-SND-19 | sfx/interface/button.wav | 0.15 | mono | sounds | Navigation UI effective | once |
| MS-SND-20 | sfx/interface/page.wav | 0.5 | mono | sounds | Consultation/pagination effective | once |

Contrôles : décodage PCM, durée, canaux, fréquence, crête sans saturation, silence/DC, continuité des boucles et écoute humaine avant recette artistique. Manifeste SHA-256 calculé sur les octets réels. Budget WAV estimé 40 Mo environ pour les 20 fichiers, à mesurer et optimiser pour la PWA. Aucun fichier déclaré produit dans ce document de conception.
