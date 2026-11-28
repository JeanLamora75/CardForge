---
status: draft
updated: 2026-11-28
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
