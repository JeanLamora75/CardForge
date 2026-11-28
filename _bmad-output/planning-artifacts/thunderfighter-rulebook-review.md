# Relecture Mary et Camille — Manuel de l'Amiral V1

28 novembre 2026 — revue documentaire, non exécution.

| Pages | Sources consultées | Résultat |
|---|---|---|
| 1–9 | engine.ts, thunderfighter-card-view.ts | 54 cartes, 36 chasseurs, 12 officiers, 6 équipements ; alliances Phoenix (Nova/Vector) et Orion (Aegis/Solaris), restrictions 11/12/13 cohérentes |
| 10–14 | createInitialState, getFigurePlacementOptions, getLegalActions, transition | Centre rempli, centre exclu de l'attraction, priorité faction/alliance/valeur, secteurs libres, secours CardForge, remplacement facultatif unique, égalité de pose et case vide |
| 15–20 | getShotAnalysis, shotContribution, applyShots | Deux intermédiaires, déclencheur exclu, pas de diagonale, centre sans tir, simultanéité ; 5+6=11, 7+6=13, 7+6=13, 7+0=7 |
| 21–23 | specialActions, usefulArmorRecourses, transition | Extraction entière sommet vers fond, déplacement du sommet, recours utiles avant blindage |
| 24–26 | armorCandidates, resistance, transition | Grade initial et non résistance actuelle pour priorité ; cumul ; seuils 20/20/19 |
| 27–30 | ThunderfighterBoard.tsx, persistent-game-session.ts, learning.ts | Assistance, validation, Undo et menu décrits selon code ; rendu et fonctionnement non attestés par tests |
| 31–33 | applyShots, isDeadlock, transition, getThunderfighterResult, stockage terminal | Recherche, retour des chasseurs, score 0–6 en victoire, défaite et abandon distincts |

Contrôle structurel par relecture du manuscrit publié : 33 pages, 33 sections FR, 33 EN, 33 introductions Amiral, 33 Admiral ; neuf chapitres 2/3/4/5/6/3/3/4/3. Aucune simulation du moteur ni CI exécutée.

Points à surveiller à l'intégration : exemples avec identités physiques distinctes ; emplacement de déclenchement légal et deux intermédiaires ; ne pas attribuer de tir à une pose centrale ni additionner la pile entière ; ne jamais divulguer la pioche cachée. Les conventions CardForge signalées par §68 du référentiel (secours, simultanéité, ordre de retour, cas limites) sont distinguées des règles originales ; Undo, ciblage et menu relèvent de l'interface. Attribution Tom Francis, Gridcannon V2 (2019) ; pas de nouvelle vérification externe de la source ni des droits. Les références et règles sont approuvées pour préparation graphique, non pour certification de la version compilée.

À compléter avant recette : scénario de recherche lorsque le dernier contact vivant est neutralisé alors qu'un renfort est en attente ; le moteur met ce renfort dans le tampon de recherche. Le manuel doit le signaler en note page 31. Les huit résolutions, accessibilité, continuité de l'Undo et fonctionnement offline sont à tester par Amelia/Murat.
