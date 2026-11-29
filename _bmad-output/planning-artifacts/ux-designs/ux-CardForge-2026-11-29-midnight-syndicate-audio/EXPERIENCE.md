---
status: draft
updated: 2026-11-29
---
# Expérience sonore
## Foundation
PWA locale, règles inchangées, FR/EN sans voix, respect des paramètres musicVolume, ambienceVolume et soundsVolume. Jouer et Apprendre partagent les mêmes déclencheurs, pas de persistance supplémentaire.
## State Patterns
Menu, règles et statistiques : boucle menu ; plateau actif : boucle enquête et deux ambiances discrètes ; fin : arrêter boucles, jouer une seule signature musicale et effet terminal. Réouverture/restauration d'une partie terminée ne rejoue pas le résultat. Sortie du jeu, arrière-plan, volume zéro : arrêter/suspendre immédiatement les canaux concernés. Reprise seulement si autorisée par interaction utilisateur et politique du navigateur. Éviter toute superposition avec musique générique ou Skydeck.
## Interaction Primitives
Émettre effets gameplay uniquement après acceptation et comparaison des projections publiques avant/après. Observer : retournement et menace nouvellement révélée seulement ; jamais lire les identités cachées. Explorer : pas de signal dépendant d'une carte cachée ; collecte selon delta du butin visible. Quatrième preuve remplace la signature normale de preuve. Événement terminal prioritaire sur effets secondaires ; ne pas doubler menace découverte et fatale. Annulation/refus/drag survol silencieux ; clic de navigation distinct d'une commande métier. Notes après déplacement accepté. Tutoriel idem. Limiter polyphonie (proposition 4 effets), transitions de boucles 250–500 ms (proposition), arrêt immédiat si muet/arrière-plan.
## Accessibility Floor
Aucun signal exclusivement audio ; UI visuelle inchangée. Aucun autoplay forcé, aucun son si bus à zéro. Échec de lecture ne bloque jamais la partie.
## Key Flows
Un inspecteur ouvre le jeu, observe deux cartes, collecte une preuve, marque une note, puis atteint la voiture avec quatre preuves ; chaque effet correspond à une transition publique acceptée. Quitter le jeu arrête tous les sons. Un joueur hors ligne peut jouer avec les mêmes sons après installation du cache.
## Responsive & Platform
Mobile et bureau, PWA offline, permissions audio navigateur, transitions de route, changement de volume immédiat. Prévoir précache étendu à midnight-syndicate et vérification des chemins. WAV maîtres ; dérivés compressés envisageables après mesure et contrôle de compatibilité, pas de dépendance réseau.
