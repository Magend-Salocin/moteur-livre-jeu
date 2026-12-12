# Histoires

Chaque histoire a son propre dossier et ses propres données. Elles ne sont pas copiées dans le moteur : le catalogue lui transmet le chemin du scénario à jouer, et chaque adaptation peut évoluer indépendamment.

## Jouer

Depuis la racine du projet, lancer le serveur local :

```powershell
php -S localhost:8000 -t .
```

Ouvrir `http://localhost:8000/histoires/`, puis choisir une histoire.

## Ajouter ou remanier une histoire

1. Créer un dossier par histoire.
2. Garder la source de travail à part des données prévues pour le moteur.
3. Remanier le texte et décider des renvois, conditions, règles et illustrations avant de produire un scénario.
4. Mettre à jour `story.json` avec les sections et ressources que l'on est autorisé à utiliser.

`histoire01` est un brouillon narratif original. Il est lancé à la demande depuis le catalogue, sans placer son fichier dans `moteur/`. Chaque dossier peut avoir son propre JSON et évoluer à son rythme.
