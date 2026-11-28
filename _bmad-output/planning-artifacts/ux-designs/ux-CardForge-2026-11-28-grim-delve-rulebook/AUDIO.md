# Grim Delve — direction sonore V1
Date : 28 novembre 2026. GD-SND-01 à 20 et GD-AUDIO-01 à 16 validés explicitement par le porteur.
## Catalogue
| ID | Fichier relatif à public/assets/audio/grim-delve/ | Usage | Durée cible |
|---|---|---|---|
| GD-SND-01 | music/menu.ogg | Menu et statistiques | 60 s |
| GD-SND-02 | music/gameplay.ogg | Jouer et Apprendre | 90 s |
| GD-SND-03 | ambience/dungeon.ogg | Donjon | 30 s |
| GD-SND-04 | ambience/grimoire.ogg | Règles | 45 s |
| GD-SND-05 | sfx/button.ogg | Bouton | court |
| GD-SND-06 | sfx/close.ogg | Retour/fermeture | court |
| GD-SND-07 | sfx/page.ogg | Page | court |
| GD-SND-08 | sfx/deal.ogg | Distribution | court |
| GD-SND-09 | sfx/select.ogg | Sélection | court |
| GD-SND-10 | sfx/place.ogg | Pose | court |
| GD-SND-11 | sfx/move.ogg | Reprise/déplacement | court |
| GD-SND-12 | sfx/ready.ogg | Puissance suffisante | court |
| GD-SND-13 | sfx/invalid.ogg | Action interdite | court |
| GD-SND-14 | sfx/attack.ogg | Attaque | court |
| GD-SND-15 | sfx/defeated.ogg | Monstre vaincu | court |
| GD-SND-16 | sfx/joker.ogg | Joker | court |
| GD-SND-17 | sfx/damage.ogg | Défausse/dégât | court |
| GD-SND-18 | sfx/warning.ogg | Sixième dégât | court |
| GD-SND-19 | music/victory.ogg | Fanfare unique | courte |
| GD-SND-20 | music/defeat.ogg | Accord tragique unique | court |
## Contrat GD-AUDIO
01 identité Dark Fantasy ; 02 vingt ressources ; 03 sans voix ; 04 boucles continues ; 05 fondu de transition 1,5 s ; 06 trois canaux indépendants ; 07 curseurs existants ; 08 ressources locales précachées ; 09 hors connexion ; 10 limiter la polyphonie et prioriser les événements terminaux ; 11 silence en arrière-plan ; 12 Jouer/Apprendre identiques ; 13 signaux visuels équivalents ; 14 créations originales ; 15 contrôle de chaque lot ; 16 manifeste BMAD.
## Avis technique Amelia (revue statique)
Réutiliser le modèle de skydeck-audio.ts et les volumes musicVolume, ambienceVolume, soundsVolume de shared-settings.ts ; désactiver le thème générique pendant les scènes Grim Delve ; déverrouiller après geste utilisateur ; arrêter les boucles et effets à la sortie, en arrière-plan et à la fin. OGG Vorbis 44,1 kHz, stéréo pour boucles, mono possible pour effets ; cible totale <5 Mo. Compatibilité OGG à tester sur navigateurs et futures cibles mobiles ; prévoir alternative si nécessaire. Aucun changement de moteur, sauvegarde ou paramètres par défaut. Test hors connexion, absence de sons doublés, volumes 0/100, transitions, visibilité, modes Jouer/Apprendre, victoire/défaite uniques.
## Production
Lot 1 : quatre boucles, synthèse originale procédurale, sans échantillons tiers. Lots 2 à 4 après contrôle du lot 1. Fichiers individuels et manifeste avec durée, format, taille et empreinte. Validation artistique par écoute humaine nécessaire ; contrôle technique ne vaut pas validation auditive. Aucun script uv. Aucune intégration ou CI revendiquée.
