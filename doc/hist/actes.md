# Découpage en actes

Source : [brouillons.txt](brouillons.txt). Les numéros renvoient aux paragraphes.

Le texte n'est pas découpé en actes. Il suit une structure régulière : chaque journée de voyage relie deux villages. Entre les deux, le chemin se divise en plusieurs routes qui se rejoignent toujours au village suivant. Chaque journée forme donc un acte.

| Acte | Trajet | Entrée → sortie | Routes possibles et rencontres |
| --- | --- | --- | --- |
| Prologue | La légende de la Couronne | Avant le § 1 | Le vol de la Couronne par les Hommes-Oiseaux, la mission du héros |
| 1. Le départ | Avant-Poste → Cantopani → embranchement | § 1 → § 183 | Le Sergent à l'Œil de Lynx, le villageois roux, le marchand (6 objets), les Bandits. À l'embranchement, le vieil homme dans l'arbre et la page 102 |
| 2. Jour 1 → Kristatanti | Embranchement → Kristatanti | § 183 → § 28 | Par les collines : l'écureuil voleur, la nuit, la clairière aux têtes, puis les mines des Gobelins (Ogre, Gobelin à la clé) ou les Chasseurs de Têtes. Par la vallée : les Elvins la nuit, puis le village des Elvins (boîtes de Mananka) ou les Herbes Voleuses |
| 3. Jour 2 → Dhumpus | Kristatanti → Dhumpus | § 45 → § 176 | Par la forêt : la maison d'Alianna. Par la route : le mendiant aveugle, le char à bœufs, le Léa-Ki et le Géant des Collines |
| 4. Jour 3 → Birritanti | Dhumpus → Birritanti | § 208 → § 111 | Le village des pestiférés, ou le pont de Vancass (énigmes), ou le Troll sentinelle. Les trois routes mènent à la rencontre avec Jann le Marmouscule (§ 220) |
| 5. Birritanti | La fête des jeunes | § 111 → § 67 | La taverne de Glandragor (la hache, Vik), les Chutes de Cristal, l'auberge |
| 6. Jour 4 → Torrepani | Birritanti → Torrepani | § 67 → § 232 | Le champ de Lotus Noirs, ou Letorve l'assassin. Puis Louche Lune, où l'on peut se débarrasser de Jann |
| 7. La quête des Svinns | Torrepani → les cavernes | § 232 → § 195 | La capture, Proséus, la descente dans la fosse, puis les cavernes : le rocher qui roule, la fosse aux serpents, le piège à eau, l'effondrement |
| 8. Le dénouement | Le repaire de la Manticore → départ vers Kharé | § 195 → § 456 | Le combat contre la Manticore, la fille rendue à Proséus, la clé de la Porte du Sud de Kharé |

## Notes pour le moteur

- L'acte 5 est un hub plutôt qu'un trajet : le joueur y choisit librement entre plusieurs lieux du même village.
- Les règles de jeu suivent ce découpage en journées. À chaque changement d'acte, le jeu vérifie si le héros a mangé (−3 ENDURANCE sinon) et s'il a dormi. Il applique aussi la peste (−3 chaque matin). Ce serait un bon endroit pour placer ces contrôles.
- Le § 151 (la fillette retrouvée) fait passer de l'acte 7 à l'acte 8. Il manquait dans le texte et a été écrit.
- Deux routes mènent directement au village pestiféré de l'acte 4 (§ 147) par le § 36 : la crête après le Léa-Ki (§ 250 → 188), qui saute Dhumpus, et la nuit en forêt en sortant de Dhumpus (§ 14).
- La carte des embranchements est dans [carte.md](carte.md).
