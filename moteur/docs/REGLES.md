# Règles prises en charge

Le moteur prend en charge les règles de création, combat, chance et magie décrites dans `doc/system.md` et `doc/magie.md`. Les textes d'effets propres à chaque page restent à configurer dans le scénario.

## Création du personnage

- **Guerrier** : Habileté = 1d6 + 6.
- **Sorcier** : Habileté = 1d6 + 4.
- Les deux profils : Endurance = 2d6 + 12 ; Chance = 1d6 + 6.
- Le Sorcier reçoit six points de compétence par défaut et peut apprendre des formules du catalogue à raison d'un point par formule. Il peut conserver des points et apprendre d'autres formules depuis le menu Grimoire, hors combat. Le profil Guerrier n'a pas accès à la magie.
- Les valeurs de départ servent de plafond aux restaurations ordinaires.
- Le personnage commence avec deux repas. Une page doit explicitement autoriser le repas et indiquer les points d'Endurance restaurés.

Les jets de création et les paramètres sont configurables sous `rules.character` dans le scénario.

## Combat

À chaque assaut, le joueur et son adversaire lancent chacun 2d6 et ajoutent leur Habileté. Le résultat le plus élevé inflige deux points d'Endurance à l'autre combattant ; une égalité ne blesse personne et l'assaut suivant recommence. Le combat prend fin quand l'Endurance de l'un des combattants atteint zéro.

Après une blessure, le joueur peut tenter sa Chance en lançant 2d6. Le test réussit si le total ne dépasse pas la Chance actuelle ; tenter le test coûte un point de Chance. Lors d'une attaque réussie du joueur, la Chance modifie les dégâts à 4 en cas de réussite et 1 en cas d'échec. Quand l'adversaire blesse le joueur, le résultat devient 1 ou 3 points d'Endurance respectivement. Sans test, les dégâts restent de 2.

## Magie

Les formules sont déclarées dans `spells` dans le JSON du scénario. Une formule connaît son code, son coût d'Endurance, sa description courte, un objet requis éventuel et un effet moteur. Le moteur vérifie le profil Sorcier, les formules apprises, l'Endurance disponible et l'objet requis avant de déduire le coût de lancement. Les points de compétence peuvent être accordés par les choix du scénario. Un objet est conservé sauf si `consumeItem` vaut `true`.

Effets disponibles dans la démo : `heal` (récupération plafonnée à l'Endurance de départ), `damage` (dégât à l'adversaire en combat), `skill` (bonus au prochain assaut) et `luck` (récupération plafonnée à la Chance de départ). D'autres effets narratifs se résolvent par les choix et conditions des pages, pas par du texte de formule intégré au moteur.

## Pages, objets et sauvegarde

Les pages peuvent autoriser un repas (`allowMeal`, `mealRestore`) ou proposer un test de Chance (`testLuck`, avec `luckyTarget` et `unluckyTarget`). Les caractéristiques et objets restent modifiables par les effets de choix du format JSON. La progression, les pages découvertes, le personnage et le combat en cours sont enregistrés dans le navigateur.
