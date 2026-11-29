# Grim Delve — Les Chroniques des profondeurs
Statut : direction graphique et catalogue validés par le porteur le 28 novembre 2026 ; production et recette en cours.
## Décision
Option A : Sanctuaire des aventuriers. Maquette immersive validée. Les données fictives 42/24/15/3 et 61,5 % ne doivent jamais être incrustées dans les assets. Abandon du cadran à aiguille : GD-STAT-09/10 remplacés par GD-STAT-26/27. Les autres propositions GD-STAT-01 à 25 restent le cadrage de référence, à confirmer si elles ne découlent pas directement de la maquette et de la validation explicite.
## Exigences validées
GD-STAT-26 cristal magique ; 27 illumination proportionnelle au taux de victoire ; 28 pulsation lente ; 29 scintillement discret du calice ; 30 vacillement des lumières ; 31 apparition progressive des compteurs ; 32 respect du réglage Animations et de la préférence système ; 33 cristal éteint sans partie achevée ; 34 paysage adapté ; 35 aucun texte/chiffre incrusté ; 36 ressources autonomes ; 37 aucun défilement dans les deux orientations.
## Catalogue approuvé techniquement par revue statique
Chemins relatifs à public/assets/statistics/grim-delve/.
| ID | Fichier | Dimensions cibles | Alpha | Usage |
|---|---|---|---|---|
| GD-STAT-ART-01 | sanctuary.png | 1024x1792 | non | Fond sombre, architecture, statues et torches latérales, espace central dégagé |
| GD-STAT-ART-02 | stone-tablet.png | 768x512 | oui | Stèle vierge pour total dynamique |
| GD-STAT-ART-03 | victory-chalice.png | 512x512 | oui | Victoires |
| GD-STAT-ART-04 | defeat-skull.png | 512x512 | oui | Défaites |
| GD-STAT-ART-05 | abandoned-shield.png | 512x512 | oui | Abandons |
| GD-STAT-ART-06 | magic-crystal.png | 512x768 | oui | Cristal neutre, masque CSS/SVG pour illumination |
| GD-STAT-ART-07 | crystal-pedestal.png | 512x256 | oui | Socle séparé |
Dimensions à contrôler après génération, adapter sans distorsion. Aucun élément de navigation ni relique dans le fond. Réutiliser logo, boutons et ornements existants ; parchemin du grimoire sous réserve de présence effective. CSS pour panneaux, barres et animations. Prévoir contraste et recadrage paysage avec fond décoratif ; pas de texte sur les zones lumineuses.
## Intégration
Composant dédié GrimDelveStatistics ; statisticsOverview existant ; total = victoires + défaites + abandons, taux = victoires/(victoires + défaites), null si dénominateur nul, parts sur total. Entraînements exclus. Aucun changement des données. Affichage numérique et libellés indépendants de la couleur, FR/EN, focus visible, état chargement/erreur/vide. Aucun scroll global/interne ; tester huit résolutions et paysage ; respecter safe areas. Musique menu si catalogue audio disponible. Vérifier précache PWA et optimisation des images. Pas de migration.
## Lots
1 fond ; 2 stèle et trois reliques ; 3 cristal et socle ; 4 contrôle et archive ; 5 intégration ; 6 recette. CF-QUAL-01 à 13 : contrôle réel avant lot suivant, fichiers autonomes, manifeste dans docs/assets/grim-delve/statistics-v1/. Pas de uv. Revue statique Amelia uniquement, aucun test ni intégration revendiqué à ce stade. Aucun ticket Jira modifié.

## Révision V3 — 29 novembre 2026
GD-STAT-38 à 60 : V2 publiée, capture utilisateur montrant disparition des trois reliques. GD-STAT-61 à 80 validées explicitement : restauration des reliques et dimensions (61–65), autels et ombres (66–68), cristal conservé, panneau allégé et décor visible (69–71), barre ornementée (72), équilibre vertical et bougies (73–74). Tests Playwright ajoutés : taux 0/25/50/75/100 %, historique vide/abandons seuls, huit résolutions FR/EN, décodage, dimensions, visibilité et hit-test des trois images, captures PNG, animations, absence de scroll, sauvegarde inchangée et hors ligne (75–79). GD-STAT-80 : documentation actualisée ; CI et validation des captures à confirmer. Aucun nouvel asset, aucune modification métier. Pas de uv. Les tests ajoutés ne sont pas déclarés exécutés. Cette section remplace les statuts historiques de production ci-dessus.
