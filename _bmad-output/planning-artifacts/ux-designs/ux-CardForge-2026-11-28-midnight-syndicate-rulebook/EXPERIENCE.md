---
status: draft
updated: 2026-11-28
---
# EXPERIENCE — Dossier d’enquête
## Foundation
PWA responsive hors ligne, FR/EN, mobile portrait prioritaire, DESIGN.md gouverne le style. Aucune modification moteur, sauvegarde ou statistiques.
## Information Architecture
Couverture → sommaire (8 chapitres) → 24 pages MS-M01 à MS-M24. Sommaire accessible depuis chaque page ; précédent/suivant désactivés aux limites ; retour au menu du jeu. Pagination hors couverture et sommaire. Manuscrit source : MANUSCRIPT.md.
## Voice and Tone
Inspecteur, mission, preuves, menaces, lieux, notes, exfiltration. Employer les libellés du plateau : Observer, Avancer +N, Parcours, Butin, Notes d’enquête. Le symbole A est autorisé comme repère graphique, pas le nom traditionnel de la carte.
## Component Patterns
Bandeau {colors.shell}, papier {colors.paper}, texte {colors.ink}. Sommaire interactif avec accès direct à chaque page, cartes réelles, schémas déterministes, note facultative, pied de page et crédits. Pas de capture figée.
## State Patterns
Couverture/sommaire/page, limites de navigation, retour, changement de langue sans perte de page. Aucun état de partie modifié. Si contenu trop dense, fractionner la page ou les exemples plutôt que couper.
## Interaction Primitives
Boutons clavier/tactile, focus sur titre au changement de page, pas de geste obligatoire pour lire. Les exemples de glisser-déposer décrivent également Maj+Entrée.
## Accessibility Floor
Contraste WCAG AA à vérifier, focus visible, cibles 44 px visées, alternatives textuelles aux schémas, aucune information par couleur seule. Pas de scroll global ni interne aux tailles cibles ; à fort zoom, autoriser un reflow accessible plutôt qu’une troncature.
## Key Flows
1. Une enquêtrice ouvre Règles, découvre la couverture, choisit Mener l’enquête et lit les exemples, puis revient au menu sans affecter sa partie.
2. Un joueur hésite entre deux distances, consulte le chapitre V depuis l’accès aux règles disponible, comprend l’arrivée sur une menace et revient à sa partie sans perte de progression. Le point d’accès en partie reste à confirmer lors de l’intégration.
## Responsive & Platform
Vérifier les huit résolutions mobiles du projet, paysage, tablette, ordinateur, FR/EN, zoom et hors ligne. Préférer pagination supplémentaire si nécessaire ; 24 pages est la cible éditoriale, non une contrainte de lisibilité.
## Traçabilité
MS-RULES-01–18 validées par le porteur. Voir AUDIT.md et ASSETS.md.
