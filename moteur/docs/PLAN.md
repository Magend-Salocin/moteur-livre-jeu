# Plan de jeu

> Carte de navigation à renseigner avec les pages du scénario autorisé.

| Page / identifiant | Catégorie | Renvois / choix | Conditions | Issue |
|---|---|---|---|---|
| `lisiere` | exploration | `pont`, `tour` | Chance ≥ 7 pour `tour` | — |
| `pont` | exploration | `combat-gardien`, `lisiere` | — | — |
| `tour` | exploration | `pont`, `lisiere` | — | — |
| `combat-gardien` | combat | `clairiere`, `fin` | combat gagné/perdu | victoire / défaite |
| `clairiere` | fin | — | — | victoire |
| `fin` | fin | — | — | défaite |

Pour un nouveau scénario, remplacer ces lignes par les identifiants réellement utilisés dans son fichier JSON. Vérifier que chaque destination existe.
