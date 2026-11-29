# Midnight Syndicate — The Daily Chronicle — ressources V1

Deux PNG maîtres indépendants, RGB opaques, sans texte fonctionnel. G01 : newspaper-paper.png (1080 × 1440), G02 : detective-photo.png (1200 × 900). Le papier conserve des plis et une patine marquée ; la photographie présente un inspecteur de dos, une rue nocturne et une automobile. Les cadres, titres, valeurs et tampons sont à réaliser en HTML/CSS/SVG.

G03 : réutiliser une illustration urbaine existante après contrôle visuel. G04 : coupures de presse CSS. Aucun PNG supplémentaire nécessaire à ce stade.

Extraire à la racine du dépôt après vérification d’absence de conflit. Fusionner les deux entrées de statistics-assets-manifest-v1.json dans le manifeste historique sans écraser les autres entrées. Générer les WebP via npm run assets:optimize ; vérifier le précache et les tests de production. Ne pas supposer que les PNG seront automatiquement intégrés. Aucun fichier applicatif ni README racine dans ce ZIP.

Contrôles : décodage PNG, dimensions, mode RGB, SHA-256, intégrité ZIP ; validation visuelle en application et CI restantes.
