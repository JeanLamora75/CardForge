---
status: implemented-pending-verification
updated: 2026-11-29
---
# DESIGN — Grim Delve : Le Grimoire des profondeurs
Décisions GD-RULES-01 à 34 validées par le porteur. Maquette de référence à valider avant production.
## Brand & Style
Livre de donjon Dark Fantasy, cuir sombre, parchemin lisible, or ancien, ornements discrets. Réutiliser logo, typographie locale, cartes et emblèmes Grim Delve. Aucun texte figé dans les images.
## Colors
Palette proposée et validée dans le cadrage : cuir #211812, bois #493326, parchemin #D5C09B, or #A88A47, sang #792D30. Texte sombre sur parchemin ; contraste WCAG AA à vérifier.
## Typography
Police thématique existante pour titres, police lisible pour corps ; langues FR/EN, tailles adaptatives sans réduction excessive.
## Layout & Spacing
Portrait prioritaire, paysage en deux zones si possible, bandeau retour/logo, zone de lecture paginée, navigation fixe. Aucun scroll global/interne ; répartir le contenu en pages supplémentaires si nécessaire plutôt que tronquer ou réduire la lisibilité.
## Components
Sommaire à huit chapitres, page pédagogique, carte réelle en lecture seule, schéma de combat, encadré À retenir, navigation précédente/sommaire/suivante, pagination. Conseils distincts des règles.
## Ressources candidates
| ID | Chemin proposé sous public/assets/manual/grim-delve/ | Dimensions cibles | Usage |
|---|---|---|---|
| GD-MANUAL-ART-01 | parchment-texture.png | 1024×1536 | Opaque, fond clair |
| GD-MANUAL-ART-02 | leather-texture.png | 1024×1536 | Opaque, reliure |
| GD-MANUAL-ART-03 | page-frame.png | 1024×1536 | Alpha réel, centre transparent |
| GD-MANUAL-ART-04 | expedition.png | 1536×864 | Opaque, conditionnel si aucun visuel existant ne convient |
Comparer CSS/SVG et ressources existantes avant génération ; aucune production déclarée prête. Inventaire physique et contrôle de chaque fichier requis. Manifestes dans docs/assets/grim-delve/. Respect CF-QUAL-01 à 13.

## Révision V2 — 29 novembre 2026
Validation explicite du porteur : GD-RULES-35 à 68. Sommaire unique illustré (35–40), zone utile et pagination (41–45), cartes et démonstrations (46–53), règle/à retenir/conseil (54–56), navigation et accès direct (57–58), 24 pages enrichies (59–60), audio et composant partagé FR/EN (61–64). Réutilisation exclusive des ressources existantes. Revue statique des exemples contre engine.ts et tests déterministes ajoutés. GD-RULES-65 à 67 : exécution de la matrice huit résolutions, validation métier complète et non-régressions encore requises. GD-RULES-68 : présente mise à jour. Aucun changement du moteur ou des sauvegardes. Pas de uv. Les statuts historiques ci-dessus sont remplacés par ce statut V2 ; aucune recette réussie revendiquée.

## Révision V3 — 29 novembre 2026
GD-RULES-69 à 104 validées. Remplacement de la cascade CSS ; cinq modèles affectés aux 24 pages ; légendes indépendantes, présentation horizontale des cibles, piles du donjon, sélection directe par numéro, conservation du sommaire et de l'audio. Conseil introductif enrichi. Tests Playwright ajoutés pour 24 × 8 × 2 configurations, décodage, géométrie, chevauchements, débordements, captures et taille minimale des cartes. Les deux causes de refus restent distinguées par les messages de puissance et de faction. Revue statique des exemples contre le moteur et tests déterministes existants ; exécution et validation graphique non confirmées. GD-RULES-97 à 103 restent soumis à recette réelle. Aucun uv, aucune modification métier, aucun nouvel asset. GD-RULES-104 : documentation actualisée.
