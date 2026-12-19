// Génère story.json pour le livre 1 (Brennefort).
// Modifier ce fichier, puis lancer : node histoires/livre1-brennefort/build.mjs

import { writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

// ---------- Aides d'écriture ----------
const set = (key, value) => ({ type: "stat", key, operation: "set", value });
const add = (key, value = 1) => ({ type: "stat", key, operation: "add", value });
const item = name => ({ type: "item", operation: "add", value: name });
const rations = value => ({ type: "provisions", value });
const eq = (stat, value) => ({ stat, operator: "eq", value });
const gte = (stat, value) => ({ stat, operator: "gte", value });
const gt = (stat, value) => ({ stat, operator: "gt", value });
const lte = (stat, value) => ({ stat, operator: "lte", value });
const hasItem = name => ({ operator: "hasItem", item: name });
const when = (requires, ...effects) => ({ requires, effects });
const always = (...effects) => ({ effects });
const extra = (requires, text) => ({ requires, text });
const go = (label, target, options = {}) => ({ label, target, ...options });
const influenceTest = (label, successTarget, failureTarget, options = {}) =>
  ({ label, test: { stat: "influence", successTarget, failureTarget }, ...options });

const pages = {};
const page = (id, content) => { pages[id] = content; };

const REPLAY = gte("boucles", 1);
const LOOP_KEEP = ["apt_*", "nb_apt", "influence", "boucles", "mem_*"];

// ---------- Caractéristiques du scénario ----------
const flags = [
  "boucles", "nb_apt", "choix_apt", "sac_trie", "kw_inscription",
  "apt_cartographe", "apt_batisseur", "apt_guerisseur", "apt_pisteur", "apt_emissaire",
  "kw_horde_vue", "kw_defile", "kw_garrow", "kw_rats", "kw_puits_brule", "isolde_village",
  "comp_isolde", "comp_nyra", "kw_nyra_mission", "kw_anneaux", "kw_plans_horde", "comp_kesk",
  "mem_horde", "mem_puits", "mem_isolde", "mem_kesk", "mem_siege", "mem_ouest", "mem_chef",
  "arg", "confiance", "phase", "nb_haltes", "lecon_pieges", "kw_ouest", "kw_secret_indice",
  "kw_anneaux_sens", "kw_secret",
  "reste", "creneau", "jour2", "jour3", "maladie", "reserves", "palissade", "reperage", "pieges",
  "b_soin", "b_chasse", "b_constr", "b_pieges", "b_reperage",
  "force_porte", "force_rempart", "force_ouest", "tenue", "breche",
  "aelith_blessee", "vivant_maelwen", "vivant_brannoc", "reserves_brulees"
];
const people = ["aelith", "brannoc", "orsk", "kaira", "dorian", "thalen", "maelwen", "fennick", "tobbin"];
for (const person of people) flags.push(`lien_${person}`, `mem_lien_${person}`);
const initialStats = Object.fromEntries(flags.map(key => [key, 0]));
Object.assign(initialStats, { influence: 6, or: 3, vivant_maelwen: 1, vivant_brannoc: 1 });

// ---------- Mort et boucle ----------
page("mort", {
  title: "Le froid",
  category: "fin",
  text: "La douleur s'éteint d'un coup. Les bruits s'éloignent, puis tout devient noir et silencieux.\n\nPuis il y a le froid. Une goutte d'eau glacée s'écrase sur votre joue.",
  choices: [go("Ouvrir les yeux", "a1_01", {
    effects: [add("boucles"), add("influence")],
    loop: { keep: LOOP_KEEP }
  })]
});

// ---------- Acte 1 : La grotte ----------
page("a1_01", {
  title: "Acte 1 · Le réveil",
  category: "exploration",
  onEnter: [when(eq("boucles", 0), set("choix_apt", 2)), when(REPLAY, set("choix_apt", 1))],
  text: "Une goutte d'eau glacée s'écrase sur votre joue. Vous ouvrez les yeux. Au-dessus de vous, une voûte de pierre luit d'humidité. Plus loin, au bout d'une galerie, une tache de lumière blanche signale la sortie. Vous êtes allongé sur une couverture, au fond d'une grotte, le corps raide comme après une longue nuit à même le sol.\n\nVous rassemblez vos pensées. Votre enfance, les visages de ceux qui vous ont élevé, les années d'entraînement, le poids de votre première épée : tout est là, net et précis. Vous êtes un aventurier, chasseur de monstres de métier, et ce n'est pas la première fois que vous vous réveillez dans un endroit pareil.\n\nUne seule chose vous échappe : la mission qui vous a conduit ici. À sa place, il n'y a qu'un vide, comme une page arrachée.\n\nVotre sac est posé à côté de vous. Votre épée est appuyée contre la paroi.",
  texts: [extra(REPLAY, "Cette goutte d'eau, vous l'avez déjà sentie. Ce plafond, vous l'avez déjà vu. Une certitude vous traverse, glacée : vous êtes déjà mort, et vous êtes revenu ici.")],
  choices: [go("Fouiller votre sac", "a1_02"), go("Examiner la grotte", "a1_05")]
});

page("a1_02", {
  title: "Le sac",
  category: "exploration",
  onEnter: [always(item("Griffe Noire"), item("Avis de Prime"))],
  text: "Vous videz votre sac sur la couverture : deux rations de voyage, une gourde, un briquet, une bourse de quelques pièces, et un carnet à couverture de cuir, gonflé d'humidité.\n\nAu fond, enveloppée dans un linge taché de sang séché, vous trouvez une griffe noire, longue comme la main : un trophée de chasse. Avec elle, un avis de prime déchiré. On n'y lit plus que « Brennefort », « récompense » et le début d'une somme. Voilà qui vous rassure : votre contrat est accompli, il ne reste qu'à toucher votre dû.\n\nEt puis il y a tout le reste : bien plus d'équipement qu'un voyageur n'en emporte d'habitude, comme si vous aviez préparé plusieurs missions à la fois.",
  choices: [go("Ouvrir le carnet", "a1_03"), go("Trier l'équipement", "a1_06")]
});

page("a1_03", {
  title: "Le carnet",
  category: "exploration",
  onEnter: [always(item("Carnet Gribouillé"))],
  text: "Les pages sont couvertes d'une écriture serrée, pressée, presque rageuse. L'eau a fait couler l'encre. Cette écriture vous semble étrangement familière.\n\nVous déchiffrez quelques fragments :\n« … pas la porte ouest… »\n« … trois jours, peut-être moins… »\n« … ne surtout pas la laisser seule sur le… »\n\nAu bas d'une page, quelqu'un a dessiné deux cercles entrelacés, repassés tant de fois que la plume a percé le papier.",
  texts: [
    extra(gte("mem_horde", 1), "Une ligne que vous n'aviez pas pu lire est devenue nette : « La tour en ruine. Le défilé. Les faire tomber dedans. »"),
    extra(gte("mem_puits", 1), "Une autre : « Le vieux puits des marais. Les rats. BRÛLER. »"),
    extra(gte("mem_isolde", 1), "Et encore : « La médecin, chez les gobelins. Sans elle, la fièvre gagne. »"),
    extra(gte("mem_kesk", 1), "« Le gobelin du donjon dit vrai. L'écouter. »"),
    extra(gte("mem_siege", 1), "En travers d'une page, en lettres énormes : « ILS ATTAQUENT DE NUIT. L'OUEST CÈDE. »")
  ],
  choices: [go("Ranger le carnet et trier l'équipement", "a1_06")]
});

page("a1_04", {
  title: "L'épée",
  category: "exploration",
  text: "Vous prenez votre épée. Vous connaissez chaque détail de sa garde, l'usure du cuir sous vos doigts. Mais la pointe est ébréchée, et une fine poussière grise s'est logée dans les entailles de la lame. De la poussière de roche.\n\nVous ne vous souvenez pas de vous en être servi contre de la pierre.",
  choices: [
    go("Gagner la sortie", "a1_10", { requires: eq("sac_trie", 1) }),
    go("Fouiller votre sac", "a1_02", { requires: eq("sac_trie", 0) })
  ]
});

page("a1_05", {
  title: "La grotte",
  category: "exploration",
  text: "La grotte est étroite et basse. Près de votre couverture, les restes d'un feu : des cendres froides, tassées par l'humidité. Dans la poussière, il n'y a pas d'autres traces de pas que les vôtres.\n\nVers la sortie, la lumière du jour éclaire la paroi. Des lettres y sont profondément entaillées.",
  choices: [go("Lire l'inscription", "a1_07"), go("Fouiller d'abord votre sac", "a1_02")]
});

const aptitudes = [
  ["cartographe", "Cartographe", "Le carnet de relevés, le compas et les fusains", "Des cartes à demi achevées, des croquis de cols et de gués : vous savez lire un terrain comme d'autres lisent un livre.", []],
  ["batisseur", "Bâtisseur", "Le marteau, le cordeau et la boîte de clous", "Palissades, ponts de fortune, pièges à fosse : vous avez toujours su faire tenir les choses debout, et en faire tomber d'autres.", []],
  ["guerisseur", "Guérisseur", "La trousse d'herbes, les bandes et les aiguilles", "L'odeur des herbes séchées vous ramène au chevet de blessés dont vous vous rappelez encore les noms. Vous savez recoudre une plaie et reconnaître une fièvre.", []],
  ["pisteur", "Pisteur", "Les collets, le couteau à dépecer et l'appeau", "Une piste dans la boue, une branche cassée, une odeur dans le vent : rien ne vous échappe, et vous ne laissez jamais un groupe le ventre vide.", []],
  ["emissaire", "Émissaire", "Le sceau de messager et le nécessaire d'écriture", "Le sceau porte l'emblème des messagers des Marches d'Ondaran. Vous savez quels mots apaisent une sentinelle et lesquels ouvrent une porte.", [add("influence", 2)]]
];

page("a1_06", {
  title: "Trier l'équipement",
  category: "decision",
  text: "Vous étalez l'équipement en cinq tas. Chacun correspond à une manière de mener vos missions, et vos mains reconnaissent chaque outil. Mais vous ne pourrez pas tout porter.",
  texts: [
    extra(gte("nb_apt", 1), "Certains tas, vos mains les ont déjà choisis, ailleurs ou autrefois. Ceux-là, vous les gardez sans même y penser. Il vous reste de la place pour un autre."),
    extra(eq("nb_apt", 5), "Tout cela, vous le maîtrisez déjà. Vous bouclez votre sac.")
  ],
  choices: [
    ...aptitudes.map(([key, , label]) => go(label, `a1_apt_${key}`, {
      requires: [eq(`apt_${key}`, 0), gt("choix_apt", 0)],
      effects: [add("choix_apt", -1)]
    })),
    go("Boucler votre sac", "a1_09", { requires: eq("nb_apt", 5) })
  ]
});

for (const [key, name, , description, bonus] of aptitudes) {
  page(`a1_apt_${key}`, {
    title: `Aptitude : ${name}`,
    category: "decision",
    onEnter: [always(set(`apt_${key}`, 1), add("nb_apt"), ...bonus)],
    text: `${description}\n\nVous gagnez l'aptitude ${name}.`,
    choices: [
      go("Choisir un autre lot", "a1_06", { requires: gt("choix_apt", 0) }),
      go("Laisser le reste", "a1_09", { requires: eq("choix_apt", 0) })
    ]
  });
}

page("a1_07", {
  title: "L'inscription",
  category: "exploration",
  onEnter: [always(set("kw_inscription", 1))],
  text: "Les lettres sont grandes et irrégulières, creusées à coups de lame. Autour d'elles, la roche est encore claire : elles ont été gravées il y a peu.\n\nVA À BRENNEFORT\n\nSous les mots, une flèche pointe vers la sortie. Le nom ne vous dit rien. Et pourtant, en le prononçant à voix basse, vous sentez votre cœur se serrer, comme à l'approche d'un rendez-vous qu'on ne doit pas manquer.",
  choices: [
    go("Examiner votre épée", "a1_04"),
    go("Gagner la sortie", "a1_10", { requires: eq("sac_trie", 1) }),
    go("Fouiller votre sac", "a1_02", { requires: eq("sac_trie", 0) })
  ]
});

page("a1_09", {
  title: "Ce que vous laissez",
  category: "exploration",
  onEnter: [
    always(set("sac_trie", 1)),
    ...aptitudes.map(([key, name]) => when(eq(`apt_${key}`, 1), item(`Équipement de ${name}`)))
  ],
  text: "Vous enveloppez les tas restants dans la couverture et vous les poussez au fond de la grotte. Au moment de les abandonner, vous hésitez. Ce geste vous paraît étrangement familier, comme si vous l'aviez déjà fait.",
  choices: [
    go("Gagner la sortie", "a1_10", { requires: eq("kw_inscription", 1) }),
    go("Gagner la sortie", "a1_07", { requires: eq("kw_inscription", 0) })
  ]
});

page("a1_10", {
  title: "La lumière",
  category: "exploration",
  text: "La lumière vous aveugle un instant. Vous débouchez sur une corniche, à flanc de montagne. Au-dessous, des pentes couvertes de pins descendent vers une plaine encore noyée de brume, et plus loin, une forêt sombre. Le soleil se lève.\n\nQuelque part au-delà se trouve Brennefort, et votre prime. Vous ajustez votre sac et vous vous engagez sur le sentier.",
  choices: [go("Acte 2 : descendre vers la route", "a2_01")]
});

// ---------- Acte 2 : De la montagne à la route ----------
page("a2_01", {
  title: "Acte 2 · Le matin, la descente",
  category: "decision",
  text: "Le sentier descend en lacets entre les pins. Plus haut, sur un éperon rocheux, se dresse une tour de pierre à demi effondrée. Vous savez, sans savoir comment, que de là-haut on voit très loin vers le nord.\n\nLa journée sera courte. Chaque détour vous coûtera du temps.",
  texts: [extra(gte("mem_horde", 1), "Cette fois, vous savez ce que vous verrez de là-haut. Et ce qu'on peut faire du défilé.")],
  choices: [go("Continuer à descendre vers la plaine", "a2_02"), go("Faire le détour par la tour en ruine", "a2_10")]
});

page("a2_02", {
  title: "Le rocher fendu",
  category: "decision",
  text: "Au bout d'une heure, le sentier se divise devant un rocher fendu en deux. À gauche, une piste longe les crêtes : un long détour, à découvert. À droite, le sentier plonge dans un ravin étroit où gronde un torrent.",
  choices: [
    go("Prendre les crêtes", "a2_03"),
    go("Descendre dans le ravin", "a2_04"),
    go("Suivre l'ancien gué de votre carte", "a2_05", { requires: eq("apt_cartographe", 1) })
  ]
});

page("a2_03", {
  title: "La source",
  category: "exploration",
  onEnter: [always(add("endurance", 2))],
  text: "La piste des crêtes est longue, mais la vue porte jusqu'à la plaine, où serpente une route claire. En passant près d'un rocher moussu, vous vous arrêtez net : une source coule juste derrière, vous en êtes sûr. Elle est là, claire et glacée. Vous n'êtes pourtant jamais venu ici.\n\nVous buvez longuement (+2 Endurance).",
  choices: [go("Descendre vers la plaine", "a2_20")]
});

page("a2_04", {
  title: "Le ravin",
  category: "exploration",
  text: "Le ravin est sombre et humide. Sur une pierre plate, vous trouvez les restes d'une brebis à moitié dévorée. La carcasse est encore tiède.",
  choices: [
    go("Lire les traces", "a2_06", { requires: eq("apt_pisteur", 1) }),
    go("Avancer, la main sur la garde", "a2_07", { requires: eq("apt_pisteur", 0) })
  ]
});

page("a2_05", {
  title: "Le gué",
  category: "exploration",
  text: "Dans votre carnet de relevés, vous reconnaissez votre propre tracé : un sentier de bergers qui mène à un ancien gué, en aval du ravin. Sur l'autre rive, une silhouette hérissée se glisse entre les rochers, de la taille d'un grand loup. Vous l'avez évitée sans même la croiser.",
  choices: [go("Descendre vers la plaine", "a2_20")]
});

page("a2_06", {
  title: "Les traces",
  category: "decision",
  text: "Les traces sont larges, les griffes profondes. Sur les ronces pendent de longues épines noires. Un loup-ronce : seul, repu, sans doute endormi à cette heure. Un peu plus haut, vous repérez l'entrée de sa tanière.",
  choices: [go("Passer sans bruit", "a2_11"), go("L'attaquer pendant son sommeil", "a2_08")]
});

page("a2_07", {
  title: "Le loup-ronce",
  type: "combat",
  category: "combat",
  text: "Une masse hérissée jaillit d'entre les rochers. Un loup-ronce : vous en avez déjà abattu. Son pelage d'épines arrête les lames, mais son ventre et sa gorge sont tendres. Vous visez bas.",
  encounter: { name: "Loup-ronce", habilete: 7, endurance: 8, win: "a2_09", lose: "mort" }
});

page("a2_08", {
  title: "La tanière",
  type: "combat",
  category: "combat",
  text: "Vous frappez avant que la bête n'ouvre les yeux. Elle se dresse en hurlant, la gorge ouverte.",
  encounter: { name: "Loup-ronce blessé", habilete: 7, endurance: 3, win: "a2_09", lose: "mort" }
});

page("a2_09", {
  title: "Le trophée",
  category: "exploration",
  onEnter: [always(item("Épines de Loup-Ronce"))],
  text: "La bête s'effondre dans le torrent. Vous saviez exactement d'où elle allait bondir, comme si vous l'aviez déjà vue faire. Vous arrachez une poignée d'épines noires à son pelage, dures comme des clous.",
  choices: [go("Descendre vers la plaine", "a2_20")]
});

page("a2_10", {
  title: "La tour en ruine",
  category: "decision",
  onEnter: [always(set("kw_horde_vue", 1), set("mem_horde", 1))],
  text: "Vous grimpez par les pierres disjointes jusqu'au sommet.\n\nVers le nord, à l'horizon, une longue tache sombre avance entre les collines. Des fumées s'en élèvent, des éclats de métal, des étendards déchirés, des silhouettes trop nombreuses pour être comptées. Une horde. Elle descend vers le sud, vers la route.\n\nJuste au-dessous, la route du nord passe dans un défilé étroit, dominé par des éboulis.",
  choices: [go("Provoquer un éboulement dans le défilé", "a2_12"), go("Redescendre vers la plaine", "a2_20")]
});

page("a2_11", {
  title: "Le sommeil de la bête",
  category: "exploration",
  text: "Vous longez le torrent en posant les pieds sur la pierre nue. Sous la tanière, vous entendez la respiration lente de la bête. Elle ne se réveille pas.",
  choices: [go("Descendre vers la plaine", "a2_20")]
});

page("a2_12", {
  title: "L'éboulement",
  category: "exploration",
  onEnter: [
    when(eq("apt_batisseur", 1), set("kw_defile", 2)),
    when(eq("apt_batisseur", 0), set("kw_defile", 1), add("endurance", -2))
  ],
  text: "Le nuage de poussière retombe lentement sur le défilé.",
  texts: [
    extra(eq("apt_batisseur", 1), "Vous avez repéré le rocher qui retenait tout l'éboulis. Un levier, une poussée, et la moitié de la pente s'est écroulée dans le défilé. La horde mettra longtemps à passer."),
    extra(eq("apt_batisseur", 0), "Vous avez poussé des rochers jusqu'à ce que vos bras tremblent (-2 Endurance). Une partie de la pente a fini par glisser dans le défilé. Cela les ralentira un peu.")
  ],
  choices: [go("Redescendre vers la plaine", "a2_20")]
});

page("a2_20", {
  title: "Midi, la plaine",
  category: "decision",
  text: "Vous débouchez dans la plaine. Une route pavée la traverse, bordée de bornes usées. Sur l'une d'elles, on a gravé deux cercles entrelacés : le dessin de votre carnet. Une borne plus loin : « Brennefort, deux jours ».\n\nUn poste de garde surveille la route. Vers l'ouest s'étendent des marais d'où monte une odeur de vase. Un souvenir flou : un vieux puits, quelque part là-dedans. Et des rats.",
  texts: [extra(gte("mem_puits", 1), "Ce n'est plus un souvenir flou. Vous savez exactement où est le puits, et ce qui grouille dedans.")],
  choices: [go("Suivre la route jusqu'au poste de garde", "a2_21"), go("Faire le détour par les marais", "a2_30")]
});

page("a2_21", {
  title: "Le poste de garde",
  category: "rencontre",
  text: "Le poste n'est qu'une tour carrée et une palissade. Six gardes fatigués y tiennent la route. Leur chef, un homme trapu à la barbe grise, vient à votre rencontre.\n\n« Sergent Hob Garrow. Des nouvelles du nord, il en arrive de mauvaises. Des fermes brûlées, des familles qui descendent avec leurs charrettes. Et j'ai ordre de tenir ce poste avec six hommes. »",
  texts: [extra(REPLAY, "Vous connaissez ce visage. Vous savez déjà ce qu'il va dire. Vous ne pouvez pas être partout, mais lui a des hommes.")],
  choices: [
    go("Lui parler de la horde que vous avez vue", "a2_22", { requires: eq("kw_horde_vue", 1) }),
    influenceTest("Lui demander d'envoyer deux hommes brûler le vieux puits des marais", "a2_24b", "a2_24c", { requires: [gte("mem_puits", 1), eq("kw_puits_brule", 0)] }),
    influenceTest("Lui demander d'envoyer ses hommes libérer une médecin prisonnière des gobelins", "a2_24d", "a2_24c", { requires: [gte("mem_isolde", 1), eq("comp_isolde", 0)] }),
    go("Le saluer et passer", "a2_23")
  ]
});

page("a2_22", {
  title: "Le sergent",
  category: "decision",
  text: "Vous lui racontez ce que vous avez vu depuis la tour. Le sergent pâlit.\n\n« Si c'est vrai, ce poste ne tiendra pas une heure. Mais je ne peux pas abandonner mon poste sur la parole d'un inconnu. »",
  choices: [
    influenceTest("Le convaincre de se replier à Brennefort", "a2_24", "a2_24c"),
    go("Ne pas insister", "a2_23")
  ]
});

page("a2_24", {
  title: "Le repli",
  category: "rencontre",
  onEnter: [always(set("kw_garrow", 1))],
  text: "Le sergent vous regarde longuement, puis il se tourne vers ses hommes. « On plie bagage. Demain à l'aube, on part pour Brennefort. »",
  choices: [go("Continuer", "a2_23")]
});

page("a2_24b", {
  title: "Le feu dans les marais",
  category: "rencontre",
  onEnter: [always(set("kw_puits_brule", 1), set("kw_rats", 1))],
  text: "Le sergent fronce les sourcils, puis hoche la tête. « Des rats, hein ? On en a plein les sacs de grain. » Il désigne deux gardes. Une heure plus tard, une colonne de fumée noire s'élève au-dessus des marais.",
  choices: [go("Continuer", "a2_23")]
});

page("a2_24c", {
  title: "Un refus",
  category: "rencontre",
  text: "Le sergent secoue la tête. « Désolé, l'ami. Mes ordres sont mes ordres. »",
  choices: [go("Continuer", "a2_23")]
});

page("a2_24d", {
  title: "Les hommes du sergent",
  category: "rencontre",
  onEnter: [always(set("isolde_village", 1))],
  text: "« Une médecin ? On en manque assez comme ça. » Trois gardes partent vers les marais, lances au poing. Ils la ramèneront jusqu'à Brennefort, promet le sergent.",
  choices: [go("Continuer", "a2_23")]
});

page("a2_23", {
  title: "Le colporteur",
  category: "rencontre",
  text: "Contre le mur du poste, un vieux colporteur, Ansel, vide un sac de grain par terre en jurant.\n\n« Des rats ! Des rats partout dans mon grain depuis que j'ai longé les marais. » Il vous propose quand même sa marchandise, 1 pièce d'or l'article.\n\nDans un coin du poste, un voyageur grelotte sous une couverture.",
  choices: [
    go("Acheter une corde (1 or)", "a2_23", { requires: [gte("or", 1), { operator: "notHasItem", item: "Corde" }], effects: [add("or", -1), item("Corde")] }),
    go("Acheter une lanterne (1 or)", "a2_23", { requires: [gte("or", 1), { operator: "notHasItem", item: "Lanterne" }], effects: [add("or", -1), item("Lanterne")] }),
    go("Acheter une ration (1 or)", "a2_23", { requires: gte("or", 1), effects: [add("or", -1), rations(1)] }),
    go("Examiner le voyageur fiévreux", "a2_25", { requires: eq("apt_guerisseur", 1) }),
    go("Reprendre la route", "a2_40")
  ]
});

page("a2_25", {
  title: "La fièvre",
  category: "exploration",
  onEnter: [always(set("kw_rats", 1), set("mem_puits", 1))],
  text: "Le voyageur brûle de fièvre. Sur ses chevilles, de petites morsures enflammées. « Je suis passé par les marais, près du vieux puits, murmure-t-il. Il y avait des rats… des centaines. »\n\nVous lui laissez des herbes contre la fièvre.",
  choices: [go("Reprendre la route", "a2_40")]
});

page("a2_30", {
  title: "Les marais",
  category: "decision",
  text: "Vous coupez à travers champs. Bientôt, le sol devient spongieux et une nuée de moucherons vous enveloppe.\n\nAu nord, les pierres d'un vieux puits effondré, autour duquel le sol semble remuer. Au sud, un filet de fumée et des voix rauques : un campement.\n\nVous n'aurez pas le temps de vous occuper des deux.",
  choices: [go("Aller vers le puits", "a2_31"), go("Aller vers le campement", "a2_33")]
});

page("a2_31", {
  title: "Le puits",
  category: "exploration",
  onEnter: [always(add("endurance", -2), set("kw_puits_brule", 1), set("kw_rats", 1), set("mem_puits", 1))],
  text: "Le sol remue, en effet : des centaines de rats grouillent autour du puits. Vous entassez des joncs secs dans le conduit et vous y mettez le feu. Les rats fuient en hurlant, certains vous mordent au passage (-2 Endurance). Quand les flammes retombent, il ne reste du nid qu'une bouillie noire et fumante.",
  choices: [
    go("Soigner vos morsures", "a2_32", { requires: eq("apt_guerisseur", 1) }),
    go("Retourner vers la route", "a2_40")
  ]
});

page("a2_32", {
  title: "Les morsures",
  category: "exploration",
  text: "Ces rats portaient une maladie, vous en êtes sûr : ce genre de morsure s'infecte en une nuit. Mais vous l'avez traitée à temps.",
  choices: [go("Retourner vers la route", "a2_40")]
});

page("a2_33", {
  title: "Le campement",
  category: "decision",
  text: "Trois gobelins se disputent un sac de provisions autour d'un feu. À l'écart, une femme est attachée à un piquet. Elle porte une sacoche de cuir et un tablier taché.",
  choices: [
    go("Les attaquer", "a2_34"),
    go("La libérer sans être vu", "a2_35", { requires: eq("apt_pisteur", 1) })
  ]
});

page("a2_34", {
  title: "Les gobelins",
  type: "combat",
  category: "combat",
  text: "Vous surgissez des joncs. Les gobelins saisissent leurs coutelas et se jettent sur vous ensemble.",
  encounter: { name: "Gobelins", habilete: 6, endurance: 9, win: "a2_36", lose: "mort" }
});

page("a2_35", {
  title: "Dans la vase",
  category: "exploration",
  text: "Vous contournez le campement à plat ventre. Quand les gobelins se lèvent pour se battre, vous tranchez les liens de la prisonnière et vous l'entraînez dans les joncs.",
  choices: [go("Continuer", "a2_36")]
});

page("a2_36", {
  title: "Isolde",
  category: "rencontre",
  onEnter: [always(set("comp_isolde", 1), set("kw_rats", 1), set("mem_puits", 1), set("mem_isolde", 1))],
  text: "« Isolde Merrin, médecin. Merci. J'étais venue étudier une fièvre qui frappe les fermes du coin. Ce sont les rats du vieux puits qui la portent, j'en suis sûre. Si personne ne brûle ce nid, la fièvre suivra la route avec les marchands. »\n\nElle accepte de faire route avec vous jusqu'à Brennefort.",
  choices: [go("Retourner vers la route", "a2_40")]
});

page("a2_40", {
  title: "L'après-midi, la forêt",
  category: "decision",
  text: "La route entre dans une forêt de chênes. Les pavés disparaissent sous la mousse. Vers l'est, à travers les arbres, vous devinez une masse de pierre grise couverte de lierre. Un souvenir, aussi net qu'une odeur : une porte basse, des marches qui descendent. Un donjon.",
  choices: [go("Rester sur le sentier", "a2_41"), go("Faire le détour par le donjon", "a2_50")]
});

page("a2_41", {
  title: "L'éclaireuse",
  category: "rencontre",
  text: "Une femme est assise contre un arbre, une flèche noire plantée dans la cuisse, l'arc à la main. Ses oreilles légèrement pointues trahissent du sang elfe.\n\n« Doucement. Nyra Felbrume, éclaireuse. Des éclaireurs gobelins, au nord de la forêt. Ils sont en avance sur le gros de la troupe. »",
  choices: [
    go("Soigner sa blessure", "a2_42", { requires: eq("apt_guerisseur", 1) }),
    go("Demander à Isolde de la soigner", "a2_42", { requires: eq("comp_isolde", 1) }),
    go("Bander sa plaie", "a2_43", { requires: [eq("apt_guerisseur", 0), eq("comp_isolde", 0)] })
  ]
});

page("a2_42", {
  title: "Une jambe de dette",
  category: "rencontre",
  onEnter: [always(set("comp_nyra", 1))],
  text: "La flèche sort proprement. Nyra se relève en grimaçant. « Je vous dois une jambe. Vous allez vers Brennefort ? Moi aussi : quelqu'un doit les prévenir. »",
  choices: [go("Reprendre le sentier", "a2_60")]
});

page("a2_43", {
  title: "Rester en arrière",
  category: "decision",
  text: "Elle refuse que vous la portiez. « Je vous ralentirais. Mais quelqu'un doit garder un œil sur cette horde. »",
  choices: [
    influenceTest("Lui demander de suivre la horde et de vous retrouver à Brennefort", "a2_43b", "a2_43c"),
    go("La laisser se reposer", "a2_60")
  ]
});

page("a2_43b", {
  title: "La mission de Nyra",
  category: "rencontre",
  onEnter: [always(set("kw_nyra_mission", 1))],
  text: "« Entendu. Je les suivrai de loin, et je vous retrouverai là-bas. »",
  choices: [go("Reprendre le sentier", "a2_60")]
});

page("a2_43c", {
  title: "Chacun son chemin",
  category: "rencontre",
  text: "Elle secoue la tête. « Je ne prends pas d'ordres d'un inconnu. Bonne route. »",
  choices: [go("Reprendre le sentier", "a2_60")]
});

page("a2_50", {
  title: "Sous les chênes",
  category: "decision",
  text: "Vous quittez le sentier. Plus aucune trace de chemin, et les troncs se ressemblent tous.",
  choices: [
    go("Vous orienter au soleil", "a2_51", { requires: eq("apt_cartographe", 1) }),
    { label: "Marcher droit devant", testLuck: { luckyTarget: "a2_51", unluckyTarget: "a2_50b" }, requires: eq("apt_cartographe", 0) }
  ]
});

page("a2_50b", {
  title: "Perdu",
  category: "exploration",
  onEnter: [always(add("endurance", -2))],
  text: "Vous tournez en rond une heure avant de trouver le donjon (-2 Endurance).",
  choices: [go("Entrer", "a2_51")]
});

page("a2_51", {
  title: "Le donjon",
  category: "exploration",
  onEnter: [always(item("Cor de Guet"), item("Fioles d'Huile de Feu"), set("kw_anneaux", 1))],
  text: "Une porte basse, des marches qui descendent, une salle voûtée. Dans un coffre bardé de fer : un cor de guet cerclé de bronze et deux fioles d'huile de feu.\n\nAu-dessus du coffre, deux cercles entrelacés sont gravés dans la pierre. Dessous, des mots dans une langue ancienne que vous parvenez à lire : « L'un lie. L'autre délie. »\n\nDerrière vous, un caillou roule sur les marches.",
  choices: [go("Vous retourner", "a2_52")]
});

page("a2_52", {
  title: "Kesk",
  category: "decision",
  text: "Un gobelin se tient en haut des marches, les mains levées, sans arme. Maigre, couvert de boue, il tremble.\n\n« Pas tuer ! Pas tuer ! Kesk n'est plus avec eux. Kesk est parti. »",
  texts: [extra(gte("mem_kesk", 1), "Kesk. Vous connaissiez son nom avant qu'il ne le dise.")],
  choices: [go("L'attaquer", "a2_53"), go("L'écouter", "a2_54")]
});

page("a2_53", {
  title: "Un goût amer",
  category: "exploration",
  text: "Il ne se défend même pas. Vous remontez les marches avec un goût amer dans la bouche, comme si vous veniez de commettre une erreur que vous aviez déjà commise.",
  choices: [go("Retourner vers le sentier", "a2_60")]
});

page("a2_54", {
  title: "Ce que sait Kesk",
  category: "decision",
  onEnter: [always(set("kw_plans_horde", 1), set("mem_kesk", 1))],
  text: "Kesk a fui la horde il y a trois nuits. « Le chef veut la route. Toute la route, et les villages. Ils marchent de nuit. Ils frappent de nuit. Le chef vient toujours lui-même à la porte, à la fin. Toujours. »",
  choices: [
    influenceTest("Le convaincre de vous accompagner", "a2_55", "a2_56"),
    go("Le laisser partir", "a2_60")
  ]
});

page("a2_55", {
  title: "Un compagnon inattendu",
  category: "rencontre",
  onEnter: [always(set("comp_kesk", 1))],
  text: "Kesk hésite, puis hoche vivement la tête. « Kesk vient. Kesk est utile. Kesk ne mange pas beaucoup. »",
  choices: [go("Retourner vers le sentier", "a2_60")]
});

page("a2_56", {
  title: "La fuite",
  category: "rencontre",
  text: "Kesk recule, puis détale entre les arbres. Vous ne le reverrez pas.",
  choices: [go("Retourner vers le sentier", "a2_60")]
});

page("a2_60", {
  title: "Le soir",
  category: "decision",
  text: "Le soleil descend derrière les chênes. Une clairière : un relais de rondins, une écurie, de la fumée à la cheminée. De l'autre côté, un creux abrité sous de grands sapins.",
  choices: [
    go("Dormir au relais (3 or)", "a2_61", { requires: gte("or", 3), effects: [add("or", -3)] }),
    go("Camper sous les sapins", "a2_62")
  ]
});

page("a2_61", {
  title: "Le relais",
  category: "rencontre",
  onEnter: [always(add("endurance", 4))],
  text: "La salle est pleine de voyageurs qui descendent du nord. On ne parle que des fermes brûlées. Votre nuit vous fait gagner 4 points d'Endurance.",
  texts: [
    extra(eq("kw_puits_brule", 0), "Un charretier qui revient de Brennefort raconte qu'il y a des rats dans les greniers, là-bas, et que deux enfants ont la fièvre."),
    extra(eq("kw_puits_brule", 1), "Un charretier raconte qu'on a vu une grande fumée sur les marais, et que les rats ont disparu des sacs de grain.")
  ],
  choices: [go("Dormir", "a2_63")]
});

page("a2_62", {
  title: "Le camp",
  category: "exploration",
  allowMeal: true,
  mealRestore: 4,
  onEnter: [
    always(add("endurance", 2)),
    when(eq("apt_batisseur", 1), add("endurance", 2)),
    when(eq("apt_pisteur", 1), rations(1))
  ],
  text: "Vous allumez un feu sous les sapins. Votre nuit vous fait gagner de l'Endurance.",
  texts: [
    extra(eq("apt_pisteur", 1), "Vos collets attrapent un lièvre : une ration de plus dans votre sac."),
    extra(eq("apt_batisseur", 1), "Votre abri de branches vous protège du vent : la nuit est meilleure."),
    extra(gte("comp_isolde", 1), "Isolde s'endort la première, sa sacoche serrée contre elle."),
    extra(gte("comp_nyra", 1), "Nyra prend le premier tour de garde, les yeux tournés vers le nord."),
    extra(gte("comp_kesk", 1), "Kesk dort roulé en boule, loin du feu.")
  ],
  choices: [go("Dormir", "a2_63")]
});

page("a2_63", {
  title: "Le rêve",
  category: "exploration",
  text: "Au cœur de la nuit, vous rêvez.\n\nUne palissade de bois brûle. Des silhouettes noires grimpent par-dessus, des torches à la main. Sur le chemin de ronde, une femme en armure se bat seule. Elle se retourne et crie quelque chose vers vous. Votre nom. Vous voulez courir vers elle, mais vos jambes ne bougent pas.\n\nVous vous réveillez en sursaut. L'urgence demeure.",
  choices: [go("Acte 3 : le matin", "a3_01")]
});

// ---------- Acte 3 : La rencontre ----------
page("a3_01", {
  title: "Acte 3 · Un bruit au loin",
  category: "exploration",
  text: "Un son vous tire du sommeil à l'aube : un cor, des roues, des sabots, le cliquetis régulier d'armures en marche. Il vient de la route. Où que vous ayez dormi, vous rassemblez vos affaires et vous marchez vers ce bruit.",
  choices: [go("Rejoindre la route", "a3_02")]
});

page("a3_02", {
  title: "La Pierre-Levée",
  category: "rencontre",
  text: "La route débouche sur un carrefour marqué d'une pierre dressée, gravée de deux cercles entrelacés. Un convoi y fait halte : des lanciers, quelques cavaliers, des archers, un nain bardé de fer, un demi-orque sous une armure complète, une prêtresse elfe, un gnome couvert de suie. Au-dessus d'eux flotte une même bannière.\n\nUne femme en armure s'avance vers vous, la main sur son épée. Son regard vous jauge, froid.\n\n« Qui êtes-vous, et que faites-vous sur la Route des Anneaux ? »",
  texts: [extra(REPLAY, "Ce visage. C'est la femme de votre rêve, celle du chemin de ronde. Votre cœur cogne.")],
  choices: [
    go("Montrer votre sceau de messager et parler", "a3_03", { requires: eq("apt_emissaire", 1), effects: [set("arg", 1), add("confiance", 2)] }),
    go("Proposer de les guider par un meilleur chemin", "a3_03", { requires: eq("apt_cartographe", 1), effects: [set("arg", 2), add("confiance", 1)] }),
    go("Proposer de chasser pour le convoi", "a3_03", { requires: eq("apt_pisteur", 1), effects: [set("arg", 3), add("confiance", 1)] }),
    go("Soigner le cheval qui boite", "a3_03", { requires: eq("apt_guerisseur", 1), effects: [set("arg", 4), add("confiance", 1)] }),
    go("Réparer la roue du chariot de tête", "a3_03", { requires: eq("apt_batisseur", 1), effects: [set("arg", 5), add("confiance", 1)] }),
    go("Montrer la griffe noire et l'avis de prime", "a3_03", { effects: [set("arg", 6), add("confiance", 1)] }),
    influenceTest("La convaincre par la parole", "a3_03", "a3_04", { effects: [set("arg", 7)] })
  ]
});

const kesk_or_on = [
  go("Continuer", "a3_05", { requires: eq("comp_kesk", 1) }),
  go("Continuer", "a3_06", { requires: eq("comp_kesk", 0) })
];

page("a3_03", {
  title: "La commandante",
  category: "rencontre",
  text: "Elle vous écoute sans vous interrompre.",
  texts: [
    extra(eq("arg", 1), "Le sceau des messagers la fait hausser un sourcil. « Un messager des Marches qui chasse les monstres. Voilà qui est rare. »"),
    extra(eq("arg", 2), "Vous tracez dans la poussière le chemin qui évite les marais. Elle le regarde longtemps, puis hoche la tête."),
    extra(eq("arg", 3), "« De la viande fraîche ? Tobbin va vous embrasser. »"),
    extra(eq("arg", 4), "Le cheval se remet à poser le sabot. La prêtresse elfe vous observe avec attention."),
    extra(eq("arg", 5), "La roue tient. Le nain grogne quelque chose qui ressemble à un compliment."),
    extra(eq("arg", 6), "Elle examine la griffe. « Un loup-ombre. Ce n'est pas le travail d'un amateur. »"),
    extra(eq("arg", 7), "Vos mots portent. Elle baisse la main de la garde de son épée.")
  ],
  choices: kesk_or_on
});

page("a3_04", {
  title: "L'hésitation",
  category: "rencontre",
  text: "Elle ne semble pas convaincue. C'est un halfelin rondouillard qui tranche : « Commandante, on manque de bras. S'il porte sa part, il mange sa part. » Elle soupire et vous fait signe d'approcher.",
  choices: kesk_or_on
});

page("a3_05", {
  title: "Le gobelin",
  category: "decision",
  text: "Les lanciers ont vu Kesk. Les pointes se baissent vers lui. « Un gobelin ! Un éclaireur de la horde ! » Kesk se cache derrière vous en couinant.",
  choices: [
    go("Le défendre, quoi qu'il en coûte", "a3_06", { effects: [add("confiance", -1)] }),
    influenceTest("Expliquer qu'il a déserté et qu'il sait des choses", "a3_06", "a3_05b"),
    go("Le laisser fuir", "a3_06", { effects: [set("comp_kesk", 0)] })
  ]
});

page("a3_05b", {
  title: "Kesk s'enfuit",
  category: "rencontre",
  onEnter: [always(set("comp_kesk", 0))],
  text: "Personne ne vous écoute. Kesk détale vers les bois sous les huées.",
  choices: [go("Continuer", "a3_06")]
});

page("a3_06", {
  title: "La Bannière d'Ondaran",
  category: "rencontre",
  text: "« Aelith Varandis, commandante de la Bannière d'Ondaran. Nous allons à Brennefort, puis plus loin, chercher les deux anneaux. La princesse les attend à Valcendre pour son intronisation. »\n\nElle vous tend la main. « Vous pouvez marcher avec nous jusqu'à Brennefort, chasseur. Après, on verra. »\n\nVous ne savez pas pourquoi, mais vous savez que vous la suivrez bien plus loin que Brennefort.",
  texts: [
    extra(gte("comp_isolde", 1), "Isolde rejoint la prêtresse elfe, et les deux femmes parlent aussitôt de fièvres."),
    extra(gte("comp_nyra", 1), "Nyra salue l'archer elfe d'un signe de tête. Ils se connaissent, semble-t-il."),
    extra(gte("comp_kesk", 1), "Kesk marche derrière vous, en évitant les regards.")
  ],
  choices: [go("Acte 4 : la route avec le convoi", "a4_01")]
});

// ---------- Acte 4 : La route avec le convoi ----------
const conversations = {
  aelith: ["La commandante", "Aelith marche en tête, seule. Elle vous parle des peuples des Marches, longtemps divisés, et de cette bannière qui les réunit. « Quand je serai… » Elle s'interrompt. « Quand la princesse sera couronnée, tout cela comptera. » Elle change de sujet un peu trop vite.", [add("confiance"), set("kw_secret_indice", 1)]],
  brannoc: ["Le caporal Brannoc", "Le nain vous apprend à poser un piège à fosse comme on le fait dans le génie : profond, couvert, avec des pieux. « Un bon piège, ça vaut dix lances. »", [set("lecon_pieges", 1)]],
  orsk: ["Orsk Gravepierre", "Le demi-orque parle peu. « La horde frappe toujours le côté le plus faible. Dans un village, c'est la vieille palissade. Souvent à l'ouest, côté soleil couchant, pour avoir la lumière dans le dos. »", [set("kw_ouest", 1), set("mem_ouest", 1)]],
  kaira: ["Kaïra Lancefeu", "La lancière parle fort et rit fort. « Donnez-moi dix paysans et une journée, et je vous rends dix piquiers. » Elle le pense vraiment.", []],
  dorian: ["Dorian Valcourt", "Le cavalier vous raconte trois histoires dont deux sont fausses. Puis il propose de galoper en avant prévenir Brennefort. « Ils auront un jour de plus pour réparer leur palissade. »", []],
  thalen: ["Thalen Ombreverte", "L'archer elfe vous montre les traces de la horde sur la route : des empreintes lourdes, des ornières de chariots. « Ils sont nombreux, et pas pressés. Ça veut dire qu'ils sont sûrs d'eux. » Il vous apprend à lire la distance dans les fumées.", []],
  maelwen: ["Sœur Maëlwen", "La prêtresse elfe vous parle des fièvres de rats, de la façon de les isoler et de les traiter. Elle vous observe longuement, comme si elle cherchait quelque chose dans votre visage.", []],
  fennick: ["Fennick Brasillon", "Le gnome couvert de suie vous montre ses cartes anciennes, couvertes de cercles et de flèches.", []],
  tobbin: ["Tobbin Pommerelle", "L'intendant halfelin compte ses sacs à voix haute. « Si Brennefort manque de vivres, je sais rationner sans que personne ne se révolte. C'est un art. » Il vous glisse une galette.", [rations(1)]]
};

page("a4_01", {
  title: "Acte 4 · En marche",
  category: "exploration",
  onEnter: [
    always(set("phase", 4)),
    ...people.map(person => when(gte(`mem_lien_${person}`, 1), set(`lien_${person}`, 1)))
  ],
  text: "Le convoi reprend la route vers Brennefort : un jour et demi de marche. Il y aura trois haltes, et à chacune, le temps de parler vraiment à une seule personne.",
  texts: [extra(REPLAY, "Certains visages, vous les connaissez déjà par cœur : leurs manies, leurs peurs, ce qu'ils vous ont appris. Cette fois, vous pouvez parler aux autres.")],
  choices: [go("Marcher jusqu'à la première halte", "a4_h1")]
});

const halt = (id, title, text) => page(id, {
  title,
  category: "decision",
  text,
  choices: [
    ...people.map(person => go(`Parler avec ${conversations[person][0]}`, `a4_c_${person}`, {
      requires: eq(`lien_${person}`, 0),
      effects: [add("nb_haltes")]
    })),
    go("Marcher en silence", "a4_silence", { effects: [add("nb_haltes")] })
  ]
});

halt("a4_h1", "Première halte", "Midi, au bord d'un ruisseau. Le convoi mange en silence. Avec qui passez-vous ce moment ?");
halt("a4_h2", "Le feu du soir", "Le soir, autour des feux. Les voix baissent. Avec qui veillez-vous ?");
halt("a4_h3", "Dernière halte", "Le lendemain midi, la dernière halte avant Brennefort. Avec qui parlez-vous ?");

const afterConversation = [
  go("Reprendre la route", "a4_h2", { requires: [eq("phase", 4), eq("nb_haltes", 1)] }),
  go("Prendre la garde de nuit", "a4_inc", { requires: [eq("phase", 4), eq("nb_haltes", 2)] }),
  go("Reprendre la route", "a4_fin", { requires: [eq("phase", 4), gte("nb_haltes", 3)] }),
  go("Retourner sur la place", "a6_place", { requires: eq("phase", 6) })
];

for (const [person, [name, text, effects]] of Object.entries(conversations)) {
  const texts = [];
  if (person === "fennick") {
    texts.push(extra(eq("kw_anneaux", 1), "Vous lui parlez de l'inscription du donjon. Il blêmit. « L'un lie, l'autre délie… Un anneau qui scelle un serment, un autre qui le rompt. Si c'est vrai, il ne faut jamais les porter ensemble. »"));
  }
  if (person === "maelwen") {
    texts.push(extra([gte("lien_brannoc", 1), gte("confiance", 2)], "Elle finit par parler à voix basse. « Brannoc dit qu'on peut vous faire confiance. Alors veillez sur la commandante. Plus que sur n'importe qui d'autre. Vous comprendrez un jour pourquoi. »"));
  }
  page(`a4_c_${person}`, {
    title: name,
    category: "rencontre",
    onEnter: [always(set(`lien_${person}`, 1), set(`mem_lien_${person}`, 1), ...effects),
      ...(person === "fennick" ? [when(eq("kw_anneaux", 1), set("kw_anneaux_sens", 1))] : [])],
    text,
    texts,
    choices: afterConversation
  });
}

page("a4_silence", {
  title: "En silence",
  category: "exploration",
  text: "Vous marchez seul, en écoutant les conversations des autres.",
  choices: afterConversation
});

page("a4_inc", {
  title: "La garde de nuit",
  category: "exploration",
  text: "Au milieu de la nuit, une branche craque hors du cercle des feux. Des silhouettes basses rampent vers les chevaux : des éclaireurs gobelins. Vous donnez l'alerte et vous dégainez.",
  choices: [go("Combattre", "a4_combat")]
});

page("a4_combat", {
  title: "Les éclaireurs",
  type: "combat",
  category: "combat",
  text: "Ils sont rapides, mais ils ne s'attendaient pas à trouver quelqu'un d'éveillé.",
  encounter: { name: "Éclaireurs gobelins", habilete: 7, endurance: 6, win: "a4_inc_fin", lose: "mort" }
});

page("a4_inc_fin", {
  title: "Au matin",
  category: "exploration",
  onEnter: [always(add("confiance"))],
  text: "Les éclaireurs s'enfuient en laissant deux morts. Au matin, la commandante vous adresse un signe de tête. C'est peu, mais c'est beaucoup venant d'elle.",
  choices: [go("Reprendre la route", "a4_h3")]
});

page("a4_fin", {
  title: "Brennefort en vue",
  category: "exploration",
  text: "En fin d'après-midi, un village apparaît au creux d'une vallée : une palissade de rondins, une porte flanquée de deux tours, des toits de chaume, un temple. Brennefort.",
  choices: [go("Acte 5 : entrer dans Brennefort", "a5_01")]
});

// ---------- Acte 5 : Brennefort ----------
page("a5_01", {
  title: "Acte 5 · Brennefort",
  category: "exploration",
  onEnter: [always(set("phase", 5)), when(eq("isolde_village", 1), set("comp_isolde", 1))],
  text: "Le convoi franchit la porte sous les regards méfiants des habitants. La palissade est vieille, rapiécée par endroits, surtout côté ouest. Au centre, une place, un puits, un temple, une halle aux grains.\n\nLa bourgmestre, Hesta Morvan, une femme sèche aux mains de paysanne, accueille la commandante.",
  texts: [
    extra(eq("kw_puits_brule", 0), "Une odeur de malade flotte près de la halle. On a installé des paillasses dans le temple : des enfants, des vieillards, brûlants de fièvre. Des rats filent le long des murs."),
    extra(eq("kw_puits_brule", 1), "Quelques villageois toussent, mais rien de grave. On dit que les rats ont disparu des greniers depuis peu."),
    extra(eq("kw_garrow", 1), "Le sergent Garrow et ses six gardes sont arrivés à midi. Il vous salue d'un signe de tête."),
    extra(eq("isolde_village", 1), "Isolde Merrin est là, ramenée par les gardes du sergent. Elle vous regarde sans comprendre pourquoi un inconnu a envoyé des hommes la sauver."),
    extra(eq("kw_nyra_mission", 1), "À la nuit tombante, Nyra franchit la porte, couverte de poussière. « Je les ai suivis. Ils arrivent. »"),
    extra(gte("lien_dorian", 1), "Dorian est déjà là depuis la veille : les villageois ont commencé à réparer la palissade.")
  ],
  choices: [go("Aller réclamer votre prime", "a5_02")]
});

page("a5_02", {
  title: "La prime",
  category: "rencontre",
  onEnter: [always(add("or", 10))],
  text: "Au comptoir de la halle, le greffier examine la griffe noire, compare avec son registre, et compte dix pièces d'or sans discuter. « Le loup-ombre de la combe. Bon travail. »\n\nVotre contrat est rempli. Votre mission est accomplie. Vous pourriez repartir demain.",
  choices: [go("Rejoindre le conseil sur la place", "a5_03")]
});

page("a5_03", {
  title: "Le conseil",
  category: "decision",
  text: "Un cavalier arrive au galop, le cheval écumant : la horde descend du nord. Des centaines. Ils seront là dans quelques jours, peut-être moins.\n\nLa bourgmestre blêmit. Le convoi pourrait repartir à l'aube et laisser Brennefort à son sort : sa mission est ailleurs. Aelith regarde la palissade, les enfants malades, les paysans aux mains vides.\n\n« Nous restons. Brennefort fait partie des Marches. Si la Bannière abandonne un village, elle ne vaut rien. »\n\nTous les regards se tournent vers vous. Vous avez votre or.",
  choices: [go("Rester et aider à défendre le village", "a6_intro"), go("Partir avec votre prime", "a5_fuite")]
});

page("a5_fuite", {
  title: "La fumée",
  category: "fin",
  onEnter: [always(set("mem_siege", 1))],
  text: "Vous quittez Brennefort à l'aube. Trois nuits plus tard, depuis une colline, vous voyez une lueur rouge au sud. Une fumée énorme monte au-dessus de la vallée.\n\nCette nuit-là, vous rêvez de la femme sur le chemin de ronde. Elle ne crie plus votre nom. Vous vous réveillez avec la certitude d'avoir manqué la seule chose qui comptait.\n\nVous marchez des jours sans but. Un soir, la fièvre vous prend, puis le froid.",
  choices: [go("Fermer les yeux", "mort")]
});

// ---------- Acte 6 : Les chantiers ----------
const village = [
  always(set("phase", 6), set("creneau", 0), set("jour2", 0), set("jour3", 0)),
  always(set("reste", 6)), when(gte("kw_defile", 1), add("reste")), when(gte("kw_defile", 2), add("reste")),
  always(set("maladie", 3)), when(eq("kw_puits_brule", 1), set("maladie", 1)),
  always(set("reserves", 1)), when(gte("lien_tobbin", 1), add("reserves")),
  always(set("palissade", 0)), when(gte("lien_dorian", 1), add("palissade")),
  always(set("reperage", 0)), when(gte("lien_thalen", 1), add("reperage")), when(eq("kw_nyra_mission", 1), add("reperage")),
  always(set("pieges", 0)),
  when(eq("apt_guerisseur", 1), set("b_soin", 1)), when(eq("comp_isolde", 1), set("b_soin", 1)), when(gte("lien_maelwen", 1), set("b_soin", 1)),
  when(eq("apt_pisteur", 1), set("b_chasse", 1)), when(eq("comp_nyra", 1), set("b_chasse", 1)),
  when(eq("apt_batisseur", 1), set("b_constr", 1)), when(gte("lien_kaira", 1), set("b_constr", 1)),
  when(eq("apt_batisseur", 1), set("b_pieges", 1)), when(gte("lecon_pieges", 1), set("b_pieges", 1)),
  when(eq("apt_cartographe", 1), set("b_reperage", 1)), when(eq("comp_nyra", 1), set("b_reperage", 1)), when(gte("lien_thalen", 1), set("b_reperage", 1))
];

page("a6_intro", {
  title: "Acte 6 · Préparer Brennefort",
  category: "decision",
  onEnter: village,
  text: "Vous restez. Personne ne sait quand la horde arrivera. Quelques jours, peut-être moins.\n\nIl y a tout à faire : soigner les malades, remplir les réserves, renforcer la palissade, repérer la horde, piéger les abords. Chaque tâche vous prendra une demi-journée ou une nuit. Vous ne pourrez pas tout faire, et ce que vous laisserez de côté ne s'arrangera pas tout seul.\n\nCertaines tâches avancent deux fois plus vite si vous avez l'aptitude ou l'allié qu'il faut.",
  choices: [go("Aller sur la place", "a6_place")]
});

const moments = ["Jour 4, le matin", "Jour 4, l'après-midi", "Jour 4, la nuit", "Jour 5, le matin", "Jour 5, l'après-midi", "Jour 5, la nuit", "Jour 6, le matin", "Jour 6, l'après-midi", "Jour 6, la nuit", "Jour 7, le matin"];
const ACT = reste => [gt("reste", 0), ...reste];
const tick = [add("creneau"), add("reste", -1)];

page("a6_place", {
  title: "La place de Brennefort",
  category: "decision",
  onEnter: [
    when([gte("creneau", 3), eq("jour2", 0), gte("maladie", 1)], add("maladie")),
    when([gte("creneau", 3), eq("jour2", 0)], add("reserves", -1), set("jour2", 1)),
    when([gte("creneau", 6), eq("jour3", 0), gte("maladie", 1)], add("maladie")),
    when([gte("creneau", 6), eq("jour3", 0)], add("reserves", -1), set("jour3", 1))
  ],
  text: "Le village s'agite autour de vous.",
  texts: [
    ...moments.map((moment, index) => extra(eq("creneau", index), moment + ".")),
    extra(gte("maladie", 3), "Le temple est plein de malades. On entend tousser jusque sur la place."),
    extra([gte("maladie", 1), lte("maladie", 2)], "Quelques malades restent alités au temple."),
    extra(lte("maladie", 0), "La fièvre a reculé. Le temple s'est vidé."),
    extra(lte("reserves", 0), "La halle aux grains est presque vide. Les rations ont été réduites."),
    extra(gte("palissade", 2), "La palissade a été renforcée sur presque tout son tour."),
    extra(lte("palissade", 0), "La vieille palissade ouest penche toujours dangereusement."),
    extra(lte("reste", 0), "Cette nuit, les chiens se taisent tous en même temps.")
  ],
  choices: [
    go("Soigner les malades au temple", "a6_soin", { requires: ACT([gte("maladie", 1), eq("b_soin", 0)]), effects: [...tick, add("maladie", -1)] }),
    go("Soigner les malades au temple", "a6_soin", { requires: ACT([gte("maladie", 1), eq("b_soin", 1)]), effects: [...tick, add("maladie", -2)] }),
    go("Chasser et ramener des vivres", "a6_vivres", { requires: ACT([eq("b_chasse", 0)]), effects: [...tick, add("reserves", 1)] }),
    go("Chasser et ramener des vivres", "a6_vivres", { requires: ACT([eq("b_chasse", 1)]), effects: [...tick, add("reserves", 2)] }),
    go("Renforcer la palissade", "a6_palissade", { requires: ACT([lte("palissade", 2), eq("b_constr", 0)]), effects: [...tick, add("palissade", 1)] }),
    go("Renforcer la palissade", "a6_palissade", { requires: ACT([lte("palissade", 2), eq("b_constr", 1)]), effects: [...tick, add("palissade", 2)] }),
    go("Partir en repérage", "a6_reperage", { requires: ACT([eq("b_reperage", 0)]), effects: [...tick, add("reperage", 1)] }),
    go("Partir en repérage", "a6_reperage", { requires: ACT([eq("b_reperage", 1)]), effects: [...tick, add("reperage", 2)] }),
    go("Piéger les abords", "a6_pieges", { requires: ACT([lte("pieges", 2), eq("b_pieges", 0)]), effects: [...tick, add("pieges", 1)] }),
    go("Piéger les abords", "a6_pieges", { requires: ACT([lte("pieges", 2), eq("b_pieges", 1)]), effects: [...tick, add("pieges", 2)] }),
    go("Passer du temps avec un membre du convoi", "a6_lien", { requires: ACT([]) }),
    go("Les cors sonnent dans la nuit", "a7_01", { requires: lte("reste", 0) })
  ]
});

const back = [go("Retourner sur la place", "a6_place")];
page("a6_soin", {
  title: "Le temple",
  category: "exploration",
  text: "Vous passez des heures entre les paillasses : faire boire, rafraîchir, isoler les plus atteints, brûler la paille souillée.",
  texts: [extra(eq("b_soin", 1), "Avec le savoir qu'il faut, le travail avance deux fois plus vite.")],
  choices: back
});
page("a6_vivres", {
  title: "La chasse",
  category: "exploration",
  text: "Vous battez les bois autour du village et vous revenez chargé.",
  texts: [extra(eq("b_chasse", 1), "Vous savez où passe le gibier : le butin est double.")],
  choices: back
});
page("a6_palissade", {
  title: "La palissade",
  category: "exploration",
  text: "Des troncs à tailler, des pieux à planter, des cordes à tendre. Les villageois travaillent à vos côtés.",
  texts: [extra(eq("b_constr", 1), "Vous savez organiser le chantier : un pan entier est refait avant la fin du créneau.")],
  choices: back
});
page("a6_reperage", {
  title: "Le repérage",
  category: "exploration",
  text: "Vous partez vers le nord, à couvert, jusqu'à apercevoir les fumées de la horde.",
  texts: [
    extra(lte("reste", 1), "Ils sont tout près. Ils attaqueront cette nuit, ou la suivante au plus tard."),
    extra([gte("reste", 2), lte("reste", 3)], "À leur allure, ils seront là demain soir."),
    extra(gte("reste", 4), "Ils avancent lentement. Deux jours, peut-être plus."),
    extra(gte("reperage", 2), "Vous avez repéré leurs sentiers d'approche : les pièges seront bien placés.")
  ],
  choices: back
});
page("a6_pieges", {
  title: "Les pièges",
  category: "exploration",
  text: "Fosses, pieux, cordes tendues au ras du sol : vous piégez les abords du village.",
  texts: [
    extra(eq("reperage", 0), "Sans savoir par où ils viendront, vous placez les pièges un peu au hasard."),
    extra(eq("b_pieges", 1), "Vous savez faire un bon piège : deux fois plus d'ouvrage en un créneau.")
  ],
  choices: back
});
page("a6_lien", {
  title: "Avec qui ?",
  category: "decision",
  text: "Une demi-journée passée avec quelqu'un, c'est une demi-journée de moins pour le reste.",
  choices: [
    ...people.map(person => go(`Passer du temps avec ${conversations[person][0]}`, `a4_c_${person}`, {
      requires: eq(`lien_${person}`, 0),
      effects: tick
    })),
    go("Finalement, retourner sur la place", "a6_place")
  ]
});

// ---------- Acte 7 : Le siège ----------
const siegeForces = [
  always(set("phase", 7), set("mem_siege", 1), set("tenue", 0), set("breche", 0)),
  always(set("force_porte", 0)),
  when(gte("palissade", 1), add("force_porte")), when(gte("palissade", 2), add("force_porte")), when(gte("palissade", 3), add("force_porte")),
  when([gte("pieges", 1), gte("reperage", 1)], add("force_porte")), when(gte("pieges", 2), add("force_porte")),
  when(eq("kw_garrow", 1), add("force_porte")), when(gte("lien_kaira", 1), add("force_porte")),
  when(lte("reserves", 0), add("force_porte", -1)),
  always(set("force_rempart", 0)),
  when(gte("palissade", 2), add("force_rempart")), when(gte("lien_orsk", 1), add("force_rempart")), when(gte("confiance", 3), add("force_rempart")),
  always(set("force_ouest", 0)),
  when(eq("kw_ouest", 1), add("force_ouest")), when(gte("pieges", 1), add("force_ouest")), when(gte("reperage", 2), add("force_ouest")),
  when(eq("comp_kesk", 1), add("force_ouest")), when(gte("palissade", 3), add("force_ouest")), when(lte("reserves", 0), add("force_ouest", -1))
];

page("a7_01", {
  title: "Acte 7 · La nuit des torches",
  category: "decision",
  onEnter: siegeForces,
  text: "Les cors sonnent. Au nord, une marée de torches descend la pente. Des cris, des tambours, l'odeur de la poix. La horde est là.\n\nTrois appels montent en même temps : la porte principale tremble sous les coups, la commandante tient seule le rempart nord, et des flammes jaillissent près du temple où sont couchés les malades.\n\nVous ne pouvez être qu'à un seul endroit.",
  texts: [extra(REPLAY, "Vous avez déjà vécu cette nuit. Vous savez que chaque seconde passée à hésiter coûte une vie.")],
  choices: [
    go("Courir à la porte principale", "a7_t1_porte", { effects: [add("tenue")] }),
    go("Rejoindre la commandante sur le rempart", "a7_t1_rempart", { effects: [add("tenue")] }),
    go("Protéger le temple et les malades", "a7_t1_temple", { effects: [add("tenue")] })
  ]
});

const resolvePorte = [when(gte("force_porte", 3), add("tenue")), when(lte("force_porte", 2), add("breche"))];
const resolveRempart = [when(gte("force_rempart", 2), add("tenue")), when(lte("force_rempart", 1), set("aelith_blessee", 1))];
const resolveTemple = [when(lte("maladie", 1), add("tenue")), when(gte("maladie", 2), set("vivant_maelwen", 0))];
const textPorte = [
  extra(gte("force_porte", 3), "À la porte, les défenses tiennent sans vous : la palissade, les pièges et les hommes font leur œuvre."),
  extra(lte("force_porte", 2), "À la porte, un vacarme : les battants cèdent. Des gobelins se répandent dans la rue principale avant d'être repoussés. La brèche reste ouverte.")
];
const textRempart = [
  extra(gte("force_rempart", 2), "Sur le rempart nord, la commandante tient bon."),
  extra(lte("force_rempart", 1), "Sur le rempart nord, la commandante est blessée. On la redescend, livide, le bras en sang.")
];
const textTemple = [
  extra(lte("maladie", 1), "Au temple, les rares malades ont pu être évacués à temps."),
  extra(gte("maladie", 2), "Au temple, les malades sont trop nombreux pour être déplacés. Sœur Maëlwen refuse de les abandonner. Quand le toit s'effondre, elle est encore à l'intérieur.")
];
const toTour2 = [go("Le deuxième assaut", "a7_t2")];

page("a7_t1_porte", { title: "La porte", category: "combat", onEnter: [...resolveRempart, ...resolveTemple], text: "Vous arrivez au moment où les battants commencent à céder. Vous calez une poutre, vous repoussez les premiers assaillants, et la porte tient.", texts: [...textRempart, ...textTemple], choices: toTour2 });
page("a7_t1_rempart", { title: "Le rempart", category: "combat", onEnter: [...resolvePorte, ...resolveTemple], text: "Vous grimpez sur le chemin de ronde. Aelith se bat seule, exactement comme dans votre rêve. Ensemble, vous rejetez les échelles.", texts: [...textPorte, ...textTemple], choices: toTour2 });
page("a7_t1_temple", { title: "Le temple", category: "combat", onEnter: [...resolvePorte, ...resolveRempart], text: "Vous enfoncez la porte du temple en flammes et vous sortez les malades un à un, avec Maëlwen. Personne ne reste à l'intérieur.", texts: [...textPorte, ...textRempart], choices: toTour2 });

page("a7_t2", {
  title: "Le deuxième assaut",
  category: "decision",
  text: "Un deuxième assaut, plus violent. Trois nouvelles arrivent en même temps : la vieille palissade ouest se fend sous les coups, le caporal Brannoc est isolé dans la tour sud avec deux hommes, et la halle aux grains a pris feu.",
  choices: [
    go("Tenir la palissade ouest", "a7_t2_ouest", { effects: [add("tenue")] }),
    go("Dégager Brannoc", "a7_t2_brannoc"),
    go("Éteindre l'incendie de la halle", "a7_t2_halle")
  ]
});

const resolveOuest = [when(gte("force_ouest", 2), add("tenue")), when(lte("force_ouest", 1), add("breche"))];
const resolveBrannoc = [when(eq("lien_brannoc", 0), set("vivant_brannoc", 0))];
const resolveHalle = [always(set("reserves_brulees", 1))];
const textOuest = [
  extra(gte("force_ouest", 2), "À l'ouest, la palissade tient : on avait prévu le coup."),
  extra(lte("force_ouest", 1), "À l'ouest, la vieille palissade s'effondre sur dix pas. Il faut la moitié de la garnison pour colmater la brèche.")
];
const textBrannoc = [
  extra(gte("lien_brannoc", 1), "Brannoc, lui, s'est replié à temps, comme vous le lui aviez conseillé à la halte. Il ressort de la tour en jurant, couvert de suie."),
  extra(eq("lien_brannoc", 0), "La tour sud tombe. On ne retrouvera Brannoc qu'au matin.")
];
const textHalle = [extra({ stat: "reserves_brulees", operator: "eq", value: 1 }, "La halle aux grains brûle jusqu'aux fondations. Brennefort passera l'hiver le ventre creux.")];
const toBilan = [go("Continuer", "a7_bilan")];

page("a7_t2_ouest", { title: "La palissade ouest", category: "combat", onEnter: [...resolveBrannoc, ...resolveHalle], text: "Vous arrivez à l'ouest au moment où les premiers rondins cèdent. Vous tenez la brèche jusqu'à ce que les lanciers de Kaïra vous rejoignent.", texts: [...textBrannoc, ...textHalle], choices: toBilan });
page("a7_t2_brannoc", { title: "La tour sud", category: "combat", onEnter: [...resolveOuest, ...resolveHalle], text: "Vous vous frayez un chemin jusqu'à la tour sud et vous en sortez Brannoc et ses deux hommes juste avant qu'elle ne s'effondre.", texts: [...textOuest, ...textHalle], choices: toBilan });
page("a7_t2_halle", { title: "La halle", category: "combat", onEnter: [...resolveOuest, ...resolveBrannoc], text: "Vous organisez une chaîne de seaux depuis le puits. La halle est sauvée, et avec elle les vivres de l'hiver.", texts: [...textOuest, ...textBrannoc], choices: toBilan });

page("a7_bilan", {
  title: "Avant l'aube",
  category: "decision",
  text: "Le jour n'est pas encore levé. La horde se regroupe pour un dernier assaut.",
  choices: [
    go("Tenir jusqu'au bout", "a7_chute", { requires: lte("tenue", 2) }),
    go("Tenir jusqu'au bout", "a7_t3", { requires: gte("tenue", 3) })
  ]
});

page("a7_chute", {
  title: "La chute de Brennefort",
  category: "fin",
  text: "Il y a trop de brèches, trop de feux, trop peu de bras. La horde déferle dans les rues. Vous vous battez dos à dos avec la commandante sur la place, jusqu'à ce que tout se mélange : les cris, les flammes, la nuit.",
  choices: [go("Continuer", "mort")]
});

page("a7_t3", {
  title: "Le Chef au Masque de Fer",
  category: "decision",
  onEnter: [always(set("mem_chef", 1))],
  text: "Le dernier assaut vient droit sur la porte. À sa tête marche une silhouette immense, coiffée d'un masque de fer, une hache dans chaque main. Le chef de la horde vient lui-même.",
  texts: [extra(eq("kw_plans_horde", 1), "Kesk l'avait dit : le chef vient toujours lui-même à la porte, à la fin. Vous l'attendiez.")],
  choices: [
    go("L'attendre en embuscade derrière la porte", "a7_chef_faible", { requires: eq("kw_plans_horde", 1) }),
    go("Sonner le cor de guet pour rallier les défenseurs", "a7_chef_faible", { requires: [eq("kw_plans_horde", 0), hasItem("Cor de Guet")] }),
    go("Lui barrer la route", "a7_chef", { requires: [eq("kw_plans_horde", 0), eq("breche", 0)] }),
    go("Lui barrer la route", "a7_chef_fort", { requires: [eq("kw_plans_horde", 0), gte("breche", 1)] })
  ]
});

page("a7_chef_faible", { title: "Le duel", type: "combat", category: "combat", text: "Vous frappez le premier, et les défenseurs se jettent sur lui de tous côtés.", encounter: { name: "Chef au Masque de Fer", habilete: 8, endurance: 8, win: "a8_01", lose: "mort" } });
page("a7_chef", { title: "Le duel", type: "combat", category: "combat", text: "Il vous voit, rugit, et charge.", encounter: { name: "Chef au Masque de Fer", habilete: 9, endurance: 10, win: "a8_01", lose: "mort" } });
page("a7_chef_fort", { title: "Le duel", type: "combat", category: "combat", text: "Il entre par la brèche, entouré de ses gardes. Vous êtes seul face à lui.", encounter: { name: "Chef au Masque de Fer", habilete: 10, endurance: 12, win: "a8_01", lose: "mort" } });

// ---------- Acte 8 : Le dénouement ----------
page("a8_01", {
  title: "Acte 8 · L'aube",
  category: "exploration",
  onEnter: [when([gte("lien_brannoc", 1), gte("lien_maelwen", 1), eq("vivant_maelwen", 1)], set("kw_secret", 1))],
  text: "Le Chef au Masque de Fer tombe. Un cri parcourt la horde, puis la débandade commence. Quand le soleil se lève, il n'y a plus que de la fumée, des corps et des survivants hébétés.",
  texts: [
    extra(eq("aelith_blessee", 0), "Aelith passe parmi les blessés, une main sur chaque épaule."),
    extra(eq("aelith_blessee", 1), "Aelith, le bras en écharpe, refuse qu'on la soigne avant les autres."),
    extra(eq("vivant_maelwen", 0), "On enterre Sœur Maëlwen au pied du temple effondré. Aelith reste longtemps devant la tombe."),
    extra(eq("vivant_brannoc", 0), "Le corps de Brannoc est retrouvé dans les décombres de la tour sud. Aelith pleure pour la première fois."),
    extra(eq("reserves_brulees", 1), "La halle aux grains n'est plus qu'un tas de cendres. L'hiver sera dur."),
    extra(eq("kw_garrow", 1), "Le sergent Garrow compte ses hommes : tous sont vivants. Il vous serre la main sans un mot."),
    extra(gte("comp_kesk", 1), "Kesk a passé la nuit caché sous une charrette. Au matin, il aide à porter les blessés, et personne ne le chasse."),
    extra(eq("kw_secret", 1), "Dans la confusion, vous entendez Brannoc souffler à la commandante : « Altesse, vous devez vous reposer. » Maëlwen croise votre regard et pose un doigt sur ses lèvres.")
  ],
  choices: [go("Continuer", "a8_02")]
});

page("a8_02", {
  title: "La suite de la route",
  category: "fin",
  ending: true,
  text: "Trois jours plus tard, le convoi se prépare à repartir sur la Route des Anneaux. Aelith vient vous trouver.\n\n« Votre contrat est rempli, chasseur. Vous avez votre or. Mais la route est longue, et j'aurais besoin de quelqu'un comme vous. »\n\nVous ouvrez votre carnet pour y noter la date. Sur la dernière page, une ligne d'encre fraîche que vous ne vous souvenez pas d'avoir écrite, de votre propre main :\n\n« Ne les quitte pas. »\n\nFin du livre 1.",
  texts: [extra(eq("kw_anneaux_sens", 1), "Fennick vous rattrape au moment du départ. « L'un lie, l'autre délie. J'y ai repensé toute la nuit. Je crois que quelqu'un a déjà porté les deux. »")]
});

// ---------- Heure du jour ----------
// heure : 0 aube, 1 matin, 2 midi, 3 après-midi, 4 soir, 5 nuit.
initialStats.heure = 0;
initialStats.jour = 1;

const times = {
  a1_01: [1, 0], a1_10: [null, 1],
  a2_12: [null, 2], a2_20: [null, 2], a2_31: [null, 3], a2_33: [null, 3], a2_40: [null, 3],
  a2_51: [null, 4], a2_60: [null, 4], a2_63: [null, 5],
  a3_01: [2, 0], a3_02: [null, 1],
  a4_h1: [null, 2], a4_h2: [null, 4], a4_inc: [null, 5], a4_inc_fin: [3, 0], a4_h3: [3, 2], a4_fin: [null, 3],
  a5_01: [null, 4],
  a7_01: [null, 5], a8_01: ["+1", 0]
};
for (const [id, [day, hour]] of Object.entries(times)) {
  const effects = [set("heure", hour)];
  if (day === "+1") effects.push(add("jour"));
  else if (day !== null) effects.push(set("jour", day));
  pages[id].onEnter = [always(...effects), ...(pages[id].onEnter || [])];
}

// Au village, l'heure suit les créneaux : matin, après-midi, nuit, à partir du jour 4.
const villageClock = extraRequires => Array.from({ length: 12 }, (_, slot) => when(
  [...extraRequires, eq("creneau", slot)],
  set("jour", 4 + Math.floor(slot / 3)),
  set("heure", [1, 3, 5][slot % 3])
));
for (const id of ["a6_intro", "a6_place", "a6_soin", "a6_vivres", "a6_palissade", "a6_reperage", "a6_pieges"]) {
  pages[id].onEnter = [...(pages[id].onEnter || []), ...villageClock([])];
}
for (const person of people) {
  pages[`a4_c_${person}`].onEnter.push(...villageClock([eq("phase", 6)]));
}

// ---------- Carte de la région ----------
const places = {
  grotte: ["La grotte", 160, 70, "montagne"],
  sentier: ["Le sentier", 215, 118, "montagne"],
  tour: ["La tour en ruine", 440, 62, "montagne"],
  rocher: ["Le rocher fendu", 240, 165, "montagne"],
  crete: ["La source", 100, 172, "montagne"],
  ravin: ["Le ravin", 365, 150, "montagne"],
  gue: ["Le gué", 400, 198, "montagne"],
  borne: ["La route pavée", 300, 262, "plaine"],
  poste: ["Le poste de garde", 350, 320, "plaine"],
  marais: ["Les marais", 165, 300, "marais"],
  puits: ["Le vieux puits", 60, 292, "marais"],
  campement: ["Le campement", 110, 380, "marais"],
  oree: ["L'orée", 318, 440, "foret"],
  sentier_foret: ["Le sentier forestier", 300, 492, "foret"],
  chenes: ["Sous les chênes", 425, 470, "foret"],
  donjon: ["Le donjon", 515, 505, "foret"],
  relais: ["Le relais", 290, 565, "foret"],
  sapins: ["Le creux aux sapins", 165, 572, "foret"],
  pierre: ["La Pierre-Levée", 240, 650, "vallee"],
  halte1: ["Le ruisseau", 330, 668, "vallee"],
  halte2: ["Le feu du soir", 405, 694, "vallee"],
  halte3: ["La dernière halte", 455, 718, "vallee"],
  brennefort: ["Brennefort", 520, 738, "vallee"]
};

const pagePlaces = {
  grotte: ["a1_"], sentier: ["a2_01"], rocher: ["a2_02"], crete: ["a2_03"],
  ravin: ["a2_04", "a2_06", "a2_07", "a2_08", "a2_09", "a2_11"], gue: ["a2_05"], tour: ["a2_10", "a2_12"],
  borne: ["a2_20"], poste: ["a2_21", "a2_22", "a2_23", "a2_24", "a2_24d", "a2_25"], marais: ["a2_30"],
  puits: ["a2_31", "a2_32"], campement: ["a2_33", "a2_34", "a2_35", "a2_36"], oree: ["a2_40"],
  sentier_foret: ["a2_41", "a2_42", "a2_43"], chenes: ["a2_50"], donjon: ["a2_51", "a2_52", "a2_53", "a2_54", "a2_55", "a2_56"],
  relais: ["a2_60", "a2_61"], sapins: ["a2_62"], pierre: ["a3_02", "a3_03", "a3_04", "a3_05", "a3_06", "a4_01"],
  halte1: ["a4_h1"], halte2: ["a4_h2", "a4_inc", "a4_combat", "a4_inc_fin"], halte3: ["a4_h3", "a4_fin"],
  brennefort: ["a5_01", "a5_02", "a5_03", "a6_", "a7_", "a8_"]
};
for (const id of Object.keys(pages)) {
  const match = Object.entries(pagePlaces).find(([, prefixes]) => prefixes.some(prefix =>
    prefix.endsWith("_") ? id.startsWith(prefix) : id === prefix || id.startsWith(`${prefix}b`) || id.startsWith(`${prefix}c`)));
  if (match) pages[id].place = match[0];
}

const scatter = (type, points) => points.map(([x, y]) => [type, x, y]);
const map = {
  title: "Des montagnes à Brennefort",
  width: 600,
  height: 760,
  regions: [
    { id: "montagne", type: "montagne", name: "La montagne", label: [470, 140], points: "0,0 600,0 600,200 470,235 330,215 200,240 0,205",
      decor: scatter("peak", [[60, 40], [270, 40], [340, 90], [520, 100], [80, 110], [580, 40], [380, 30], [140, 140], [520, 175]]) },
    { id: "plaine", type: "plaine", name: "La plaine", label: [440, 380], points: "0,205 200,240 330,215 470,235 600,200 600,415 420,430 250,420 0,430",
      decor: scatter("grass", [[250, 300], [450, 280], [520, 340], [270, 380], [560, 250], [410, 360]]) },
    { id: "marais", type: "marais", name: "Les marais", label: [12, 402], points: "0,250 150,262 215,320 190,395 90,420 0,410",
      decor: scatter("reed", [[30, 340], [150, 340], [60, 395], [190, 360], [110, 285]]) },
    { id: "foret", type: "foret", name: "La forêt", label: [440, 590], points: "0,430 250,420 420,430 600,415 600,600 400,615 200,605 0,615",
      decor: scatter("tree", [[40, 460], [90, 500], [200, 470], [380, 520], [470, 440], [560, 460], [580, 550], [60, 560], [220, 520], [360, 580], [470, 560], [120, 600]]) },
    { id: "vallee", type: "vallee", name: "La vallée", label: [40, 720], points: "0,615 200,605 400,615 600,600 600,760 0,760",
      decor: scatter("grass", [[80, 660], [160, 700], [330, 730], [560, 650], [470, 640]]) }
  ],
  roads: [
    { region: "montagne", points: "160,70 215,118 240,165 300,215" },
    { region: "plaine", points: "300,215 300,262 350,320 325,420" },
    { region: "foret", points: "325,420 318,440 300,492 290,565 262,610" },
    { region: "vallee", points: "262,610 240,650 330,668 405,694 455,718 520,738" }
  ],
  places: Object.fromEntries(Object.entries(places).map(([id, [name, x, y, region]]) => [id, { name, x, y, region }]))
};

// ---------- Scénario ----------
const story = {
  id: "livre1-brennefort",
  title: "Les Anneaux de Brennefort · Livre 1",
  start: "a1_01",
  player: { name: "Aventurier", inventory: [], stats: initialStats },
  statLabels: { habilete: "Habileté", endurance: "Endurance", chance: "Chance", influence: "Influence", or: "Or" },
  clock: { stat: "heure", dayStat: "jour" },
  map,
  rules: {
    allowBack: false,
    character: {
      allowSorcerer: false,
      warriorSkill: { dice: 1, bonus: 6 },
      endurance: { dice: 2, bonus: 12 },
      luck: { dice: 1, bonus: 6 },
      startingProvisions: 2
    },
    combat: { attackDice: 2, damage: 2, luckCost: 1 }
  },
  spells: [],
  pages
};

const output = fileURLToPath(new URL("./story.json", import.meta.url));
writeFileSync(output, `${JSON.stringify(story, null, 2)}\n`);
console.log(`story.json : ${Object.keys(pages).length} pages`);
