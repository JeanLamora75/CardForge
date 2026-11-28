# Thunderfighter — Console tactique V3 (option C)

Validation porteur : 28/11/2026. Périmètre : console inférieure uniquement, moteurs et ressources du radar inchangés.

| ID | Critère d'acceptation |
|---|---|
| TF-CONSOLE-01 | En-tête, compteurs et radar préservés. |
| TF-CONSOLE-02 | Refonte de la console inférieure uniquement. |
| TF-CONSOLE-03 | Trois régions permanentes : transmission/renfort, équipements, décision. |
| TF-CONSOLE-04 | Carte en attente agrandie dans le budget disponible. |
| TF-CONSOLE-05 | Pas de scroll global ou interne, pas de contenu tronqué. |
| TF-CONSOLE-06 | Géométrie du radar stable entre phases à viewport constant. |
| TF-CONSOLE-07 | Six emplacements fixes : quatre Alphas, deux Singularités. |
| TF-CONSOLE-08 | Distinguer absent, consommé, disponible et détenu non utilisable, sans dévoiler la pioche. |
| TF-CONSOLE-09 | Signaler les équipements utiles au blocage selon les actions légales. |
| TF-CONSOLE-10 | Fonction explicite et détail de la carte détenue consultable. |
| TF-CONSOLE-11 | Tactile, souris, clavier et glisser-déposer conservés. |
| TF-CONSOLE-12 | Transmission contextuelle selon phase, action et résultat. |
| TF-CONSOLE-13 | Instructions fondées sur les actions légales, sans décision forcée. |
| TF-CONSOLE-14 | Présenter tirs, armures, neutralisations via effets et transmission. |
| TF-CONSOLE-15 | Alerte de saturation visible. |
| TF-CONSOLE-16 | Commande spécifique par phase. |
| TF-CONSOLE-17 | Pas de confirmation de pioche, déploiement initial ou conservation ; garder les décisions sensibles. |
| TF-CONSOLE-18 | Réutiliser effets audio et visuels avec préférences utilisateur. |
| TF-CONSOLE-19 | Pas de nouvelle production graphique ; ressources locales existantes. |
| TF-CONSOLE-20 | Même composant Jouer et Apprendre, sauvegardes distinctes. |
| TF-CONSOLE-21 | FR/EN, accessibilité, PWA hors ligne. |
| TF-CONSOLE-22 | E2E sur huit résolutions, deux langues et modes ; preuve CI. |

## Décisions d'implémentation
Inventaire fixe sans révéler les cartes non détenues. Confirmation contextualisée pour les coups tactiques irréversibles. La console ne change pas le moteur et conserve la sauvegarde existante. Éviter toute automatisation si une alternative légale existe. Réutiliser les assets et les effets existants. Sur petits écrans, densité adaptée au viewport, sans masquer les actions. Publication main autorisée. Aucun uv ; workflow adapté manuellement. Statut : spécifié, validation technique à établir.

## V3.1 — Finitions validées le 28 novembre 2026

| ID | Critère |
|---|---|
| TF-CONSOLE-23 | Radar de géométrie identique entre phases à viewport constant. |
| TF-CONSOLE-24 | Hauteur de console réservée par résolution, indépendante du contenu. |
| TF-CONSOLE-25 | Une transmission remplace la précédente. |
| TF-CONSOLE-26 | Supprimer le titre Décision tactique. |
| TF-CONSOLE-27 | Arsenal tactique / Tactical arsenal. |
| TF-CONSOLE-28 | Six logements instrumentés. |
| TF-CONSOLE-29 | Couleurs de faction, y compris logements vides. |
| TF-CONSOLE-30 | Illustrations carrées sans écrasement. |
| TF-CONSOLE-31 | Témoins et libellés accessibles des quatre états. |
| TF-CONSOLE-32 | Consignes de manœuvre dans la transmission. |
| TF-CONSOLE-33 | Annuler compact dans une ligne de commande stable. |
| TF-CONSOLE-34 | Équipement sélectionné clairement signalé. |
| TF-CONSOLE-35 | Messages distincts extraction / déplacement source / destination. |
| TF-CONSOLE-36 | Pas de répétition des consignes. |
| TF-CONSOLE-37 | Garder drag/drop, clic et clavier. |
| TF-CONSOLE-38 | Commandes cohérentes avec le HUD. |
| TF-CONSOLE-39 | Jouer/Apprendre, FR/EN. |
| TF-CONSOLE-40 | Mesurer radar et console avant/après sélection, confirmation, annulation et action sur huit résolutions ; vérifier absence de débordement. |

Conserver règles et ressources existantes. Pas de nouvelle production graphique. Aucun uv. Les confirmations sensibles restent disponibles. Statut : critères validés, recette technique à démontrer.

## V3.2 — Carte principale et arsenal 2 × 3
Validation du porteur : 28 novembre 2026, TF-CONSOLE-41 à 52.

| ID | Critère |
|---|---|
| TF-CONSOLE-41 | Carte en attente prioritaire visuellement. |
| TF-CONSOLE-42 | Zone verticale dédiée, à côté de l'arsenal. |
| TF-CONSOLE-43 | Carte carrée agrandie, sans déformation. |
| TF-CONSOLE-44 | Budget fixe de console, indépendant de la phase. |
| TF-CONSOLE-45 | Arsenal en deux rangées de trois en portrait. |
| TF-CONSOLE-46 | Six logements permanents. |
| TF-CONSOLE-47 | États absent, prêt, verrouillé, consommé, actif préservés. |
| TF-CONSOLE-48 | Transmission contextuelle associée à la carte. |
| TF-CONSOLE-49 | Titre arsenal secondaire. |
| TF-CONSOLE-50 | Illustration principale lisible et dominante. |
| TF-CONSOLE-51 | Vérifier huit résolutions, absence de scroll et chevauchement. |
| TF-CONSOLE-52 | Même composant Jouer/Apprendre. |

Disposition retenue : carte à gauche, arsenal à droite, transmission sous les deux blocs et ligne de commande réservée. Adapter la densité aux écrans courts. Réutiliser les composants, conserver le moteur et les sauvegardes. Aucun uv. Validation de rendu à démontrer.

## V3.3 — Transmission et fluidité (TF-CONSOLE-53 à 66)
Validation du porteur : 28 novembre 2026.

| ID | Critère |
|---|---|
| TF-CONSOLE-53 | Bande de transmission entre radar et console en portrait, au-dessus de la console en paysage. |
| TF-CONSOLE-54 | Messages prioritaires liés à l'état réel. |
| TF-CONSOLE-55 | Titre, consigne fixe et narration secondaire distincts. |
| TF-CONSOLE-56 | Animation horizontale ponctuelle de la narration seulement. |
| TF-CONSOLE-57 | Respect des préférences de mouvement et pause à l'interaction. |
| TF-CONSOLE-58 | Vocabulaire tactique FR/EN. |
| TF-CONSOLE-59 | Carte dominante dans le tableau de bord. |
| TF-CONSOLE-60 | Agrandissement sans déformation. |
| TF-CONSOLE-61 | Déplacer les consignes hors du tableau de bord. |
| TF-CONSOLE-62 | Confirmation des ressources rares, remplacement et armure seulement ; choix explicite si ambigu. |
| TF-CONSOLE-63 | Placement ordinaire, figure et pioche directe ; aucune action implicite en cas d'ambiguïté. |
| TF-CONSOLE-64 | Libellés de validation spécifiques aux manœuvres. |
| TF-CONSOLE-65 | Géométrie réservée indépendante de la phase. |
| TF-CONSOLE-66 | Contrôles huit résolutions, Jouer/Apprendre, FR/EN. |

Ne pas modifier le moteur. Conserver les confirmations Alpha/Singularité conformément au lot validé. Préserver les effets de tir après placement direct. Aucun uv. Validation technique à démontrer.

## V3.4 — Instruments intégrés
Validation porteur : 28 novembre 2026.

| ID | Critère |
|---|---|
| TF-CONSOLE-67 | Ancrage inférieur du tableau de bord |
| TF-CONSOLE-68 | Position fixe carte |
| TF-CONSOLE-69 | Position fixe arsenal |
| TF-CONSOLE-70 | Supprimer espaces verticaux inutilisés |
| TF-CONSOLE-71 | Transmission sur une ligne |
| TF-CONSOLE-72 | Défilement continu droite vers gauche |
| TF-CONSOLE-73 | Transmission au-dessus du tableau de bord |
| TF-CONSOLE-74 | Radar principal dans tout espace restant |
| TF-CONSOLE-75 | Géométrie stable entre états |
| TF-CONSOLE-76 | Préférences de mouvement |
| TF-CONSOLE-77 | Jouer et Apprendre |
| TF-CONSOLE-78 | Huit résolutions |
| TF-CONSOLE-79 | Aucune rangée de commandes inférieure |
| TF-CONSOLE-80 | Commandes contextuelles dans les logements |
| TF-CONSOLE-81 | Logement carte 2:3 |
| TF-CONSOLE-82 | Radar SVG/CSS dans logement vide |
| TF-CONSOLE-83 | Cercles et balayage 360° |
| TF-CONSOLE-84 | Pioche par activation radar |
| TF-CONSOLE-85 | Apparition carte via effet existant |
| TF-CONSOLE-86 | Géométrie constante du logement |
| TF-CONSOLE-87 | Commandes spéciales intégrées |
| TF-CONSOLE-88 | Boucle unidirectionnelle sans retour |
| TF-CONSOLE-89 | Aucun espace vertical superflu |
| TF-CONSOLE-90 | Maximiser radar principal |
| TF-CONSOLE-91 | Tactile souris clavier |
| TF-CONSOLE-92 | Mouvement réduit et hors ligne |
| TF-CONSOLE-93 | FR/EN et Jouer/Apprendre |
| TF-CONSOLE-94 | Tests huit résolutions et états |

Le logement de la carte reçoit les commandes de pioche, recherche et engagement. Les confirmations sensibles restent explicites dans le logement actif ; les choix ambigus demeurent accessibles. Aucun changement du moteur ni uv. La validation de rendu et CI reste à établir.

## V3.5 — Commandes critiques permanentes
Validation porteur : 28 novembre 2026.

| ID | Critère |
|---|---|
| TF-CONSOLE-95 | Colonne fixe entre carte et arsenal |
| TF-CONSOLE-96 | Deux boutons verticaux Annuler / Valider |
| TF-CONSOLE-97 | Dimensions proches des logements arsenal |
| TF-CONSOLE-98 | Séparation visuelle des commandes |
| TF-CONSOLE-99 | État inactif grisé et désactivé |
| TF-CONSOLE-100 | État actif coloré rouge/ambre |
| TF-CONSOLE-101 | Pulsation douce de validation avec réduction de mouvement |
| TF-CONSOLE-102 | Validation uniquement pour décision sensible légale ; annulation possible dès sélection spéciale ou ambiguë |
| TF-CONSOLE-103 | Actions simples directes inchangées |
| TF-CONSOLE-104 | Libellé stable et sous-libellé contextuel FR/EN |
| TF-CONSOLE-105 | Style cockpit critique et témoins lumineux |
| TF-CONSOLE-106 | Contrôler huit résolutions sans modification de hauteur ni recouvrement |

Les commandes ne recouvrent plus la carte ni les équipements. Utiliser les fonctions existantes de validation et d'annulation ; conserver le moteur, les actions directes et les sauvegardes. Aucun uv. Recette et CI à démontrer.

## V3.6 — Annulation du dernier ordre
Validation porteur : 28 novembre 2026.

- TF-CONSOLE-107 : Corriger encadrement Aegis.
- TF-CONSOLE-108 : Harmoniser six équipements.
- TF-CONSOLE-109 : Proportions identiques.
- TF-CONSOLE-110 : Couleurs et témoins préservés.
- TF-CONSOLE-111 : Instantané complet avant ordre annulable.
- TF-CONSOLE-112 : Activer Annuler après ordre.
- TF-CONSOLE-113 : Restaurer en un appui.
- TF-CONSOLE-114 : Restaurer tirs, armures, réserve et pioche.
- TF-CONSOLE-115 : Invalider après révélation.
- TF-CONSOLE-116 : Un seul niveau.
- TF-CONSOLE-117 : Sauvegarde durable cohérente.
- TF-CONSOLE-118 : Annulation de sélection prioritaire.
- TF-CONSOLE-119 : Transmissions FR/EN.
- TF-CONSOLE-120 : Jouer et Apprendre.
- TF-CONSOLE-121 : Géométrie inchangée.
- TF-CONSOLE-122 : Tests de restauration et non-régression.

Assistance de manipulation distincte des règles originales ; aucun retour après révélation, fin de partie ou changement de session. L'instantané d'annulation est conservé en mémoire pendant la session ouverte ; la restauration elle-même est sauvegardée atomiquement. Une annulation ne crée pas de résultat statistique. Aucun uv. Tests et CI à démontrer.

## V3.7 — Assistance au ciblage
Autorisation du porteur : 28 novembre 2026.

- TF-CONSOLE-123 : Calcul prévisionnel par getActionShotAnalysis uniquement, sans mutation.
- TF-CONSOLE-124 : Prévisualiser destination légale au survol souris, au déplacement tactile et au focus clavier.
- TF-CONSOLE-125 : Ne pas prévisualiser une source de Singularité ni un choix ambigu.
- TF-CONSOLE-126 : Axe de tir pointillé, vert si efficace, ambre sinon.
- TF-CONSOLE-127 : Contributions individuelles et puissance/résistance sur la cible, sans cacher les valeurs des cartes.
- TF-CONSOLE-128 : Deux axes simultanés et distinction du déclencheur.
- TF-CONSOLE-129 : Transmission contextuelle FR/EN, statique pendant ciblage.
- TF-CONSOLE-130 : Effacer au départ, annulation, validation ou changement de contexte.
- TF-CONSOLE-131 : Conserver placements directs et Undo, géométrie et ressources locales.
- TF-CONSOLE-132 : Jouer/Apprendre, respecter les aides désactivées en entraînement.
- TF-CONSOLE-133 : Tests de calcul, interaction souris/tactile/clavier et non-régression.

Le tir prévisionnel n'est jamais un résultat acquis. Les cartes de déclenchement ne contribuent pas au calcul. Aucun uv ; validation réelle à démontrer.

## V3.8 — Menu de mission
Validation porteur : 28 novembre 2026.

- TF-CONSOLE-134 : Flèche retour ouvre menu de mission active.
- TF-CONSOLE-135 : Reprendre sans mutation.
- TF-CONSOLE-136 : Suspendre après écriture achevée et retourner au menu ; entraînement non sauvegardé.
- TF-CONSOLE-137 : Abandon explicite terminal.
- TF-CONSOLE-138 : Confirmation seulement pour abandon.
- TF-CONSOLE-139 : Résultat abandoned unique, sans défaite ni score.
- TF-CONSOLE-140 : Direction artistique des écrans de fin.
- TF-CONSOLE-141 : Sauvegarde terminale atomique, Undo invalidé.
- TF-CONSOLE-142 : Apprendre isolé sans statistiques.
- TF-CONSOLE-143 : FR/EN, hors ligne, focus et clavier.
- TF-CONSOLE-144 : Tests des trois sorties, reprise, abandon et statistiques.

L'abandon est une action administrative de fin de session, sans modification des règles de combat ni des zones de cartes. Les sauvegardes abandonnées restent lisibles et permettent de rejouer. Aucun uv. Validation CI à démontrer.
