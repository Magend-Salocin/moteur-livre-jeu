# Feuille de route, saga des deux anneaux

État au 19 décembre 2026. À relire avant de reprendre.

## Où on en est

- Livre 1 jouable de bout en bout, publié : « Les Anneaux de Brennefort · Livre 1 » dans le catalogue.
- La boucle fonctionne : la mort (ou le départ de Brennefort avec la prime) renvoie à la grotte, avec les aptitudes, l'Influence et la mémoire (`mem_*`).
- Vérifié par 3000 parties simulées : aucune page bloquée, toutes les pages atteintes, 2 à 3 morts en moyenne avant la fin. Premier essai dans le navigateur fait par l'auteur.
- Textes relus ensemble : actes 1 et 2 ([textes/](textes/)). Actes 3 à 8 : premiers jets écrits par Claude seul, directement dans [build.mjs](../../histoires/livre1-brennefort/build.mjs).
- Ajouté après le premier essai : la course du soleil sous le titre (le temps qui passe à chaque action) et une carte de la région qui se dévoile, avec le trait du parcours et les lieux des boucles précédentes en gris (bouton « Carte »).
- Ce qui a été décidé ensemble et ce que Claude a proposé seul : voir [README.md](README.md#fait-ensemble-fait-par-claude-seul).

## Comment reprendre

1. Jouer le livre 1 en ligne, mourir au moins une fois, et noter ce qui sonne faux.
2. Modifier le texte dans `histoires/livre1-brennefort/build.mjs`, puis lancer `node histoires/livre1-brennefort/build.mjs` pour régénérer `story.json`.
3. Ne pas publier `doc/hist/` ni les autres dossiers tirés du livre de référence.

## Prochaines étapes

### 1. Tester et équilibrer (court terme)

- [ ] Jouer dans le navigateur : affichage des textes conditionnels, tests d'Influence, combats, boucle.
- [ ] Vérifier la sauvegarde du navigateur après une boucle (fermer l'onglet, revenir).
- [ ] Régler les chiffres : durée avant l'attaque (6 créneaux, +1 ou +2 avec l'éboulement), Influence de départ, forces du siège, adversaires.
- [ ] Décider si la première partie doit pouvoir être gagnée sans mourir.

### 2. Valider ce que Claude a proposé seul

- [ ] La géographie de la carte : position des lieux, forme des régions, noms affichés.
- [ ] Les heures de chaque étape (quels détours font avancer le soleil).

- [ ] Notes de l'auteur après le premier essai : 2 ou 3 passages à broder.
- [ ] Les noms : convoi, compagnons, Ansel, Hesta Morvan, le Chef au Masque de Fer, les lieux.
- [ ] Ce que chaque personnage apporte en conversation (acte 4).
- [ ] Les événements du siège, et qui peut mourir (Maëlwen, Brannoc).
- [ ] L'inscription « L'un lie. L'autre délie. » et la dernière ligne du carnet, « Ne les quitte pas ».
- [ ] Le choix de partir avec la prime (acte 5), qui renvoie à la grotte.

### 3. Écrire les actes 3 à 8

- [ ] Réécrire chaque acte dans [textes/](textes/), comme les actes 1 et 2, puis reporter dans `build.mjs`.
- [ ] Acte 6 : ajouter des événements dans le village (rixe, incendie, réfugiés) pour que l'attente ne soit pas qu'une liste de chantiers.
- [ ] Acte 7 : un troisième assaut avec des choix sur les personnages (sauver la commandante, le prêtre, le caporal).
- [ ] Acte 8 : définir le dénouement (questions ouvertes ci-dessous).
- [ ] Le prologue, en dernier.

### 4. Moteur

- [ ] « Rejouer » à la fin efface tout : décider s'il doit garder la mémoire (utile pour rejouer le livre 1 après le livre 4).
- [ ] Mémoire d'un livre à l'autre : exporter et importer l'état du héros.
- [ ] Un outil de validation dans le dépôt (liens, caractéristiques non initialisées), à partir du script de simulation.

### 5. Livres 2 à 4

- [ ] La quête des deux anneaux, et la route jusqu'à Valcendre.
- [ ] La révélation du secret de la commandante.
- [ ] Le retour au livre 1 avec tout ce qui a été appris.

## Questions ouvertes

- Que deviennent les anneaux dans le livre 1 ?
- Qui a gravé « VA À BRENNEFORT », et pourquoi le héros a-t-il oublié sa mission ?
- Qu'est-ce qui provoque la boucle ? Le lien avec les anneaux (« L'un lie. L'autre délie. ») est une proposition, rien n'est décidé.
- Pourquoi la horde vise-t-elle Brennefort ?
- Le passage au livre 2 : le héros reste-t-il avec le convoi par choix ou parce que le carnet le lui dit ?
