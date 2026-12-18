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
| 2 | [De la montagne à la route](morceaux/00b-acte-2.md), premier jet : [La descente](textes/acte-2-la-descente.md) | Conception revue, texte à reprendre |
| 3 | [La rencontre du convoi](morceaux/01-convoi.md) | Idée posée |
| 4 | [La route avec le convoi](morceaux/02-route.md) | Idée posée |
| 5 | [L'arrivée au village](morceaux/03-village.md) | Idée posée |
| 6 | [Les chantiers du village](morceaux/04-chantiers.md) | Idée posée, cœur du livre |
| 7 | [Le siège](morceaux/05-siege.md) | Idée posée, cœur du livre |
| 8 | [Le dénouement](morceaux/06-denouement.md) | À définir |

Le prologue sera écrit à la fin, à partir du reste.

## Autres fichiers

- [chronologie.md](chronologie.md) : le déroulé jour par jour, et les creux à combler.
- [carte-des-choix.md](carte-des-choix.md) : la carte des choix et des conséquences.
- [univers.md](univers.md) : le pays, la capitale, Brennefort.
- [personnages.md](personnages.md) : le héros et le convoi, avec leurs identifiants techniques.
- [secrets.md](secrets.md) : ce que le joueur ne doit pas savoir. Réservé à l'auteur.

## Point technique à vérifier dans le moteur

Le format JSON gère des caractéristiques modifiables (`effects` avec `add` / `set`) et des conditions sur leur valeur (`requires`). On peut donc représenter le temps, l'état des chantiers et les personnages sauvés comme des caractéristiques. Reste à vérifier deux choses :

- Une caractéristique peut-elle être cachée au joueur ? C'est indispensable pour le compte à rebours.
- Le moteur peut-il conserver des données d'une partie à l'autre ? La mort du héros le renvoie dans la grotte avec ses aptitudes et sa mémoire : il faut garder ces données quand une nouvelle partie commence.
