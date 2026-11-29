---
status: draft
updated: 2026-11-28
---
# EXPERIENCE — Chronique criminelle
## Foundation
Statistiques locales normales, identifiant loot-the-loop inchangé, lecture seule. Réutiliser statisticsOverview et navigation existante.
## Information Architecture
Menu Midnight Syndicate → Statistiques → une unique → retour au menu. Depuis fin de partie, réutiliser le même écran ou composant sans modifier le résultat.
## Voice and Tone
Affaires traitées / Cases handled ; Affaires résolues / Cases solved ; Enquêtes compromises / Compromised investigations ; Dossiers classés / Closed files ; Taux de résolution / Resolution rate ; Plus belle prise / Best haul.
## Component Patterns
Manchette The Daily Chronicle fixe, titre et brève dynamiques, fond {colors.paper}, texte {colors.ink}, accent {colors.red}. Taux = won/(won+lost), format localisé à une décimale maximale. Total = won+lost+abandoned. Meilleur score connu = max des scores entiers valides 4–40 des résultats win du jeu uniquement. Si historique incomplet, libellé meilleur score connu ; indisponible → tiret et explication, jamais zéro inventé. Lecture du store results existant via adaptateur readonly, pas de migration nécessaire pour un parcours filtré ; vérifier contrat commun et tests. Aucun historique de causes ou de preuves inventé.
## State Patterns
Chargement et erreur distincts de zéro. Aucun résultat : édition de bienvenue. Abandons seuls : titre neutre, taux —. Une fois won+lost > 0, appliquer les seuils sur le ratio non arrondi. Aucun entraînement ni partie active comptabilisé.
## Interaction Primitives
Retour accessible au clavier et au toucher ; paramètres si déjà prévu par la navigation. Aucun bouton détails sans destination réelle.
## Accessibility Floor
Contrastes AA à vérifier, focus visible, cibles 44 px, chiffres et libellés explicites, aucune information par couleur seule. Sans scroll aux huit résolutions cibles ; zoom accessible sans perte de contenu.
## Key Flows
Un nouvel inspecteur ouvre la une et découvre une édition d'accueil ; après une victoire, il revient et voit des compteurs et manchette actualisés sans double comptage.
## Responsive & Platform
Portrait 320×568, 360×640, 390×844, 412×915 ; tablette 768×1024, paysage 844×390, 1024×768, bureau 1920×1080 ; FR/EN, hors ligne. Photos décoratives adaptables ou masquées si espace insuffisant.
## Titres et brèves FR/EN
| Condition | Titre FR | Titre EN | Brève FR | Brève EN |
|---|---|---|---|---|
| total=0 | Un nouvel inspecteur entre en scène ! | A new detective takes the stage! | Votre première enquête vous attend. | Your first investigation awaits. |
| total>0, completed=0 | Les enquêtes se poursuivent ! | Investigations continue! | Des dossiers ont été classés, aucune enquête conclue. | Files have been closed; no investigation has reached an outcome. |
| completed>0, won=0 | Le Syndicat demeure insaisissable ! | The Syndicate remains elusive! | Aucune affaire résolue pour le moment. | No case has been solved yet. |
| 0<rate<.25 | Le Syndicat résiste aux enquêteurs ! | The Syndicate resists investigators! | Les affaires résolues restent minoritaires. | Solved cases remain a minority. |
| .25<=rate<.5 | La lutte contre le crime s'intensifie ! | The fight against crime intensifies! | Les enquêteurs progressent malgré les revers. | Investigators make progress despite setbacks. |
| .5<=rate<.75 | Le Syndicat recule ! | The Syndicate is losing ground! | Au moins la moitié des enquêtes conclues sont résolues. | At least half of concluded investigations are solved. |
| rate>=.75 | Le crime organisé tremble ! | Organized crime is shaking! | Au moins trois quarts des enquêtes conclues sont résolues. | At least three quarters of concluded investigations are solved. |
Le cas abandons seuls et les brèves sont des propositions d'implémentation complémentaires.

## Révision V2
Navigation haute et basse, données et règles de calcul inchangées. Voir V2.md. Contrôle FR/EN, huit résolutions et collisions requis.
