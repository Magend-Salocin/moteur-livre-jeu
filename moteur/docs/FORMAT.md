# Format de contenu JSON

Le scénario se trouve dans `content/demo.json`. Les identifiants de pages sont des clés stables, utilisées pour les renvois.

## Scénario et personnage

- `id`, `title`, `start` : identifiant, titre et page initiale.
- `player.name` : nom initial du personnage.
- `player.inventory` : objets possédés au départ.
- `statLabels` : libellés lisibles des caractéristiques.
- `rules.dice.sides` : nombre de faces (6 par défaut).
- `rules.character` : jets et bonus de création, repas de départ et points de compétence du Sorcier.
- `rules.combat` : nombre de dés d'attaque, dégâts normaux, dégâts modifiés par la Chance et coût du test.

La création utilise par défaut 1d6+6 en Habileté pour le Guerrier, 1d6+4 pour le Sorcier, 2d6+12 en Endurance et 1d6+6 en Chance. Chaque profil commence avec deux repas. Le Sorcier reçoit six points de compétence par défaut ; apprendre une formule en coûte un. Il peut garder des points pour plus tard et apprendre depuis le menu Grimoire, hors combat. `startingSkillPoints` permet de modifier le nombre de points initial ; `startingSpells` reste accepté comme ancien nom de ce réglage.

## Pages et choix

Une page ordinaire peut définir `title`, `category`, `text`, `illustration`, `illustrationAlt`, `ending` et `choices`.
Chaque choix contient un `label`, une destination `target`, et éventuellement :

- `requires` : condition portant sur une caractéristique (`stat`, `operator`, `value`) ou un objet (`operator: "hasItem"` / `"notHasItem"`, `item`).
- `effects` : liste d'effets `stat` (`operation: "add"` ou `"set"`), `item` (`operation: "add"` ou `"remove"`) ou `skillPoints` (`value` positif).

Opérateurs de condition : `eq`, `ne`, `gt`, `gte`, `lt`, `lte`, `hasItem`, `notHasItem`.

Une récompense de scénario peut accorder des points de compétence au Sorcier :

```json
{
  "type": "skillPoints",
  "value": 1,
  "forClass": "sorcerer"
}
```

`forClass` est facultatif ; lorsqu'il vaut `"sorcerer"`, la récompense ne s'applique qu'à ce profil.

Un choix qui demande un test de Chance utilise `testLuck: { "luckyTarget": "pageChanceuse", "unluckyTarget": "pageMalchanceuse" }`. Il lance 2d6, compare au score de Chance puis le réduit de 1.

Une page qui autorise à manger définit `allowMeal: true` et `mealRestore` (points d'Endurance récupérés). Le moteur empêche de dépasser l'Endurance de départ et consomme un repas.

## Caractéristiques de scénario et boucle

- `player.stats` : caractéristiques propres au scénario (mots-clés, compteurs), ajoutées à Habileté, Endurance et Chance à la création. Toute caractéristique modifiée par un effet doit y être initialisée.
- Si `statLabels` existe, une caractéristique sans libellé est cachée : elle n'apparaît pas dans le menu, et un choix verrouillé par elle n'est pas affiché. `hideIfLocked: true` cache aussi un choix verrouillé par une caractéristique visible.
- `requires` accepte une liste de conditions, toutes obligatoires.
- `rules.allowBack: false` masque le bouton de retour.

Une page peut appliquer des effets à l'arrivée, et ajouter des paragraphes sous condition :

```json
{
  "onEnter": [{ "requires": { "stat": "boucles", "operator": "gte", "value": 1 }, "effects": [] }],
  "texts": [{ "requires": { "stat": "boucles", "operator": "gte", "value": 1 }, "text": "Vous avez déjà vécu ce moment." }]
}
```

Un choix peut tester une caractéristique (2d6 inférieur ou égal au score) : `"test": { "stat": "influence", "successTarget": "a", "failureTarget": "b" }`. `dice` change le nombre de dés.

Un choix peut relancer l'aventure en gardant une partie de l'état : `"loop": { "keep": ["apt_*", "influence"], "keepItems": [] }` avec `target`. Le moteur recrée l'état à `target` avec les caractéristiques de départ, puis restaure les clés qui correspondent aux motifs (un `*` final accepte un préfixe). Les effets du choix sont appliqués avant la relance.

L'effet `{ "type": "provisions", "value": 1 }` ajoute ou retire des repas.

## Heure du jour

`"clock": { "stat": "heure", "dayStat": "jour" }` affiche la course du soleil sous le titre de chaque page. `heure` va de 0 à 5 : aube, matin, midi, après-midi, soir, nuit. `phases` peut renommer ces six moments. Le soleil se déplace depuis sa position précédente, ce qui montre le temps qu'a pris l'action. Les deux caractéristiques doivent être initialisées dans `player.stats` et sont modifiées par des effets, comme les autres.

## Carte de la région

`map` remplace la liste des pages de l'onglet Carte par une carte qui se dévoile. Une page indique son lieu avec `place`. Une page sans `place` garde le lieu précédent.

```json
{
  "map": {
    "title": "Des montagnes à Brennefort",
    "width": 600,
    "height": 760,
    "regions": [{ "id": "foret", "type": "foret", "name": "La forêt", "label": [440, 590], "points": "0,430 600,415 600,600 0,615", "decor": [["tree", 40, 460]] }],
    "roads": [{ "region": "foret", "points": "325,420 290,565" }],
    "places": { "relais": { "name": "Le relais", "x": 290, "y": 565, "region": "foret" } }
  }
}
```

- Une région, ses routes et ses décors (`peak`, `tree`, `reed`, `grass`) apparaissent quand l'un de ses lieux a été visité. `type` choisit la couleur : `montagne`, `plaine`, `marais`, `foret`, `vallee`.
- Le trait rouge relie les lieux de la partie en cours, dans l'ordre de passage.
- Après une boucle, les lieux des boucles précédentes restent en gris : ce sont des souvenirs.

## Page de combat

Une page de type `"combat"` définit `encounter` :

```json
{
  "type": "combat",
  "encounter": {
    "name": "Adversaire",
    "habilete": 6,
    "endurance": 8,
    "win": "victoire",
    "lose": "defaite"
  }
}
```

Chaque adversaire définit son Habileté et son Endurance. Les deux côtés lancent 2d6 et ajoutent leur Habileté. Le plus haut inflige deux dégâts ; une égalité n'inflige rien. Après une blessure, le joueur peut dépenser un point de Chance pour améliorer ou réduire les dégâts selon le résultat d'un test de 2d6.

## Grimoire

Le scénario doit fournir `spells`, avec au moins une formule si le profil Sorcier est activé. Chaque formule coûte un point de compétence à apprendre. La propriété `cost` reste le coût d'Endurance payé à chaque lancement. Format :

```json
{
  "code": "ABC",
  "name": "Nom de la formule",
  "cost": 1,
  "description": "Description courte écrite pour le scénario.",
  "requiredItem": "Objet catalyseur",
  "consumeItem": false,
  "effect": { "type": "damage", "value": 2 }
}
```

`requiredItem`, `consumeItem` et `effect` sont optionnels. Effets gérés : `heal`, `damage` (combat uniquement), `skill` (bonus à la prochaine attaque) et `luck`. Le coût indiqué sur la formule est payé en Endurance au lancement. Le Sorcier peut apprendre les formules disponibles en dépensant ses points dans le menu Grimoire, en dehors des combats.

Les textes et images ne sont pas interprétés comme du HTML. Les choix affichés, les renvois et les effets proviennent du JSON.
