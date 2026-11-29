// Bilingual manuscript: BMAD Midnight Syndicate rulebook, MS-M01–24.
export const midnightManualChapters = [["Votre mission","Your mission","inspect"],["Les rues de la ville","City streets","route"],["Les pièces à conviction","Evidence","loot"],["Le Syndicat","The Syndicate","warning"],["Mener l’enquête","Conduct the investigation","observe"],["Marquer son chemin","Mark a path","notes"],["L’exfiltration","Extraction","victory"],["Conseils de l’inspecteur","Inspector’s advice","help"]] as const;
export const midnightManualPages = [
  {
    "id": "MS-M01",
    "chapter": 1,
    "fr": {
      "title": "Votre mission",
      "body": "Rassemblez les quatre preuves du Syndicat, puis atteignez la voiture d’exfiltration visible en explorant. Votre enquête se déroule seul, dans une ville nocturne.",
      "tip": "Repérer une preuve ne suffit pas."
    },
    "en": {
      "title": "Your mission",
      "body": "Collect all four pieces of evidence, then reach the revealed getaway car by exploring. You investigate alone in a city at night.",
      "tip": "Spotting evidence is not enough."
    },
    "cards": [
      "joker-1"
    ]
  },
  {
    "id": "MS-M02",
    "chapter": 1,
    "fr": {
      "title": "Le dossier de départ",
      "body": "Le parcours commence avec 53 cartes mélangées et cachées : 36 lieux, 12 menaces, 4 preuves et une exfiltration. Les pistes, les preuves et les notes sont vides. La première observation est automatique.",
      "tip": "Aucune identité cachée n’est connue."
    },
    "en": {
      "title": "The starting dossier",
      "body": "The route starts with 53 shuffled, hidden cards: 36 locations, 12 threats, 4 pieces of evidence and one getaway car. Leads, evidence and notes are empty. The first observation is automatic.",
      "tip": "No hidden identity is known."
    },
    "cards": [
      "back",
      "back"
    ]
  },
  {
    "id": "MS-M03",
    "chapter": 2,
    "fr": {
      "title": "Les lieux de la ville",
      "body": "Chaque lieu porte une distance de 2 à 10. Les couleurs et familles n’accordent aucun pouvoir et ne limitent pas les déplacements. Les illustrations identifient les lieux.",
      "tip": "La valeur indique une distance, pas un score."
    },
    "en": {
      "title": "City locations",
      "body": "Each location bears a distance from 2 to 10. Colors and families grant no powers and impose no movement restrictions. Artwork identifies locations.",
      "tip": "The value is a distance, not a score."
    },
    "cards": [
      "hearts-4",
      "diamonds-5",
      "clubs-6",
      "spades-7"
    ]
  },
  {
    "id": "MS-M04",
    "chapter": 2,
    "fr": {
      "title": "Le parcours circulaire",
      "body": "La première carte est votre position actuelle. La deuxième est la piste suivante. Vous avancez dans un seul sens ; les cartes dépassées reviennent à la fin dans leur ordre initial, sans changer de visibilité.",
      "tip": "Comptez depuis la position actuelle, indice zéro."
    },
    "en": {
      "title": "The circular route",
      "body": "The first card is your current position. The second is the next lead. Move in one direction only; passed cards return to the end in their original order, retaining visibility.",
      "tip": "Count from the current position, index zero."
    },
    "cards": []
  },
  {
    "id": "MS-M05",
    "chapter": 2,
    "fr": {
      "title": "Lire les informations",
      "body": "Les cartes cachées restent inconnues. Les cartes visibles peuvent être inspectées. Le parcours se raccourcit quand vous collectez un lieu ou une preuve, ou marquez un chemin ; restituer une note l’allonge.",
      "tip": "Les distances changent après un retrait."
    },
    "en": {
      "title": "Reading information",
      "body": "Hidden cards remain unknown. Revealed cards may be inspected. The route shrinks when you collect a location or evidence, or mark a path; returning a note extends it.",
      "tip": "Distances change after removal."
    },
    "cards": [
      "back",
      "hearts-4",
      "hearts-1"
    ]
  },
  {
    "id": "MS-M06",
    "chapter": 3,
    "fr": {
      "title": "Les premières preuves",
      "body": "La Photo compromettante et la Boîte d’allumettes sont deux des quatre preuves. Leur symbole A les identifie. Une preuve visible est collectée lorsque vous arrivez dessus par exploration, puis quitte le parcours.",
      "tip": "Observer ne collecte rien."
    },
    "en": {
      "title": "The first pieces of evidence",
      "body": "The Incriminating photograph and Matchbox are two of the four pieces of evidence. Their A symbol identifies them. Revealed evidence is collected when you land on it by exploring, then leaves the route.",
      "tip": "Observing collects nothing."
    },
    "cards": [
      "hearts-1",
      "diamonds-1"
    ]
  },
  {
    "id": "MS-M07",
    "chapter": 3,
    "fr": {
      "title": "Compléter le dossier",
      "body": "Le Télégramme codé et le Ticket de consigne complètent les quatre preuves. Leur ordre de collecte est libre. Toutes comptent dans le score final ; quatre preuves sont indispensables à la victoire.",
      "tip": "Vérifiez le compteur Preuves 4/4."
    },
    "en": {
      "title": "Completing the dossier",
      "body": "The Coded telegram and Luggage ticket complete the four pieces of evidence. Collect them in any order. All count toward the final score; all four are required to win.",
      "tip": "Check the Evidence counter for 4/4."
    },
    "cards": [
      "clubs-1",
      "spades-1"
    ]
  },
  {
    "id": "MS-M08",
    "chapter": 4,
    "fr": {
      "title": "Les douze menaces",
      "body": "Les menaces sont signalées par !. Elles ont toutes le même effet : arriver sur une menace visible en explorant provoque une défaite immédiate. Les observer ou les dépasser ne suffit pas à perdre.",
      "tip": "Évitez les destinations menaçantes visibles."
    },
    "en": {
      "title": "The twelve threats",
      "body": "Threats are marked !. They all have the same effect: landing on a revealed threat while exploring causes immediate defeat. Observing or passing one does not itself cause defeat.",
      "tip": "Avoid revealed threat destinations."
    },
    "cards": [
      "hearts-11",
      "hearts-12",
      "hearts-13",
      "diamonds-11",
      "diamonds-12",
      "diamonds-13"
    ]
  },
  {
    "id": "MS-M09",
    "chapter": 4,
    "fr": {
      "title": "Reconnaître le danger",
      "body": "Une destination cachée ne déclenche aucun effet immédiat, même si elle dissimule une menace. Observer une menace ne déclenche pas sa sanction ; une impasse peut néanmoins être détectée après une action.",
      "tip": "Ne confondez pas danger repéré et arrivée fatale."
    },
    "en": {
      "title": "Recognizing danger",
      "body": "A hidden destination has no immediate effect, even if it conceals a threat. Observing a threat does not trigger its penalty; a dead end may nevertheless be detected after an action.",
      "tip": "Distinguish a spotted threat from a fatal landing."
    },
    "cards": [
      "clubs-11",
      "clubs-12",
      "clubs-13",
      "spades-11",
      "spades-12",
      "spades-13"
    ]
  },
  {
    "id": "MS-M10",
    "chapter": 5,
    "fr": {
      "title": "Observer",
      "body": "Si votre position actuelle est cachée, Observer révèle les deux premières cartes sans les déplacer. Si la seconde est déjà visible, elle le reste. Dans CardForge, cette action est automatique et prioritaire, même si des notes sont disponibles. Elle ne collecte rien.",
      "tip": "Observer est indisponible si la première est visible."
    },
    "en": {
      "title": "Observe",
      "body": "If your current position is hidden, Observe reveals the first two cards without moving them. If the second is already revealed, it remains so. In CardForge, this action is automatic and takes priority even when notes are available. It collects nothing.",
      "tip": "Observe is unavailable if the first is revealed."
    },
    "cards": []
  },
  {
    "id": "MS-M11",
    "chapter": 5,
    "fr": {
      "title": "Choisir une distance",
      "body": "Seuls les lieux visibles parmi les deux premières cartes donnent une distance. Si elles affichent 4 et 6, choisissez Avancer +4 ou Avancer +6. Une preuve, une menace ou l’exfiltration ne donne aucune distance.",
      "tip": "Deux valeurs identiques donnent la même destination."
    },
    "en": {
      "title": "Choosing a distance",
      "body": "Only revealed locations among the first two cards supply a distance. If they show 4 and 6, choose Advance +4 or Advance +6. Evidence, threats and the getaway car supply no distance.",
      "tip": "Equal values give the same destination."
    },
    "cards": [
      "hearts-4",
      "clubs-6"
    ]
  },
  {
    "id": "MS-M12",
    "chapter": 5,
    "fr": {
      "title": "Explorer",
      "body": "Choisissez une distance autorisée. Les N premières cartes passent à la fin, dans le même ordre. La nouvelle première carte est la destination. Les cartes dépassées ne sont pas collectées et ne déclenchent aucun effet.",
      "tip": "Le déplacement est circulaire et exact."
    },
    "en": {
      "title": "Explore",
      "body": "Choose an allowed distance. The first N cards move to the end in the same order. The new first card is the destination. Passed cards are not collected and trigger no effect.",
      "tip": "Movement is circular and exact."
    },
    "cards": []
  },
  {
    "id": "MS-M13",
    "chapter": 5,
    "fr": {
      "title": "Résoudre une arrivée",
      "body": "Une destination cachée reste cachée. Un lieu ou une preuve visible quitte le parcours et rejoint les pistes ou les preuves. Une menace visible entraîne la défaite. L’exfiltration visible ne permet de gagner qu’avec quatre preuves déjà collectées.",
      "tip": "Aucune action supplémentaire gratuite."
    },
    "en": {
      "title": "Resolving a landing",
      "body": "A hidden destination remains hidden. A revealed location or evidence leaves the route and joins leads or evidence. A revealed threat causes defeat. The revealed getaway car only wins with all four pieces of evidence already collected.",
      "tip": "No free extra action."
    },
    "cards": [
      "back",
      "clubs-6",
      "hearts-1",
      "hearts-11",
      "joker-1"
    ]
  },
  {
    "id": "MS-M14",
    "chapter": 5,
    "fr": {
      "title": "Inspecter sans agir",
      "body": "Ouvrez Parcours pour consulter les positions et les cartes visibles ; ouvrez Pistes pour les lieux visités et Preuves pour les pièces à conviction. Touchez une carte visible pour ses détails. L’inspection ne consomme aucun tour et ne révèle rien de caché. Utilisez Voir le trajet pour visualiser les étapes, ou Avancer pour jouer directement. Annuler revient au départ sans jouer.",
      "tip": "Comptez les positions avant de choisir."
    },
    "en": {
      "title": "Inspect without acting",
      "body": "Open Route to inspect positions and revealed cards; open Leads for visited locations and Evidence for collected evidence. Tap a revealed card for details. Inspection uses no turn and reveals nothing hidden. Use View route to preview the steps, or Advance to move directly. Cancel returns to the start without playing.",
      "tip": "Count positions before choosing."
    },
    "cards": []
  },
  {
    "id": "MS-M15",
    "chapter": 6,
    "fr": {
      "title": "Marquer un chemin",
      "body": "Glissez le lieu visible de votre position actuelle vers un emplacement libre des Notes d’enquête. Il quitte le parcours, reste visible et ne rejoint pas les pistes. Une preuve, une menace ou l’exfiltration ne peut pas être marquée.",
      "tip": "Au clavier, Maj+Entrée sur la carte admissible."
    },
    "en": {
      "title": "Mark a path",
      "body": "Drag the revealed location at your current position to an empty Investigation notes slot. It leaves the route, remains revealed and does not join leads. Evidence, threats and the getaway car cannot be marked.",
      "tip": "Keyboard: Shift+Enter on the eligible card."
    },
    "cards": []
  },
  {
    "id": "MS-M16",
    "chapter": 6,
    "fr": {
      "title": "Reprendre un chemin",
      "body": "Glissez une note vers la zone Exploration. Elle revient visible en première position ; les autres cartes conservent leur ordre. Au clavier, Maj+Entrée sur la note. Cette restitution est une action distincte.",
      "tip": "La restitution ne collecte aucune carte."
    },
    "en": {
      "title": "Return to a marked path",
      "body": "Drag a note to the Exploration area. It returns revealed to first position; the remaining cards retain their order. Keyboard: Shift+Enter on the note. Returning is a separate action.",
      "tip": "Returning collects no card."
    },
    "cards": []
  },
  {
    "id": "MS-M17",
    "chapter": 6,
    "fr": {
      "title": "Gérer trois notes",
      "body": "Vous disposez de trois emplacements maximum. Si tous sont occupés, restituez une note avant de pouvoir marquer un autre lieu. Il n’existe pas d’échange simultané. Chaque action modifie les distances possibles.",
      "tip": "Gardez une marge de manœuvre."
    },
    "en": {
      "title": "Managing three notes",
      "body": "You have at most three slots. If all are occupied, return a note before marking another location. There is no simultaneous swap. Each action changes possible distances.",
      "tip": "Keep room to maneuver."
    },
    "cards": []
  },
  {
    "id": "MS-M18",
    "chapter": 7,
    "fr": {
      "title": "Réussir l’exfiltration",
      "body": "Après avoir collecté les quatre preuves, arrivez par exploration sur la voiture d’exfiltration visible. La découvrir, l’inspecter ou collecter la quatrième preuve ne suffit pas. Avec moins de quatre preuves, une arrivée sur la voiture visible ne termine pas la partie.",
      "tip": "L’exfiltration doit être la destination du déplacement."
    },
    "en": {
      "title": "Successful extraction",
      "body": "After collecting all four pieces of evidence, land on the revealed getaway car by exploring. Discovering or inspecting it, or collecting the fourth piece of evidence, is not enough. Landing on the revealed car with fewer than four does not end the game.",
      "tip": "Extraction must be the movement destination."
    },
    "cards": [
      "joker-1"
    ]
  },
  {
    "id": "MS-M19",
    "chapter": 7,
    "fr": {
      "title": "Échec et impasse",
      "body": "Vous perdez en arrivant sur une menace visible, ou lorsque le moteur démontre une impasse. Les possibilités de marquer ou restituer des notes sont prises en compte ; une destination cachée n’est jamais présumée fatale.",
      "tip": "Une mauvaise option ne signifie pas nécessairement une impasse."
    },
    "en": {
      "title": "Defeat and dead ends",
      "body": "You lose by landing on a revealed threat or when the engine proves a dead end. Marking and returning notes are considered; a hidden destination is never assumed fatal.",
      "tip": "One bad option does not necessarily mean a dead end."
    },
    "cards": [
      "hearts-11"
    ]
  },
  {
    "id": "MS-M20",
    "chapter": 7,
    "fr": {
      "title": "Le bilan de l’enquête",
      "body": "En cas de victoire, le score est le nombre de preuves et de lieux collectés. Il ne s’agit pas de la somme des distances. Les notes ne comptent pas. Le mode Apprendre ne modifie pas les statistiques ordinaires. Une impasse dès la première observation, sans décision stratégique possible, ne compte pas non plus.",
      "tip": "Le score officiel n’est défini qu’en cas de victoire."
    },
    "en": {
      "title": "Investigation results",
      "body": "On victory, the score is the number of collected evidence and location cards. It is not the sum of distances. Notes do not count. Learn mode does not change ordinary statistics. A dead end on the first observation, before any strategic decision is possible, is also excluded.",
      "tip": "The official score is defined only on victory."
    },
    "cards": []
  },
  {
    "id": "MS-M21",
    "chapter": 8,
    "fr": {
      "title": "Comparer deux pistes",
      "body": "Exemple : les deux premières cartes visibles valent 2 et 4. À deux pas se trouve une menace visible ; à quatre pas, un lieu visible. Avancer +4 collecte ce lieu, tandis que +2 entraîne une défaite.",
      "tip": "Inspectez les deux destinations, pas seulement les deux distances."
    },
    "en": {
      "title": "Compare two leads",
      "body": "Example: the first two revealed cards show 2 and 4. Two steps ahead is a revealed threat; four steps ahead is a revealed location. Advance +4 collects that location, while +2 causes defeat.",
      "tip": "Inspect both destinations, not just both distances."
    },
    "cards": []
  },
  {
    "id": "MS-M22",
    "chapter": 8,
    "fr": {
      "title": "Le détour par les notes",
      "body": "Exemple : votre position est une menace visible, la piste suivante vaut 2 et la destination +2 est une autre menace visible. Restituer une note de valeur 4 en première position peut ouvrir une route différente. Vérifiez sa destination avant de partir.",
      "tip": "Une note est un outil de détour, pas une piste recueillie."
    },
    "en": {
      "title": "A detour through notes",
      "body": "Example: your current position is a revealed threat, the next lead shows 2 and the +2 destination is another revealed threat. Returning a note valued 4 to first position can open a different route. Check its destination before moving.",
      "tip": "A note is a detour tool, not a collected lead."
    },
    "cards": []
  },
  {
    "id": "MS-M23",
    "chapter": 8,
    "fr": {
      "title": "Préparer la collecte",
      "body": "Une preuve repérée à la position actuelle n’est pas encore collectée. Cherchez une route permettant d’y revenir par exploration. Réévaluez les distances après chaque collecte ou modification des notes.",
      "tip": "Ne supposez pas qu’un déplacement traversant une preuve la collecte."
    },
    "en": {
      "title": "Plan your collection",
      "body": "Evidence spotted at your current position has not yet been collected. Find a route that lets you return to it by exploring. Reassess distances after each collection or change to notes.",
      "tip": "Do not assume passing evidence collects it."
    },
    "cards": [
      "hearts-1"
    ]
  },
  {
    "id": "MS-M24",
    "chapter": 8,
    "fr": {
      "title": "Les réflexes de l’inspecteur",
      "body": "Inspectez le parcours, comparez les distances, évitez les menaces visibles, gardez des notes utiles et vérifiez les quatre preuves avant l’exfiltration. Les aides sont facultatives ; elles ne changent pas les règles.",
      "tip": "D’après Loot the Loop, Wil Su, Isaludo Beta 1.11."
    },
    "en": {
      "title": "The inspector’s habits",
      "body": "Inspect the route, compare distances, avoid revealed threats, keep useful notes and check all four pieces of evidence before extraction. Hints are optional; they do not change the rules.",
      "tip": "Based on Loot the Loop, Wil Su, Isaludo Beta 1.11."
    },
    "cards": []
  }
] as const;
