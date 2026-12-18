# Carte des embranchements

Source : [brouillons.txt](brouillons.txt). Découpage : [actes.md](actes.md).

La carte ne montre que les grands embranchements. Les combats, les morts et les détours d'un ou deux paragraphes sont omis. Les flèches en pointillés marquent les retours en arrière.

```mermaid
flowchart TD
  subgraph A1["Acte 1 · Le départ"]
    P1["§1 Avant-Poste<br/>Porte de Cantopani"] --> C178["§178 Cantopani"]
    C178 -->|se dire marchand| M264["§264 Marchand"]
    M264 -->|achats| B95["§95 Bandits"]
    C178 -->|chercher son chemin<br/>ou des provisions| A131["§131 Sortie du village"]
    B95 --> A131
    M264 -->|rien acheté| A131
    A131 --> E183["§183 Embranchement<br/>vieil homme, page 102"]
  end

  subgraph A2["Acte 2 · Jour 1 vers Kristatanti"]
    H157["§157 Bois des collines"] --> H210["§210 Nuit en montagne"]
    H210 --> H246["§246 Clairière aux têtes"]
    H246 -->|droite| H68["§68 Entrée des mines"]
    H246 -->|gauche| H40["§40 Descente"]
    H40 --> H139["§139 Chasseurs de Têtes"]
    H139 -->|Libra| H254["§254 Perdu dans les bois"]
    H68 -->|entrer| MINE["§175 Mines des Gobelins<br/>Gobelin, Ogre, pièges"]
    MINE --> H202["§202 Sortie de la mine"]
    H68 -->|contourner| H13["§13 Oursconse"]
    V164["§164 Vallée"] --> V65["§65 Fond de vallée<br/>Elvins la nuit"]
    V65 --> V148["§148 Pont de corde"]
    V148 -->|traverser| H19["§19 Colline fleurie"]
    V148 -->|longer la rive| V209["§209 Courbe de la rivière"]
    V209 -->|entrer| EV["§80 Village des Elvins<br/>boîtes de Mananka"]
    V209 -->|détour| V156["§156 Main invisible<br/>Herbes Voleuses"]
    R231["§231 Pont, glands des Elvins"] --> K28["§28 Kristatanti"]
    H202 --> K28
    H13 --> K28
    H19 --> H40
    EV --> R231
    V156 --> R231
    H254 --> H68
    H254 --> H13
    H254 --> R231
  end

  subgraph A3["Acte 3 · Jour 2 vers Dhumpus"]
    K45["§45 Sortie de Kristatanti"] -->|forêt| F125["§125 Clairière"]
    K45 -->|route| R226["§226 Mendiant, char à bœufs"]
    F125 -->|ouest| AL["§154 Maison d'Alianna"]
    F125 -->|tout droit| D176["§176 Dhumpus"]
    AL --> D176
    R226 -->|à pied| R58["§58 Bifurcation"]
    R226 -->|char à bœufs| G46["§46 Grande porte"]
    R58 -->|ouest| F150["§150 Croisement en forêt"]
    R58 -->|tout droit| G46
    F150 --> AL
    F150 --> D176
    G46 --> LK["§234 Léa-Ki<br/>Domaine des Géants"]
    LK --> G250["§250 Sortie du Léa-Ki"]
    G250 -->|descente| D176
  end

  subgraph A4["Acte 4 · Jour 3 vers Birritanti"]
    N36["§36 Nuit dehors"] --> P147["§147 Village pestiféré"]
    D208["§208 Départ de Dhumpus"] -->|collines| P147
    D208 -->|bois| W127["§127 Bifurcation"]
    W127 -->|pont| V27["§27 Pont de Vancass<br/>énigmes"]
    W127 -->|vallée| T38["§38 Poste du Troll"]
    V27 -.->|échec| T38
    P147 --> J220["§220 Rencontre de Jann"]
    V27 -->|réussite| J220
    T38 --> J220
  end

  subgraph A5["Acte 5 · Birritanti"]
    B111["§111 Fête des jeunes"] --> GL["§230 Taverne de Glandragor"]
    B111 --> CC["§102 Chutes de Cristal"]
    B111 --> AU["§92 Auberge"]
    GL --> AU
    CC --> AU
    AU --> B67["§67 Départ"]
    B111 -->|dormir dehors| B67
  end

  subgraph A6["Acte 6 · Jour 4 vers Torrepani"]
    L135["§135 Champ de Lotus Noirs"] -->|traverser| X73(["§73 Mort"])
    L135 -.->|demi-tour| A51["§51 Forêt, Letorve"]
    A51 --> LL["§212 Cabane de Louche Lune"]
    LL --> T232["§232 Torrepani"]
  end

  subgraph A7["Acte 7 · La quête des Svinns"]
    S71["§71 Capture par les Svinns"] --> S222["§222 Proséus"]
    S222 --> S100["§100 Descente dans la fosse"]
    S100 --> CAV["§197 Grande caverne"]
    CAV -->|droite| C3["§3 Croisement en T"]
    C3 --> C63["§63 Fosse aux serpents"]
    C3 --> C26["§26 Rocher qui roule"]
    C63 -.-> CAV
    C26 -.-> CAV
    CAV -->|gauche| C16["§16 Bifurcation"]
    C16 -->|droite| C174["§174 Porte"]
    C174 --> C130["§130 Piège à eau"]
    C16 -->|gauche| C151["§151 La fillette"]
    C174 --> C151
    C130 --> C151
  end

  subgraph A8["Acte 8 · Le dénouement"]
    M195["§195 Repaire de la Manticore"] --> F456["§456 Retour à Torrepani<br/>route de Kharé"]
  end

  E183 -->|collines| H157
  E183 -->|vallée| V164
  K28 --> K45
  D176 --> D208
  D176 -->|nuit en forêt §14| N36
  G250 -->|crête §188| N36
  J220 --> B111
  B67 -->|est| L135
  B67 -->|ouest| A51
  T232 --> S71
  C151 --> M195
```

## Points de passage obligés

| Acte | Point de convergence |
| --- | --- |
| 1 | § 183, l'embranchement du vieil homme |
| 2 | § 28, Kristatanti |
| 3 | § 176, Dhumpus, sauf par la crête du Léa-Ki |
| 4 | § 220, la rencontre avec Jann |
| 5 | § 67, le départ de Birritanti |
| 6 | § 232, Torrepani |
| 7 | § 151, la fillette |
| 8 | § 456, la fin |
