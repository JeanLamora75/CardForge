# Thunderfighter — Manuel de l’Amiral V1

Validation porteur : 28 novembre 2026. Statut : spécification validée, rédaction et ressources en préparation ; intégration non demandée à ce stade.

- TF-RULES-01 : Manuel de l’Amiral.
- TF-RULES-02 : Terminal stratégique spatial.
- TF-RULES-03 : Navigation Skydeck.
- TF-RULES-04 : Sommaire neuf chapitres.
- TF-RULES-05 : 33 pages.
- TF-RULES-06 : Ressources ART-01 à 12, après contrôle CF-QUAL.
- TF-RULES-07 : Cartes et illustrations authentiques.
- TF-RULES-08 : Cohérence HUD.
- TF-RULES-09 : Adresse Amiral.
- TF-RULES-10 : Vocabulaire spatial.
- TF-RULES-11 : Pas de noms de cartes classiques dans les textes joueurs.
- TF-RULES-12 : Amiral adverse distinct.
- TF-RULES-13 : FR/EN 33 pages.
- TF-RULES-14 : Introduction et conseil par page.
- TF-RULES-15 : Exemples illustrés.
- TF-RULES-16 : Alliances.
- TF-RULES-17 : Grades et restrictions.
- TF-RULES-18 : Placement.
- TF-RULES-19 : Déclencheur exclu.
- TF-RULES-20 : Tirs efficaces, insuffisants, doubles.
- TF-RULES-21 : Alpha et Singularité.
- TF-RULES-22 : Blindages.
- TF-RULES-23 : Recherche et score.
- TF-RULES-24 : Règles vs assistances et conventions.
- TF-RULES-25 : Composant dédié.
- TF-RULES-26 : Contenu séparé.
- TF-RULES-27 : Menu et aide en jeu.
- TF-RULES-28 : Remplacer page générique et badge.
- TF-RULES-29 : Préserver état et Undo.
- TF-RULES-30 : Offline.
- TF-RULES-31 : Huit résolutions et accessibilité.
- TF-RULES-32 : Contrôle FR/EN et sources.
- TF-RULES-33 : BMAD et CI.

## Architecture éditoriale
33 pages, 9 chapitres (2/3/4/5/6/3/3/4/3). Chaque page : identifiant stable, titre, introduction, corps, conseil, description du visuel, FR/EN. Le joueur est Amiral ; le grade ennemi est Amiral adverse. Les sources et conventions ne sont pas des textes narratifs.

## Intégration future
Reprendre le contrat de navigation de SkydeckRulebook sans reprendre son parchemin. Terminal bleu nuit, cyan, ambre, contenu seul défilable si nécessaire, navigation fixe. Depuis le plateau, ouvrir une superposition sans démonter le composant de jeu (Undo en mémoire), sans nouvelle révélation ni écriture. Revenir au focus d'origine. FR/EN, hors ligne, réduction des animations, huit résolutions. Aucun changement du moteur. Tester navigation, conservation de l'état, couverture des 33 pages et cas de calcul. Attribution Gridcannon V2 — Tom Francis (2019), référence originale dans le pied de page ou crédits.

## Sources et limites
Référentiel game-rules/gridcannon.md §68 et moteur src/games/gridcannon/engine.ts ; card-view, Board et persistent-game-session ; modèle SkydeckRulebook et skydeck-manual. Les conventions de secours, ordre de réinsertion, simultanéité et assistance Undo sont propres à l'adaptation ou précisions de celle-ci. Pas de nouvelle consultation externe de la publication originale ni de validation juridique. CI non exécutée. BMAD résolu manuellement sans uv ; Camille adaptée de SMN à CardForge.

## V2 — Ajustement des pages et sommaire
Validation porteur : 28 novembre 2026.

- TF-RULES-34 : Bandeau du plateau.
- TF-RULES-35 : Retour immersif.
- TF-RULES-36 : Titre compact.
- TF-RULES-37 : Encadrement proportionné.
- TF-RULES-38 : Sommaire neuf chapitres dépliables.
- TF-RULES-39 : Un seul chapitre ouvert.
- TF-RULES-40 : Illustration déplacée en page 1.
- TF-RULES-41 : Mesurer hauteur réelle.
- TF-RULES-42 : Modes normal compact ajusté.
- TF-RULES-43 : Réduire espaces décoratifs.
- TF-RULES-44 : Adapter illustrations.
- TF-RULES-45 : Préserver lisibilité.
- TF-RULES-46 : Supprimer petits défilements.
- TF-RULES-47 : Défilement de secours.
- TF-RULES-48 : Barres de défilement thématiques.
- TF-RULES-49 : Typographie du jeu.
- TF-RULES-50 : Encadrements authentiques.
- TF-RULES-51 : Conseil tactique compact.
- TF-RULES-52 : Navigation cockpit.
- TF-RULES-53 : Pagination intégrée.
- TF-RULES-54 : 33 pages et textes inchangés.
- TF-RULES-55 : FR/EN.
- TF-RULES-56 : Aide en partie et offline.
- TF-RULES-57 : Recette 33 pages × 8 résolutions × 2 langues.

Mesurer le contenu réel après chargement des images et polices, essayer les trois densités dans l’ordre, conserver la taille du texte et autoriser le défilement si nécessaire. Sommaire replié initialement ; un chapitre ouvert au maximum. Aucun changement des règles ni du manuscrit. Pas de nouvelles ressources. Tests de recette à exécuter ; aucun uv.
