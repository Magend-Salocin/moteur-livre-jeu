# Carte des choix

Trois parties : le parcours du livre, la phase des chantiers (acte 6) et ses effets, puis le siège (acte 7). Ce sont des propositions de structure, à ajuster.

## 1. Le parcours du livre

```mermaid
flowchart TD
  D["Actes 1-2<br/>Le début<br/>(à définir)"] --> C["Acte 3<br/>Rencontre du convoi"]
  C -->|se joindre au convoi| R["Acte 4<br/>La route : faire connaissance"]
  C -.->|refuser| C2["Suivre le convoi de loin<br/>(variante à définir)"]
  C2 -.-> V
  R --> V["Acte 5<br/>Arrivée au village fortifié"]
  V --> T["Acte 6<br/>Les chantiers<br/>créneaux comptés, compteur caché"]
  T -->|le compteur atteint zéro| S["Acte 7<br/>Le siège"]
  S --> F["Acte 8<br/>Le dénouement"]
  F --> L2["Livre 2"]
  L2 -.->|après le livre 4| D
```

## 2. Les chantiers (acte 6)

Le joueur revient à la place du village à chaque créneau et choisit un chantier. Chaque visite fait avancer ce chantier d'un niveau. Les chantiers négligés se dégradent.

```mermaid
flowchart TD
  H["Place du village<br/>créneau n"] --> M["Maladie<br/>infirmerie"]
  H --> N["Famine<br/>réserves, chasse"]
  H --> B["Construction<br/>palissade, porte, tour"]
  H --> E["Repérage<br/>éclaireurs, collines"]
  H --> P["Pièges<br/>abords du village"]
  H --> G["Passer du temps<br/>avec un membre du convoi"]
  M & N & B & E & P & G -->|créneau + 1| X{"Compteur caché<br/>atteint ?"}
  X -->|non| H
  X -->|oui| S["Le siège"]
```

### Ce que chaque chantier change au siège

```mermaid
flowchart LR
  M["Maladie soignée"] --> M1["Plus de défenseurs"]
  M --> M2["Le prêtre est libre<br/>pendant le siège"]
  N["Famine réglée"] --> N1["Défenseurs en forme<br/>(pas de malus)"]
  B["Construction avancée"] --> B1["Moins de brèches"]
  E["Repérage fait"] --> E1["On sait d'où vient l'attaque"]
  E --> E2["Indice sur le compteur caché"]
  E --> P2["Pièges bien placés"]
  P["Pièges posés"] --> P1["Une vague affaiblie"]
  G["Lien avec un personnage"] --> G1["Choix supplémentaires<br/>pour le sauver"]
```

Le repérage rend les pièges efficaces : sans lui, les pièges sont posés au hasard.

## 3. Le siège (acte 7)

Le siège se joue en tours. À chaque tour, plusieurs événements se produisent en même temps, et le héros ne peut en traiter qu'un. Les autres se résolvent seuls, selon l'état laissé par les chantiers.

```mermaid
flowchart TD
  T1["Tour 1<br/>la horde attaque"] --> A1["Tenir la porte"]
  T1 --> A2["Rejoindre la commandante<br/>sur le rempart"]
  T1 --> A3["Protéger l'infirmerie<br/>et le prêtre"]
  A1 & A2 & A3 --> R1{"Résolution des<br/>événements non choisis"}
  R1 --> T2["Tour 2<br/>brèche ou incendie"]
  T2 --> B1["Colmater la brèche"]
  T2 --> B2["Sauver le caporal"]
  T2 --> B3["Éteindre l'incendie<br/>des réserves"]
  B1 & B2 & B3 --> R2{"Résolution"}
  R2 --> T3["Tour 3<br/>dernier assaut"]
  T3 --> F["Bilan : survivants,<br/>état du village"]
```

Chaque résolution lit l'état du village. Par exemple, si l'on ne rejoint pas la commandante, elle survit seulement si la construction du rempart est avancée.
