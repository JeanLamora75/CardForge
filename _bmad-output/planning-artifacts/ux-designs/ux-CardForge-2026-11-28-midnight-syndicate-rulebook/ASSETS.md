# Catalogue graphique minimal — Sally / Amelia
Statut : validation technique de principe par analyse du dépôt ; aucun fichier produit ni inspecté visuellement. Deux nouveaux PNG seulement, sous réserve de contrôle réel des ressources réutilisées. Dimensions proposées.
| ID | Fichier sous public/assets/manual/midnight-syndicate/ | Dimensions | Mode | Usage |
|---|---|---|---|---|
| MS-MAN-G01 | dossier-paper.png | 1080×1440 | RGB opaque | papier patiné clair, texture subtile, zone centrale uniforme, aucun texte, réutilisable toutes pages |
| MS-MAN-G02 | dossier-cover-folder.png | 1080×1440 | RGBA | chemise cartonnée vieillie, trombone intégré, zone vide pour titre HTML et tampon CSS, transparence réelle autour de la silhouette, pas de texte |
Lot 1 : G01. Lot 2 : G02. Contrôler chaque fichier avant passage au suivant. Les dimensions sont des cibles, pas des métadonnées constatées.
## Réutilisations constatées par inventaire des noms GitHub
- 53 illustrations (36 lieux, 12 menaces, 4 preuves, voiture) et dos + quatre cadres dans cards/midnight-syndicate.
- boards/midnight-syndicate/portrait.png, landscape.png, victory-portrait.png, dead-end-portrait.png et scènes de menaces ; vérifier recadrage et lisibilité.
- icons/midnight-syndicate/{back,observe,explore,route,loot,notes,mark,return-note,warning,victory,inspect,loop,menu}.png ; boutons primary/secondary/utility ; bandeaux et cadres existants.
- Couverture/identité du menu via composants existants : confirmer chemin et adéquation visuelle lors de l’intégration.
## À réaliser en code, sans image supplémentaire
Tampon CONFIDENTIEL localisé, pagination, textes, flèches de parcours, emplacements des notes, marqueurs, cadre photo, ombres, checklist, compteurs et schémas. Utiliser les vrais noms et illustrations de midnight-card-art.ts.
## Contrôles
CF-QUAL-01–13 : fichiers autonomes, dimensions et canal alpha vérifiés, absence de texte, manifeste SHA-256 calculé sur vrais fichiers ; vérifier l’optimisation WebP et précache de la catégorie manual, ne pas supposer son inclusion. Originaux dans public/assets, documents dans docs/assets/midnight-syndicate/ ; manifeste BMAD au chemin historique. Pas de planche composite finale. Aucune production avant accord sur le catalogue.
