# Thunderfighter — ressources Manuel de l’Amiral V1

## Contenu

- `tf-manual-command-bridge.png` — PNG — 1672×941 — mode RGB
- `tf-manual-enemy-armor.png` — PNG — 1672×941 — mode RGB
- `tf-manual-fleet-assembly.png` — PNG — 1672×941 — mode RGB
- `tf-manual-hero-mission.png` — PNG — 1672×941 — mode RGB
- `tf-manual-icon-01-mission.svg` — SVG — viewBox 0 0 128 128
- `tf-manual-icon-02-alliances.svg` — SVG — viewBox 0 0 128 128
- `tf-manual-icon-03-cards.svg` — SVG — viewBox 0 0 128 128
- `tf-manual-icon-04-deployment.svg` — SVG — viewBox 0 0 128 128
- `tf-manual-icon-05-fire.svg` — SVG — viewBox 0 0 128 128
- `tf-manual-icon-06-systems.svg` — SVG — viewBox 0 0 128 128
- `tf-manual-icon-07-armor.svg` — SVG — viewBox 0 0 128 128
- `tf-manual-icon-08-console.svg` — SVG — viewBox 0 0 128 128
- `tf-manual-icon-09-results.svg` — SVG — viewBox 0 0 128 128
- `tf-manual-interception.png` — PNG — 1672×941 — mode RGB
- `tf-manual-nav-back.svg` — SVG — viewBox 0 0 420 120
- `tf-manual-nav-next.svg` — SVG — viewBox 0 0 420 120
- `tf-manual-nav-prev.svg` — SVG — viewBox 0 0 420 120
- `tf-manual-nav-toc.svg` — SVG — viewBox 0 0 420 120
- `tf-manual-page-frame.svg` — SVG — viewBox 0 0 1414 2000
- `tf-manual-tactical-separator.svg` — SVG — viewBox 0 0 1200 64
- `tf-manual-terminal-texture.png` — PNG — 1448×1086 — mode RGB
- `tf-manual-tip-frame.svg` — SVG — viewBox 0 0 1100 320
- `tf-manual-title-banner.svg` — SVG — viewBox 0 0 1200 220

## Contrôles réalisés

- Présence de chaque fichier attendue.
- Ouverture/décodage vérifiée pour tous les PNG.
- Dimensions contrôlées.
- Fichiers SVG valides en texte UTF-8 avec viewBox explicite.
- Les éléments de cadre/navigation ont été produits en vectoriel pour respecter CF-QUAL-10 et éviter des rasters inutiles.
- Les illustrations narratives et la texture ont été produites comme ressources séparées.

## Limites à vérifier côté intégration

- Je n’ai pas exécuté l’intégration applicative ni la CI.
- Je n’ai pas testé le rendu final dans la page réelle du manuel.
- Les quatre SVG de navigation contiennent des libellés français statiques. Le manuel V2 utilise des boutons HTML traduits FR/EN et des encadrements CSS ; ne pas afficher ces libellés SVG en anglais. Les autres éléments décoratifs restent disponibles.