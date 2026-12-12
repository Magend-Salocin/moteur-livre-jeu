# Format de contenu JSON

Le scénario se trouve dans `content/demo.json`. Les identifiants de pages sont des clés stables, utilisées pour les renvois.

## Scénario et personnage

- `id`, `title`, `start` : identifiant, titre et page initiale.
- `player.name` : nom initial du personnage.
- `player.inventory` : objets possédés au départ.
- `statLabels` : libellés lisibles des caractéristiques.
- `rules.dice.sides` : nombre de faces (6 par défaut).
- `rules.character` : jets et bonus de création, repas de départ, nombre de formules à apprendre.
- `rules.combat` : nombre de dés d'attaque, dégâts normaux, dégâts modifiés par la Chance et coût du test.

La création utilise par défaut 1d6+6 en Habileté pour le Guerrier, 1d6+4 pour le Sorcier, 2d6+12 en Endurance et 1d6+6 en Chance. Chaque profil commence avec deux repas et le Sorcier apprend six formules.

## Pages et choix

Une page ordinaire peut définir `title`, `category`, `text`, `illustration`, `illustrationAlt`, `ending` et `choices`.
Chaque choix contient un `label`, une destination `target`, et éventuellement :

- `requires` : condition portant sur une caractéristique (`stat`, `operator`, `value`) ou un objet (`operator: "hasItem"` / `"notHasItem"`, `item`).
- `effects` : liste d'effets `stat` (`operation: "add"` ou `"set"`) ou `item` (`operation: "add"` ou `"remove"`).

Opérateurs de condition : `eq`, `ne`, `gt`, `gte`, `lt`, `lte`, `hasItem`, `notHasItem`.

Un choix qui demande un test de Chance utilise `testLuck: { "luckyTarget": "pageChanceuse", "unluckyTarget": "pageMalchanceuse" }`. Il lance 2d6, compare au score de Chance puis le réduit de 1.

Une page qui autorise à manger définit `allowMeal: true` et `mealRestore` (points d'Endurance récupérés). Le moteur empêche de dépasser l'Endurance de départ et consomme un repas.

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

Le scénario doit fournir `spells`, avec au moins six formules pour permettre la création d'un Sorcier. Format :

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

`requiredItem`, `consumeItem` et `effect` sont optionnels. Effets gérés : `heal`, `damage` (combat uniquement), `skill` (bonus à la prochaine attaque) et `luck`. Les coûts sont payés en Endurance. La liste de six formules de `content/demo.json` est une démonstration originale du format ; remplace-la par ton catalogue autorisé.

Les textes et images ne sont pas interprétés comme du HTML. Les choix affichés, les renvois et les effets proviennent du JSON.
