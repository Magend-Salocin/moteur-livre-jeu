# Acte 2 : De la montagne à la route

Document de conception. Il remplace le plan du premier jet ([../textes/acte-2-la-descente.md](../textes/acte-2-la-descente.md)), dont la partie montagne (crêtes, ravin, gué, loup-ronce) reste réutilisable pour l'étape 1.

## Le principe

L'acte dure une journée, de la sortie de la grotte jusqu'au soir. Le héros suit une route commerçante vers Brennefort. À chaque étape, il peut la garder, ou faire un détour d'environ une heure dans les zones sauvages.

Le héros n'a pas de carte, mais il se souvient à peu près de la région : un repaire de monstres ici, un vieux château là. Au premier passage, ces souvenirs sont flous. Dans une boucle rejouée, ils deviennent précis.

Ce que le héros fait sur la route prépare le siège, sans qu'il le sache.

L'acte se termine le soir, là où le héros s'est arrêté. Le lendemain matin, un bruit au loin le ramène vers la route, où commence l'acte 3.

## La géographie

```mermaid
flowchart TD
  G["Grotte<br/>flanc de montagne"] --> E1["Étape 1 · Matin<br/>Descente de la montagne"]
  E1 --> E2["Étape 2 · Midi<br/>La plaine et le poste de garde"]
  E2 --> E3["Étape 3 · Après-midi<br/>La forêt"]
  E3 --> E4["Étape 4 · Soir<br/>Le relais ou le camp"]
  E1 -.->|détour| W1["Tour de guet en ruine<br/>vue sur le nord"]
  E2 -.->|détour| W2["Les marais<br/>nid de rats, gobelins"]
  E3 -.->|détour| W3["Le donjon de la forêt<br/>on peut s'y perdre"]
  W1 -.-> E2
  W2 -.-> E3
  W3 -.-> E4
```

## Les quatre étapes

À chaque étape, le héros choisit entre la route et un détour. Il ne peut pas faire les deux. Sur la route, il rencontre des gens. En détour, il agit dans les zones sauvages.

| Étape | Sur la route | En détour |
| --- | --- | --- |
| 1. Matin : la descente de la montagne | Les crêtes ou le ravin, le loup-ronce (combat évitable) | La tour de guet en ruine : on y voit la horde au loin, au nord |
| 2. Midi : la plaine | Le poste de garde, le marchand (Ansel), les voyageurs qui fuient le nord | Les marais : le nid des rats qui portent la maladie, un camp de gobelins avec un prisonnier |
| 3. Après-midi : la forêt | Le sentier forestier, une rencontre (aventurière perdue, éclaireur blessé) | Le donjon : équipement, et un indice sur les anneaux |
| 4. Soir : la halte | Le relais de la route : une auberge, des nouvelles | Camper en zone sauvage, là où le dernier détour a mené le héros |

Au plus trois détours possibles (étapes 1 à 3). En pratique, le joueur en fait un ou deux, et laisse forcément quelque chose de côté.

## Ce que chaque détour change

| Détour | Si le héros y va | S'il n'y va pas |
| --- | --- | --- |
| La tour de guet | Il voit la horde approcher. Il peut prévenir quelqu'un ou commencer à piéger la route : la horde est retardée (plus de créneaux au village) | Il découvrira la horde à Brennefort, sans avance |
| Les marais | Il détruit le nid de rats : la maladie de Brennefort sera faible. Il peut libérer le prisonnier des gobelins | Les rats suivent la route jusqu'à Brennefort, dans les sacs de grain des marchands : la maladie y sera forte |
| Le donjon | Équipement utile au siège, indice sur les anneaux | Rien de grave, mais il arrive moins bien armé |

## La maladie

La maladie vient des marais. Des rats y pullulent autour d'un ancien puits effondré, et se glissent dans les sacs de grain des marchands qui passent sur la route. Si le héros ne détruit pas le nid, la maladie arrive à Brennefort avant lui, et le chantier « maladie » de l'acte 6 commence au plus haut.

Indices sur la route : un marchand qui se plaint des rats dans son grain, un voyageur fiévreux au poste de garde.

## La horde

La horde vient du nord. Depuis la tour de guet (ou grâce à un éclaireur), le héros peut la voir avancer. Il peut alors :

- piéger la route ou un passage, ce qui la retarde ;
- prévenir le poste de garde, qui pourra rejoindre Brennefort ;
- envoyer quelqu'un prévenir Brennefort à l'avance.

## Les compagnons

Des personnages clés de l'histoire, que l'on peut recruter sur la route. Chacun a un rôle au village et au siège, et pourra revenir dans les livres suivants.

| id | Nom | Où le trouver | Rôle au village et au siège |
| --- | --- | --- | --- |
| `isolde` | Isolde Merrin, médecin itinérante (humaine) | Prisonnière des gobelins, dans les marais | Connaît le remède de la maladie |
| `nyra` | Nyra Felbrume, éclaireuse (demi-elfe) | Blessée dans la forêt, sur le sentier | Repérage : suit la horde, donne des indices sur le compte à rebours |
| `garrow` | Sergent Hob Garrow (humain) | Le poste de garde de la plaine | Amène ses gardes à Brennefort si on le convainc |
| `kesk` | Kesk (gobelin) | Déserteur de la horde, caché dans le donjon | Connaît les plans de la horde. Le convoi se méfie de lui |

Recruter un compagnon prend du temps (le secourir, le convaincre). On ne peut pas tous les avoir.

## La délégation

Le héros ne peut pas être partout, mais il peut convaincre quelqu'un d'agir à sa place : envoyer le sergent prévenir Brennefort, demander à Nyra de surveiller la horde, dire à un voyageur qu'un autre est attaqué par deux gobelins un peu plus loin.

- La personne accepte ou non, et réussit ou non. Le héros ne l'apprend que plus tard.
- Les chances dépendent de l'avancée du joueur : ses aptitudes (l'Émissaire convainc mieux), son lien avec la personne, et ce qu'il sait déjà grâce aux boucles précédentes.
- Proposition de règle : un jet de deux dés contre un score d'Influence, qui augmente avec les aptitudes, les liens et les boucles. Plus l'Influence est haute, plus la mission a de chances de réussir.

C'est l'apprentissage du siège : il faut choisir qui envoyer où.

## Ce que la boucle apporte

Au premier passage, le joueur découvre la journée. Dans une boucle rejouée, il sait ce qui se passe et où : la horde au nord, le nid de rats dans les marais, le prisonnier des gobelins, Kesk dans le donjon. Il ne peut toujours pas tout faire lui-même, mais il peut :

- aller droit à l'essentiel ;
- envoyer d'autres personnes là où il ne peut pas aller (le sergent aux marais, un voyageur à la tour) ;
- prévenir les gens de ce qui les attend.

Son Influence a aussi augmenté, donc ses délégations réussissent plus souvent.

## Ce que le premier jet garde

- La descente de la montagne : les crêtes, le ravin, le gué, le loup-ronce (le combat évitable).
- Ansel le colporteur, qui devient le marchand de la plaine.
- La mort qui renvoie à la grotte.
- Le rêve de la nuit et la borne aux deux cercles.

## Point technique

Le moteur gère le test de Chance (deux dés contre la Chance). La délégation demande un test du même type contre une autre caractéristique (l'Influence). À vérifier ou à ajouter dans le moteur.
