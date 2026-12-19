# Histoire originale, livre 1

Document de travail, construit par morceaux. Chaque morceau est un fichier de [morceaux/](morceaux/) que l'on complète au fur et à mesure.

Référence de gameplay : l'analyse du brouillon dans [../hist/](../hist/). Elle sert pour le rythme, les dilemmes et les conséquences. L'univers, les personnages, les règles et les sorts sont originaux.

## Intention

- Saga en 4 livres. À la fin du livre 4, on peut rejouer le livre 1 comme si on remontait le temps, avec ce qu'on a appris. De nouveaux embranchements s'ouvrent alors.
- Les objets de pouvoir sont deux anneaux.
- Le héros est fort en combat comme en magie. La difficulté n'est pas là : il ne peut pas être à deux endroits à la fois.
- Chaque action prend du temps. Le joueur ne sait pas combien de temps il lui reste avant l'attaque.

## Principe central : le temps

Toute action importante consomme un créneau (matin, après-midi, nuit). Quand on agit à un endroit, le reste du village avance sans nous. Les choix sont définitifs.

Le compteur de créneaux est caché. Le joueur sait que l'attaque approche, mais pas quand elle aura lieu. Seuls certains choix (le repérage, surtout) lui donnent des indices.

Lors de la partie rejouée après le livre 4, le joueur connaît déjà le moment et l'endroit de l'attaque. C'est son avantage, et ce qui ouvre de nouveaux choix.

## Les morceaux

| Acte | Morceau | État |
| --- | --- | --- |
| 1 | [Le début](morceaux/00-debut.md), texte : [La grotte](textes/acte-1-la-grotte.md) | Premier jet écrit |
| 2 | [De la montagne à la route](morceaux/00b-acte-2.md), texte : [De la montagne à la route](textes/acte-2-la-route.md) | Deuxième version écrite |
| 3 | [La rencontre du convoi](morceaux/01-convoi.md) | Idée posée, premier jet dans le jeu |
| 4 | [La route avec le convoi](morceaux/02-route.md) | Idée posée, premier jet dans le jeu |
| 5 | [L'arrivée au village](morceaux/03-village.md) | Idée posée, premier jet dans le jeu |
| 6 | [Les chantiers du village](morceaux/04-chantiers.md) | Idée posée, premier jet dans le jeu |
| 7 | [Le siège](morceaux/05-siege.md) | Idée posée, premier jet dans le jeu |
| 8 | [Le dénouement](morceaux/06-denouement.md) | Premier jet provisoire dans le jeu |

Le prologue sera écrit à la fin, à partir du reste.

## Autres fichiers

- [ROADMAP.md](ROADMAP.md) : où on en est et les prochaines étapes.
- [chronologie.md](chronologie.md) : le déroulé jour par jour, et les creux à combler.
- [carte-des-choix.md](carte-des-choix.md) : la carte des choix et des conséquences.
- [univers.md](univers.md) : le pays, la capitale, Brennefort.
- [personnages.md](personnages.md) : le héros et le convoi, avec leurs identifiants techniques.
- [secrets.md](secrets.md) : ce que le joueur ne doit pas savoir. Réservé à l'auteur.

## Version jouable

Le livre 1 complet est jouable : [histoires/livre1-brennefort/](../../histoires/livre1-brennefort/). Le texte du jeu est écrit dans `build.mjs`, qui génère `story.json` (`node histoires/livre1-brennefort/build.mjs`). C'est une version de test, pour vérifier que la boucle fonctionne.

Le moteur gère maintenant les caractéristiques cachées, les tests d'Influence et la boucle : à la mort, le héros revient dans la grotte et garde ses aptitudes (`apt_*`), son Influence, le nombre de boucles et sa mémoire (`mem_*`). Détails dans [moteur/docs/FORMAT.md](../../moteur/docs/FORMAT.md).

## Fait ensemble, fait par Claude seul

Décidé ensemble (à garder) :

- La saga en 4 livres, les deux anneaux, la boucle temporelle, le livre 1 rejouable.
- Le héros chasseur de monstres, le réveil dans la grotte, la mission oubliée, les notes illisibles, « VA À BRENNEFORT » gravé à l'épée.
- Les aptitudes choisies en triant l'équipement, conservées d'une boucle à l'autre.
- L'avis de prime et la griffe dans le sac, la prime touchée à l'arrivée.
- L'acte 2 en une journée, ses étapes, les détours, la maladie des rats du marais, la horde vue de la tour et retardée par des pièges, les compagnons, la délégation avec une chance de réussite.
- Le bruit du matin et la rencontre simple au carrefour, les 3 haltes, la mémoire des personnages en boucle rejouée.
- La commandante qui choisit de rester, le village ordinaire nommé Brennefort.
- Les chantiers minutés au compte à rebours caché, le siège minuté avec des choix définitifs.
- La commandante est la princesse, 2 ou 3 personnes le savent, la couverture de Valcendre.

Proposé par Claude seul (à relire, tout peut changer) :

- Tous les noms : personnages du convoi, compagnons, Ansel, Hesta Morvan, le Chef au Masque de Fer, les lieux de [univers.md](univers.md).
- Les textes des actes 3 à 8 dans le jeu, en particulier le dénouement (acte 8), qui n'était pas défini.
- Les chiffres : Influence 6 au départ, +2 avec Émissaire, +1 par boucle ; la durée avant l'attaque (6 créneaux, +1 ou +2 avec l'éboulement) ; les forces de défense ; les scores des adversaires.
- Ce que chaque personnage apporte dans une conversation (leçon de pièges de Brannoc, porte ouest d'Orsk, etc.).
- Les trois événements simultanés de chaque assaut du siège, et qui peut mourir (Maëlwen, Brannoc).
- L'inscription « L'un lie. L'autre délie. » et la dernière ligne du carnet, « Ne les quitte pas ».
- Le choix de partir avec la prime à l'acte 5, qui mène à une boucle.

## Limites connues

- Le bouton « Rejouer » de la fin efface tout. La boucle ne marche qu'à la mort (ou en quittant Brennefort).
- La mémoire entre deux sessions de navigateur dépend de la sauvegarde du moteur, non testée avec la boucle.
- Les textes des actes 3 à 8 sont des premiers jets, à réécrire dans [textes/](textes/).
