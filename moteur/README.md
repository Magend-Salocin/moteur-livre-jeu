# Lecteur générique de livre-jeu

Ce lecteur autonome est séparé du prototype PHP existant. Il affiche un scénario JSON, ses choix et ses illustrations, conserve la progression dans le navigateur et prend en charge la création Guerrier/Sorcier, les combats à 2d6, les tests de Chance, les repas et un grimoire configurable. Les règles sont synthétisées dans [`docs/REGLES.md`](docs/REGLES.md) à partir des documents fournis ; le scénario et les six formules de démonstration sont originaux.

## Lancer le lecteur

Depuis la racine du projet, démarrer un serveur local :

```powershell
php -S localhost:8000 -t moteur
```

Ouvrir ensuite `http://localhost:8000`. Le chargement du JSON nécessite un serveur HTTP ; ouvrir directement `index.html` avec `file://` ne suffit pas.

Pour lancer les histoires rangées en dehors de `moteur/`, démarrer le serveur depuis la racine du projet :

```powershell
php -S localhost:8000 -t .
```

Puis ouvrir `http://localhost:8000/histoires/`. Le catalogue transmet le chemin du scénario au lecteur via le paramètre `scenario`.

## Organiser un scénario

- `content/demo.json` : scénario chargé par défaut ; remplace-le par un scénario dont tu peux utiliser le contenu.
- `docs/REGLES.md` : modèle de relevé des règles et des caractéristiques.
- `docs/PLAN.md` : modèle de carte des pages et de leurs renvois.
- `docs/ILLUSTRATIONS.md` : inventaire des illustrations et de leurs fichiers sources.

Le format des pages, des conditions et des combats est décrit dans [`docs/FORMAT.md`](docs/FORMAT.md). Les chemins des illustrations sont relatifs à `index.html`. Une page sans illustration fonctionne normalement.

## Fonctionnalités

- Choix conditionnels selon les caractéristiques ou l'inventaire.
- Effets de choix pour ajouter/modifier une caractéristique ou gérer un objet.
- Création des caractéristiques selon le profil Guerrier ou Sorcier.
- Combat au tour par tour avec assauts opposés, Endurance et tests de Chance.
- Grimoire listant toutes les formules ; apprentissage contre des points de compétence et lancement contre de l'Endurance.
- Formules configurables, catalyseur éventuel et effets.
- Repas autorisés par une page et plafonds de restauration.
- Menu avec fiche personnage, carte des pages découvertes, inventaire, grimoire et informations de version.
- Navigation arrière, sauvegarde automatique locale et remise à zéro.
- Interface responsive utilisable sur téléphone.

La progression est stockée dans le `localStorage` du navigateur sur l'appareil courant.
