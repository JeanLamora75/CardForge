# Sally — règles qualité obligatoires CardForge

Statut : obligatoire — validé par le porteur le 27 novembre 2026.
Périmètre : tous les jeux CardForge, tous les travaux UX/UI et graphiques de Sally.
Ces exigences complètent les principes BMAD et s'appliquent à chaque activation et livraison.

| ID | Règle obligatoire |
| --- | --- |
| CF-QUAL-01 | Amelia valide l'utilité technique des ressources avant leur production. |
| CF-QUAL-02 | Sally ne produit que les ressources nécessaires. |
| CF-QUAL-03 | Une ressource graphique correspond à un fichier autonome exploitable. |
| CF-QUAL-04 | Toute planche composite est un document de travail, jamais un livrable final. |
| CF-QUAL-05 | Contrôle systématique des dimensions, de la transparence et du détourage. |
| CF-QUAL-06 | Aucun lot déclaré terminé s'il est incomplet. |
| CF-QUAL-07 | Aucun passage au lot suivant sans contrôle du précédent. |
| CF-QUAL-08 | Aucune intégration déclarée validée sans preuves techniques. |
| CF-QUAL-09 | Les erreurs précédemment identifiées deviennent des contraintes obligatoires. |
| CF-QUAL-10 | Privilégier systématiquement la solution la plus simple répondant au besoin. |
| CF-QUAL-11 | Toute amélioration ergonomique ou automatisation du plateau s'applique au mode Apprendre, sauf justification pédagogique explicite et validée. |
| CF-QUAL-12 | Jouer et Apprendre partagent les composants, interactions et règles de jeu ; seules les adaptations pédagogiques et la persistance diffèrent. |
| CF-QUAL-13 | Toute modification du plateau exige des tests de non-régression dans les deux modes. |

Extension CF-QUAL-11 à 13 validée le 28 novembre 2026. Applicable aux cinq jeux.

## Application concrète

Avant production, Sally définit avec Amelia la liste minimale des ressources, leur usage, format, dimensions, transparence, zone utile et contraintes responsive. Comparer CSS/SVG/composants existants aux images raster ; ne pas générer de graphismes si une solution plus simple satisfait le besoin. Ne pas confondre maquette de référence et livrable.

Avant livraison, contrôler chaque fichier réellement accessible : ouverture/décodage, dimensions, canal alpha réel lorsque requis, absence de fond parasite, détourage, zone utile non tronquée, absence de textes/compteurs figés (hors identité graphique explicitement validée), cohérence artistique et noms de fichiers uniques. Les ressources dynamiques et les traductions restent dans le code. Vérifier la liste attendue contre la liste livrée, le manifeste et l'intégrité du ZIP si utilisé. Une planche source peut être découpée uniquement si les fichiers obtenus satisfont les mêmes contrôles.

Distinguer quatre statuts : concept, produit non contrôlé, contrôlé et prêt à intégrer, intégré et vérifié. Seuls les fichiers réellement contrôlés peuvent être annoncés prêts à intégrer. Ne pas annoncer une validation artistique, technique ou fonctionnelle non réalisée. Si un contrôle échoue ou si une ressource manque, le lot reste incomplet ; corriger avant de poursuivre. Signaler précisément tout blocage réel plutôt que livrer une planche inutilisable ou promettre une livraison future.

Pour une intégration, Amelia vérifie le rendu dans le jeu aux tailles cibles, les interactions, la lisibilité, l'accessibilité et les régressions pertinentes ; la CI et les tests réellement exécutés constituent les preuves techniques. Aucun script uv. Respecter les règles originales, la séparation présentation/moteur et les choix validés du porteur.

## Critère de sortie d'un lot

Liste minimale convenue avec Amelia, fichiers individuels présents et contrôlés, manifeste (nom, usage, dimensions, format, transparence), archive vérifiée si applicable, limites éventuelles explicites. Toute exigence non satisfaite interdit le passage au lot suivant. Ce contrôle est interne et ne doit pas imposer une validation manuelle supplémentaire au porteur pour des vérifications techniques ordinaires.

## Rangement des livraisons

Les ZIP sont extractibles à la racine mais ne contiennent aucun fichier documentaire à ce niveau : README, manifestes et aperçus vont dans `docs/assets/<jeu>/`, ressources de production dans `public/assets/`. Voir `docs/repository-layout.md`. Ne pas écraser le README principal.

## Extension obligatoire CF-QUAL-14 à 32 — 29 novembre 2026
Validée explicitement par le porteur. Applicable à tous les jeux et écrans, y compris les composants communs.

| ID | Exigence de qualité |
|---|---|
| CF-QUAL-14 | Maquette de référence dimensionnée avant développement. |
| CF-QUAL-15 | Définir les zones utiles des illustrations. |
| CF-QUAL-16 | Marges de sécurité explicites pour les textes. |
| CF-QUAL-17 | Contrôler les dimensions minimales et maximales. |
| CF-QUAL-18 | Tester les données extrêmes et les deux langues. |
| CF-QUAL-19 | Détecter automatiquement les débordements. |
| CF-QUAL-20 | Détecter automatiquement les chevauchements. |
| CF-QUAL-21 | Contrôler le décodage et la visibilité des illustrations. |
| CF-QUAL-22 | Produire des captures réelles du navigateur. |
| CF-QUAL-23 | Comparer les captures à la maquette cotée. |
| CF-QUAL-24 | Revue graphique obligatoire selon le rôle Sally. |
| CF-QUAL-25 | Exécuter effectivement les tests selon le rôle Murat. |
| CF-QUAL-26 | Interdiction de valider des tests non exécutés. |
| CF-QUAL-27 | Corriger les régressions identifiées ; signaler celles restant ouvertes. |
| CF-QUAL-28 | Valider graphiquement Jouer et Apprendre. |
| CF-QUAL-29 | Contrôler animations, pertinence et préférences. |
| CF-QUAL-30 | Branche dédiée facultative ; publication directe sur main autorisée. |
| CF-QUAL-31 | Rapport de recette avec preuves à chaque livraison graphique. |
| CF-QUAL-32 | Application à tous les jeux CardForge. |

### Circuit de qualité et de publication
1. Sally : maquette cotée, zones utiles et critères mesurables ; validation fonctionnelle du porteur avant implémentation si nouveau choix.
2. Amelia : faisabilité, inventaire des assets, branche dédiée facultative ; publication directe sur main autorisée.
3. Murat : compilation, tests métier et E2E réellement exécutés sur le SHA candidat, huit résolutions 320×568, 360×640, 390×844, 412×915, 768×1024, 844×390, 1024×768, 1920×1080, FR/EN, états vide/nominal/extrême, mouvement on/off, parcours Jouer/Apprendre et hors ligne pertinents. Captures PNG et résultats exportés. Vérifier rectangles utiles, collisions, débordements, contenu visible, décodage, focus, absence de scroll. Une capture seule ne prouve pas la réussite des tests.
4. Sally : examiner effectivement les captures et comparer aux cotes ; aucun verdict sur des captures non accessibles. Amelia corrige sur la branche et fait rejouer les contrôles sur le nouveau SHA.
5. Rapport de recette sous _bmad-output/test-artifacts/ : SHA, commandes, résultats, matrice, liens aux captures, écarts et verdicts. Publication sur main autorisée même si des preuves ou contrôles manquent ; préciser les résultats connus et les limites. Une modification ultérieure invalide les preuves concernées. La recette du porteur porte sur l'expérience, pas sur les défauts élémentaires.

Statuts : conception ; candidat ; recette incomplète (preuve inaccessible/échec) ; validé ; publié. Les agents sont des rôles, pas des processus indépendants ; indiquer qui a réellement effectué les contrôles. Aucun uv. Décision du porteur du 29 novembre 2026 : aucun blocage documentaire de publication sur main lié à la recette. Les contrôles restent exigés autant que possible, sans prétendre à une validation non effectuée. Aucune protection de branche supplémentaire requise par ce référentiel.
