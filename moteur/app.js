"use strict";

const requestedScenario = new URLSearchParams(window.location.search).get("scenario");
const DATA_URL = requestedScenario || "content/demo.json";
const SPELL_LEARNING_COST = 1;
const APP_VERSION = "0.3.0-beta.1";
const SVG_NS = "http://www.w3.org/2000/svg";

const elements = {
  loading: document.getElementById("loading-state"),
  appError: document.getElementById("app-error"),
  appErrorMessage: document.getElementById("app-error-message"),
  retry: document.getElementById("retry-button"),
  setup: document.getElementById("character-setup"),
  setupIntro: document.getElementById("setup-intro"),
  classOptions: document.getElementById("class-options"),
  form: document.getElementById("character-form"),
  setupMessage: document.getElementById("setup-message"),
  playerName: document.getElementById("player-name"),
  spellSelection: document.getElementById("spell-selection"),
  spellChoices: document.getElementById("spell-choices"),
  reader: document.getElementById("reader"),
  title: document.getElementById("game-title"),
  saveIndicator: document.getElementById("save-indicator"),
  status: document.getElementById("status-message"),
  page: document.getElementById("page-content"),
  magic: document.getElementById("magic-panel"),
  combat: document.getElementById("combat-panel"),
  back: document.getElementById("back-button"),
  menuRestart: document.getElementById("menu-restart-button"),
  openMenu: document.getElementById("open-menu-button"),
  openMap: document.getElementById("open-map-button"),
  closeMenu: document.getElementById("close-menu-button"),
  brand: document.getElementById("brand-link"),
  menu: document.getElementById("game-menu"),
  menuView: document.getElementById("menu-view"),
  menuTabs: document.querySelectorAll("[data-menu-view]")
};

let game;
let state;
let storageKey;
let activeMenuView = "character";
let lastClockPhase = null;

function showError(message) {
  elements.status.textContent = message;
  elements.status.hidden = false;
}

function clearError() {
  elements.status.textContent = "";
  elements.status.hidden = true;
}

function validateGame(data) {
  if (!data || typeof data.title !== "string" || typeof data.start !== "string") {
    throw new Error("Le fichier de jeu doit définir un titre et une page de départ.");
  }
  if (!data.player || !data.pages || typeof data.pages !== "object") {
    throw new Error("Le fichier doit définir un personnage et ses pages.");
  }
  if (!data.pages[data.start]) {
    throw new Error("La page de départ n'existe pas dans le fichier de jeu.");
  }
  const characterRules = data.rules?.character || {};
  const sorcererAllowed = characterRules.allowSorcerer !== false;
  const startingSkillPoints = characterRules.startingSkillPoints ?? characterRules.startingSpells ?? 6;
  if (!Number.isInteger(startingSkillPoints) || startingSkillPoints < 0) {
    throw new Error("Les points de compétence de départ doivent être un entier positif ou nul.");
  }
  if (!Array.isArray(data.spells)) data.spells = [];
  if (sorcererAllowed && data.spells.length === 0) {
    throw new Error("Le scénario doit fournir au moins une formule pour le mode Sorcier.");
  }

  for (const [id, page] of Object.entries(data.pages)) {
    if (page.type === "combat") {
      if (!page.encounter || !page.encounter.name || !page.encounter.win || !page.encounter.lose) {
        throw new Error(`La page ${id} a une configuration de combat incomplète.`);
      }
      if (!data.pages[page.encounter.win] || !data.pages[page.encounter.lose]) {
        throw new Error(`La page ${id} référence une issue de combat inexistante.`);
      }
    } else {
      for (const choice of page.choices || []) {
        let targets = [choice.target];
        if (choice.testLuck) targets = [choice.testLuck.luckyTarget, choice.testLuck.unluckyTarget];
        if (choice.test) {
          if (typeof choice.test.stat !== "string") {
            throw new Error(`La page ${id} définit un test sans caractéristique.`);
          }
          targets = [choice.test.successTarget, choice.test.failureTarget];
        }
        for (const target of targets) {
          if (!data.pages[target]) {
            throw new Error(`La page ${id} référence la destination inexistante ${target}.`);
          }
        }
      }
    }
  }
  for (const spell of data.spells) {
    if (typeof spell.code !== "string" || typeof spell.name !== "string" ||
        !Number.isInteger(spell.cost) || spell.cost < 0) {
      throw new Error("Chaque formule doit avoir un code, un nom et un coût d'Endurance valide.");
    }
  }
}

function newGameState() {
  return {
    pageId: game.start,
    history: [],
    visited: [game.start],
    stats: {},
    maxStats: {},
    classMode: null,
    playerName: game.player.name || "Aventurier",
    learnedSpells: [],
    skillPoints: 0,
    provisions: 2,
    setupComplete: false,
    inventory: [...(game.player.inventory || [])],
    trail: [],
    memoryPlaces: [],
    combat: null
  };
}

function saveState() {
  try {
    localStorage.setItem(storageKey, JSON.stringify(state));
    elements.saveIndicator.textContent = "Progression sauvegardée sur cet appareil";
    elements.saveIndicator.hidden = false;
  } catch (error) {
    elements.saveIndicator.hidden = true;
    showError(`La progression n'a pas pu être enregistrée : ${error.message}`);
  }
}

function loadState() {
  try {
    const saved = localStorage.getItem(storageKey);
    if (!saved) return newGameState();

    const parsed = JSON.parse(saved);
    if (!game.pages[parsed.pageId] || !parsed.setupComplete || !parsed.stats || !Array.isArray(parsed.history) ||
        !Array.isArray(parsed.inventory)) {
      return newGameState();
    }
    parsed.history = parsed.history.filter(pageId => game.pages[pageId]);
    parsed.visited = Array.isArray(parsed.visited)
      ? parsed.visited.filter(pageId => game.pages[pageId])
      : [...parsed.history, parsed.pageId];
    if (!parsed.visited.includes(parsed.pageId)) parsed.visited.push(parsed.pageId);
    parsed.learnedSpells = Array.isArray(parsed.learnedSpells)
      ? parsed.learnedSpells.filter(code => (game.spells || []).some(spell => spell.code === code))
      : [];
    if (!Number.isInteger(parsed.skillPoints) || parsed.skillPoints < 0) {
      parsed.skillPoints = parsed.classMode === "sorcerer"
        ? Math.max(0, getCharacterRules().startingSkillPoints - parsed.learnedSpells.length)
        : 0;
    }
    parsed.maxStats = parsed.maxStats || { ...parsed.stats };
    parsed.provisions = Number.isInteger(parsed.provisions) ? parsed.provisions : 2;
    parsed.trail = Array.isArray(parsed.trail) ? parsed.trail : [];
    parsed.memoryPlaces = Array.isArray(parsed.memoryPlaces) ? parsed.memoryPlaces : [];
    return parsed;
  } catch (error) {
    showError(`La sauvegarde n'a pas pu être lue : ${error.message}`);
    return newGameState();
  }
}

// Une caractéristique sans libellé est cachée au joueur, sauf si le scénario ne définit aucun libellé.
function isVisibleStat(key) {
  if (!game.statLabels) return true;
  return Object.prototype.hasOwnProperty.call(game.statLabels, key);
}

function scenarioStats() {
  return { ...(game.player.stats || {}) };
}

function matchesPattern(key, patterns) {
  return patterns.some(pattern => pattern.endsWith("*")
    ? key.startsWith(pattern.slice(0, -1))
    : key === pattern);
}

function makeElement(tag, className, text) {
  const element = document.createElement(tag);
  if (className) element.className = className;
  if (text !== undefined) element.textContent = text;
  return element;
}

function makeSvg(tag, attributes = {}, text) {
  const element = document.createElementNS(SVG_NS, tag);
  for (const [name, value] of Object.entries(attributes)) element.setAttribute(name, String(value));
  if (text !== undefined) element.textContent = text;
  return element;
}

// ---------- Carte de la région ----------

// Ajoute le lieu de la page au parcours de la boucle en cours.
function recordPlace(pageId) {
  const place = game.pages[pageId]?.place;
  if (!place || !game.map?.places?.[place]) return;
  state.trail = state.trail || [];
  if (state.trail[state.trail.length - 1] !== place) state.trail.push(place);
}

const MAP_DECOR = {
  peak: (x, y) => `M ${x - 11} ${y + 8} L ${x} ${y - 9} L ${x + 11} ${y + 8} M ${x - 4} ${y - 2} L ${x} ${y - 9} L ${x + 3} ${y - 3}`,
  tree: (x, y) => `M ${x} ${y - 9} L ${x - 6} ${y + 4} L ${x + 6} ${y + 4} Z M ${x} ${y + 4} L ${x} ${y + 8}`,
  reed: (x, y) => `M ${x - 5} ${y + 5} Q ${x - 4} ${y - 2} ${x - 6} ${y - 7} M ${x} ${y + 5} L ${x} ${y - 8} M ${x + 5} ${y + 5} Q ${x + 4} ${y - 2} ${x + 6} ${y - 6}`,
  grass: (x, y) => `M ${x - 4} ${y + 3} L ${x - 2} ${y - 3} M ${x} ${y + 3} L ${x} ${y - 4} M ${x + 4} ${y + 3} L ${x + 2} ${y - 3}`
};

function renderRegionMap() {
  const map = game.map;
  const trail = (state.trail || []).filter(id => map.places[id]);
  const seen = new Set(trail);
  const remembered = new Set((state.memoryPlaces || []).filter(id => map.places[id] && !seen.has(id)));
  const regionsSeen = new Set([...seen].map(id => map.places[id].region));
  const regionsRemembered = new Set([...remembered].map(id => map.places[id].region));
  const regionClass = id => regionsSeen.has(id) ? "" : regionsRemembered.has(id) ? " is-remembered" : null;
  const current = trail[trail.length - 1];

  elements.menuView.append(makeElement("h3", "", map.title || "Carte de la région"));
  const svg = makeSvg("svg", {
    viewBox: `0 0 ${map.width} ${map.height}`,
    class: "region-map",
    role: "img",
    "aria-label": `Carte. Lieux visités : ${trail.map(id => map.places[id].name).join(", ") || "aucun"}.`
  });
  svg.append(makeSvg("rect", { x: 0, y: 0, width: map.width, height: map.height, class: "map-fog" }));

  for (const region of map.regions || []) {
    const extra = regionClass(region.id);
    if (extra === null) continue;
    const group = makeSvg("g", { class: `map-region map-region-${region.type}${extra}` });
    group.append(makeSvg("polygon", { points: region.points }));
    const decor = (region.decor || [])
      .map(([type, x, y]) => MAP_DECOR[type] ? MAP_DECOR[type](x, y) : "")
      .join(" ");
    if (decor) group.append(makeSvg("path", { d: decor, class: "map-decor" }));
    if (region.label) {
      group.append(makeSvg("text", { x: region.label[0], y: region.label[1], class: "map-region-label" }, region.name));
    }
    svg.append(group);
  }
  for (const road of map.roads || []) {
    const extra = regionClass(road.region);
    if (extra !== null) svg.append(makeSvg("polyline", { points: road.points, class: `map-road${extra}` }));
  }

  const drawPlace = (id, className) => {
    const place = map.places[id];
    svg.append(
      makeSvg("circle", { cx: place.x, cy: place.y, r: 5, class: `map-place ${className}` }),
      makeSvg("text", { x: place.x + 9, y: place.y + 4, class: `map-place-label ${className}` }, place.name)
    );
  };
  for (const id of remembered) drawPlace(id, "is-remembered");
  if (trail.length > 1) {
    svg.append(makeSvg("polyline", {
      points: trail.map(id => `${map.places[id].x},${map.places[id].y}`).join(" "),
      class: "map-trail"
    }));
  }
  for (const id of seen) drawPlace(id, id === current ? "is-current" : "is-visited");
  if (current) {
    const place = map.places[current];
    svg.append(makeSvg("circle", { cx: place.x, cy: place.y, r: 11, class: "map-current-ring" }));
  }
  const compassX = map.width - 34;
  svg.append(
    makeSvg("path", { d: `M ${compassX} 18 L ${compassX - 7} 40 L ${compassX} 35 L ${compassX + 7} 40 Z`, class: "map-compass" }),
    makeSvg("text", { x: compassX, y: 56, class: "map-compass-label" }, "N")
  );

  elements.menuView.append(svg);
  elements.menuView.append(makeElement("p", "map-description", remembered.size
    ? "Le trait rouge suit votre chemin depuis la grotte. En gris, des lieux dont vous vous souvenez sans y être allé cette fois."
    : "Le trait rouge suit votre chemin depuis la grotte. La carte se dévoile à mesure que vous avancez."));
}

// ---------- Course du soleil ----------

const DEFAULT_CLOCK_PHASES = ["Aube", "Matin", "Midi", "Après-midi", "Soir", "Nuit"];
const CLOCK_ROTATIONS = [0, 45, 90, 135, 180, 215];

function renderClock() {
  const clock = game.clock;
  if (!clock) return;
  const phase = state.stats[clock.stat];
  if (!Number.isInteger(phase) || phase < 0 || phase >= CLOCK_ROTATIONS.length) return;
  const names = clock.phases || DEFAULT_CLOCK_PHASES;
  const day = clock.dayStat ? state.stats[clock.dayStat] : null;
  const isNight = phase === CLOCK_ROTATIONS.length - 1;
  const previous = lastClockPhase;
  lastClockPhase = phase;

  // Le soleil part de sa position précédente ; s'il a changé de jour, il se relève à l'est.
  let startRotation = CLOCK_ROTATIONS[phase];
  if (previous !== null && previous !== phase) {
    startRotation = phase > previous ? CLOCK_ROTATIONS[previous] : -35;
  }

  const wrapper = makeElement("div", `sky-clock sky-phase-${phase}`);
  const svg = makeSvg("svg", { viewBox: "0 0 200 72", class: "sky-clock-art", "aria-hidden": "true" });
  const clipId = "sky-clip";
  const defs = makeSvg("defs");
  const clip = makeSvg("clipPath", { id: clipId });
  clip.append(makeSvg("rect", { x: 0, y: 0, width: 200, height: 62 }));
  defs.append(clip);
  svg.append(defs);

  const stars = makeSvg("g", { class: `sky-stars${isNight ? " is-visible" : ""}` });
  for (const [x, y] of [[22, 14], [48, 30], [76, 9], [128, 20], [160, 34], [182, 12], [140, 44]]) {
    stars.append(makeSvg("circle", { cx: x, cy: y, r: 0.9 }));
  }
  svg.append(stars, makeSvg("path", { d: "M 46 62 A 54 54 0 0 1 154 62", class: "sky-arc" }));

  const sky = makeSvg("g", { "clip-path": `url(#${clipId})` });
  const sun = makeSvg("g", { class: "sky-sun" });
  sun.append(makeSvg("circle", { cx: 46, cy: 62, r: 11, class: "sky-sun-glow" }), makeSvg("circle", { cx: 46, cy: 62, r: 6.5, class: "sky-sun-core" }));
  sun.style.transform = `rotate(${startRotation}deg)`;
  const moon = makeSvg("path", {
    d: "M 104 6 A 8 8 0 1 0 110 19 A 6.5 6.5 0 1 1 104 6 Z",
    class: `sky-moon${previous === CLOCK_ROTATIONS.length - 1 || (previous === null && isNight) ? " is-visible" : ""}`
  });
  sky.append(sun, moon);
  svg.append(sky, makeSvg("path", { d: "M 0 62 Q 22 50 44 58 T 92 56 T 140 59 T 200 55 L 200 72 L 0 72 Z", class: "sky-ground" }));

  wrapper.append(svg, makeElement("p", "sky-clock-label", `${day ? `Jour ${day} · ` : ""}${names[phase]}`));
  elements.page.append(wrapper);

  requestAnimationFrame(() => requestAnimationFrame(() => {
    sun.style.transform = `rotate(${CLOCK_ROTATIONS[phase]}deg)`;
    moon.classList.toggle("is-visible", isNight);
  }));
}

function renderMenu(view) {
  activeMenuView = view;
  for (const tab of elements.menuTabs) {
    tab.setAttribute("aria-pressed", String(tab.dataset.menuView === view));
  }
  elements.menuView.replaceChildren();

  if (view === "character") {
    elements.menuView.append(
      makeElement("p", "character-name", state.playerName),
      makeElement("p", "character-role", state.classMode === "sorcerer" ? "Sorcier" : "Guerrier")
    );
    const stats = makeElement("dl", "stats menu-stats");
    for (const [key, value] of Object.entries(state.stats)) {
      if (!isVisibleStat(key)) continue;
      const label = (game.statLabels && game.statLabels[key]) || key;
      const max = state.maxStats[key];
      stats.append(
        makeElement("dt", "", label),
        makeElement("dd", "", max === undefined ? String(value) : `${value} / ${max}`)
      );
    }
    elements.menuView.append(stats);
    elements.menuView.append(makeElement("p", "provisions-count", `Provisions : ${state.provisions} repas`));
    if (state.classMode === "sorcerer") {
      elements.menuView.append(makeElement("p", "magic-cost", `Points de compétence : ${state.skillPoints}`));
    }
    return;
  }

  if (view === "inventory") {
    elements.menuView.append(makeElement("h3", "", "Objets transportés"));
    const list = makeElement("ul", "menu-inventory");
    if (state.inventory.length === 0) {
      list.append(makeElement("li", "inventory-empty", "Ton inventaire est vide."));
    } else {
      for (const item of state.inventory) list.append(makeElement("li", "", item));
    }
    elements.menuView.append(list);
    return;
  }

  if (view === "spells") {
    elements.menuView.append(
      makeElement("h3", "", "Grimoire"),
      makeElement("p", "magic-cost", `Points de compétence disponibles : ${state.skillPoints}`),
      makeElement("p", "spell-learning-note", `Apprendre une formule coûte ${SPELL_LEARNING_COST} point. Son lancement coûte de l'Endurance.`)
    );
    if (state.combat) {
      elements.menuView.append(makeElement("p", "spell-learning-note", "Tu pourras apprendre une formule après le combat."));
    }
    const spells = game.spells || [];
    if (spells.length === 0) {
      elements.menuView.append(makeElement("p", "", "Aucune formule n'est proposée dans ce scénario."));
      return;
    }
    const list = makeElement("ul", "spell-list");
    for (const spell of spells) {
      const learned = state.learnedSpells.includes(spell.code);
      const item = makeElement("li", "spell-card");
      const details = makeElement("div", "spell-details");
      details.append(
        makeElement("strong", "", `${spell.code} — ${spell.name}`),
        makeElement("span", "", `Lancement : ${spell.cost} END${spell.requiredItem ? ` · Objet requis : ${spell.requiredItem}` : ""}`),
        makeElement("span", "spell-description", spell.description || "")
      );
      if (learned) {
        item.append(details, makeElement("span", "spell-status", "Apprise"));
      } else {
        const button = makeElement("button", "button", `Apprendre (${SPELL_LEARNING_COST} point)`);
        button.type = "button";
        button.disabled = state.skillPoints < SPELL_LEARNING_COST || Boolean(state.combat);
        button.addEventListener("click", () => learnSpell(spell));
        item.append(details, button);
      }
      list.append(item);
    }
    elements.menuView.append(list);
    return;
  }

  if (view === "info") {
    const version = makeElement("p", "info-version");
    version.append(
      makeElement("strong", "", `Version ${APP_VERSION}`),
      makeElement("span", "beta-badge", "Bêta")
    );
    elements.menuView.append(
      makeElement("h3", "", "À propos du lecteur"),
      version,
      makeElement("p", "info-description", "Cette version est en phase de test. Certaines fonctions et règles peuvent encore évoluer."),
      makeElement("p", "info-description", "La progression est sauvegardée localement dans le navigateur, sur cet appareil.")
    );
    return;
  }

  if (game.map) {
    renderRegionMap();
    return;
  }
  elements.menuView.append(
    makeElement("h3", "", "Carte du parcours"),
    makeElement("p", "map-description", "Pages déjà découvertes. Les choix de l’aventure déterminent la suite du chemin.")
  );
  const route = makeElement("ol", "journey-map");
  const visited = new Set([game.start, ...(state.visited || []), state.pageId]);
  for (const pageId of visited) {
    const page = game.pages[pageId];
    if (!page) continue;
    const item = makeElement("li", pageId === state.pageId ? "map-node is-current" : "map-node");
    item.append(makeElement("span", "map-node-title", page.title || `Page ${pageId}`));
    item.append(makeElement("span", "map-node-status", pageId === state.pageId ? "Position actuelle" : "Découverte"));
    route.append(item);
  }
  elements.menuView.append(route);
}

// Une liste de conditions doit être entièrement remplie.
function checkRequirement(requirement) {
  if (!requirement) return { allowed: true, hidden: false };
  if (Array.isArray(requirement)) {
    for (const single of requirement) {
      const result = checkRequirement(single);
      if (!result.allowed) return result;
    }
    return { allowed: true, hidden: false };
  }
  const value = state.stats[requirement.stat];
  const target = requirement.value;
  let allowed = false;

  switch (requirement.operator) {
    case "eq": allowed = value === target; break;
    case "ne": allowed = value !== target; break;
    case "gt": allowed = value > target; break;
    case "gte": allowed = value >= target; break;
    case "lt": allowed = value < target; break;
    case "lte": allowed = value <= target; break;
    case "hasItem": allowed = state.inventory.includes(requirement.item); break;
    case "notHasItem": allowed = !state.inventory.includes(requirement.item); break;
    default: throw new Error(`Condition inconnue : ${requirement.operator}`);
  }

  const label = (game.statLabels && game.statLabels[requirement.stat]) || requirement.stat;
  const operators = {
    eq: "=",
    ne: "≠",
    gt: ">",
    gte: "≥",
    lt: "<",
    lte: "≤"
  };
  return {
    allowed,
    hidden: Boolean(requirement.stat) && !isVisibleStat(requirement.stat),
    reason: requirement.item
      ? `Objet requis : ${requirement.item}`
      : `Requis : ${label} ${operators[requirement.operator] || requirement.operator} ${target}`
  };
}

function applyEffects(effects) {
  for (const effect of effects || []) {
    if (effect.type === "stat") {
      const current = state.stats[effect.key];
      if (typeof current !== "number" || typeof effect.value !== "number") {
        throw new Error(`Effet de caractéristique invalide : ${effect.key}`);
      }
      if (effect.operation === "set") state.stats[effect.key] = effect.value;
      else if (effect.operation === "add") {
        const maximum = state.maxStats[effect.key];
        state.stats[effect.key] = maximum === undefined
          ? state.stats[effect.key] + effect.value
          : Math.min(maximum, state.stats[effect.key] + effect.value);
      }
      else throw new Error(`Opération de caractéristique inconnue : ${effect.operation}`);
    } else if (effect.type === "item") {
      if (effect.operation === "add" && !state.inventory.includes(effect.value)) {
        state.inventory.push(effect.value);
      } else if (effect.operation === "remove") {
        state.inventory = state.inventory.filter(item => item !== effect.value);
      } else if (effect.operation !== "add") {
        throw new Error(`Opération d'inventaire inconnue : ${effect.operation}`);
      }
    } else if (effect.type === "provisions") {
      if (!Number.isInteger(effect.value)) throw new Error("Un effet de provisions doit être un nombre entier.");
      state.provisions = Math.max(0, state.provisions + effect.value);
    } else if (effect.type === "skillPoints") {
      if (effect.forClass && !["sorcerer", "warrior"].includes(effect.forClass)) {
        throw new Error(`Profil invalide pour la récompense de compétence : ${effect.forClass}`);
      }
      if (effect.forClass && effect.forClass !== state.classMode) continue;
      if (!Number.isInteger(effect.value) || effect.value <= 0) {
        throw new Error("Une récompense de compétence doit être un nombre entier positif.");
      }
      state.skillPoints += effect.value;
      state.lastMessage = `Tu gagnes ${effect.value} point${effect.value === 1 ? "" : "s"} de compétence.`;
    } else {
      throw new Error(`Type d'effet inconnu : ${effect.type}`);
    }
  }
}

// Effets appliqués à l'arrivée sur une page, éventuellement sous condition.
function enterPage(pageId) {
  recordPlace(pageId);
  for (const entry of game.pages[pageId]?.onEnter || []) {
    if (checkRequirement(entry.requires).allowed) applyEffects(entry.effects);
  }
}

function navigateTo(pageId) {
  state.history.push(state.pageId);
  state.pageId = pageId;
  if (!state.visited.includes(pageId)) state.visited.push(pageId);
  state.combat = null;
  enterPage(pageId);
  render();
}

// Recommence l'aventure à la page indiquée en conservant les caractéristiques listées.
function restartLoop(loop, target) {
  const keep = loop.keep || [];
  const kept = Object.fromEntries(Object.entries(state.stats).filter(([key]) => matchesPattern(key, keep)));
  const keptItems = state.inventory.filter(item => (loop.keepItems || []).includes(item));
  const baseStats = Object.fromEntries(
    Object.keys(state.maxStats).map(key => [key, state.maxStats[key]])
  );
  state = {
    ...newGameState(),
    pageId: target,
    visited: [target],
    setupComplete: true,
    classMode: state.classMode,
    playerName: state.playerName,
    stats: { ...scenarioStats(), ...baseStats, ...kept },
    maxStats: state.maxStats,
    inventory: [...new Set([...(game.player.inventory || []), ...keptItems])],
    provisions: getCharacterRules().startingProvisions,
    memoryPlaces: [...new Set([...(state.memoryPlaces || []), ...(state.trail || [])])],
    lastMessage: loop.message || null
  };
  enterPage(target);
  render();
  window.scrollTo({ top: 0 });
}

function renderChoices(page) {
  const list = makeElement("ul", "choices");
  const choices = page.choices || [];
  let shown = 0;
  for (const choice of choices) {
    const result = checkRequirement(choice.requires);
    if (!result.allowed && (result.hidden || choice.hideIfLocked)) continue;
    shown += 1;
    const item = makeElement("li");
    const button = makeElement("button", "choice", choice.label);
    button.type = "button";
    button.disabled = !result.allowed;
    button.addEventListener("click", () => {
      try {
        if (choice.testLuck) {
          if (state.stats.chance <= 0) {
            showError("Tu n'as plus de points de Chance.");
            return;
          }
          const roll = rollD6(2);
          const lucky = roll.total <= state.stats.chance;
          state.stats.chance -= 1;
          applyEffects(choice.effects);
          const luckMessage = `Test de Chance : ${roll.rolls.join(" + ")} = ${roll.total}. ${lucky ? "Chanceux." : "Malchanceux."}`;
          state.lastMessage = [state.lastMessage, luckMessage].filter(Boolean).join(" ");
          navigateTo(lucky ? choice.testLuck.luckyTarget : choice.testLuck.unluckyTarget);
          return;
        }
        if (choice.test) {
          const stat = choice.test.stat;
          const label = (game.statLabels && game.statLabels[stat]) || stat;
          const roll = rollD6(choice.test.dice || 2);
          const success = roll.total <= Number(state.stats[stat] || 0);
          applyEffects(choice.effects);
          const testMessage = `Test d'${label} : ${roll.rolls.join(" + ")} = ${roll.total}. ${success ? "Réussi." : "Échoué."}`;
          state.lastMessage = [state.lastMessage, testMessage].filter(Boolean).join(" ");
          navigateTo(success ? choice.test.successTarget : choice.test.failureTarget);
          return;
        }
        applyEffects(choice.effects);
        if (choice.loop) {
          restartLoop(choice.loop, choice.target);
          return;
        }
        navigateTo(choice.target);
      } catch (error) {
        showError(error.message);
      }
    });
    if (!result.allowed) {
      button.append(makeElement("span", "choice-reason", result.reason));
    }
    item.append(button);
    list.append(item);
  }
  if (shown === 0) {
    list.append(makeElement("li", "empty-choices", "Aucun choix n'est disponible ici."));
  }
  elements.page.append(list);
}

function rollDice(count, sides) {
  const rolls = [];
  for (let index = 0; index < count; index += 1) {
    rolls.push(Math.floor(Math.random() * sides) + 1);
  }
  return { rolls, total: rolls.reduce((sum, roll) => sum + roll, 0) };
}

function rollD6(count) {
  return rollDice(count, game.rules?.dice?.sides || 6);
}

function getCharacterRules() {
  const rules = game.rules?.character || {};
  return {
    warriorSkill: rules.warriorSkill || { dice: 1, bonus: 6 },
    sorcererSkill: rules.sorcererSkill || { dice: 1, bonus: 4 },
    endurance: rules.endurance || { dice: 2, bonus: 12 },
    luck: rules.luck || { dice: 1, bonus: 6 },
    startingProvisions: rules.startingProvisions ?? 2,
    startingSkillPoints: rules.startingSkillPoints ?? rules.startingSpells ?? 6,
    allowSorcerer: rules.allowSorcerer !== false
  };
}

function initCombat(page) {
  if (state.combat && state.combat.pageId === state.pageId) return;
  state.combat = {
    pageId: state.pageId,
    enemyStamina: page.encounter.endurance ?? page.encounter.stamina,
    rounds: 0,
    result: null,
    log: "Le combat commence. Chaque combattant lance 2d6 et ajoute son Habileté.",
    pendingLuck: null,
    playerBonus: 0
  };
}

function performCombatRound(page) {
  const combat = state.combat;
  const enemy = page.encounter;
  const lines = [];
  combat.rounds += 1;

  const attackDice = game.rules?.combat?.attackDice || 2;
  const playerRoll = rollD6(attackDice);
  const enemyRoll = rollD6(attackDice);
  const playerSkill = Number(state.stats.habilete || 0) + Number(combat.playerBonus || 0);
  const enemySkill = Number(enemy.habilete ?? enemy.skill ?? 0);
  const playerAttack = playerRoll.total + playerSkill;
  const enemyAttack = enemyRoll.total + enemySkill;
  lines.push(`Ton attaque : ${playerRoll.rolls.join(" + ")} + ${playerSkill} = ${playerAttack}.`);
  lines.push(`Attaque adverse : ${enemyRoll.rolls.join(" + ")} + ${enemySkill} = ${enemyAttack}.`);
  combat.playerBonus = 0;

  if (playerAttack > enemyAttack) {
    combat.pendingLuck = { kind: "attack", enemyName: enemy.name };
    lines.push(`Tu remportes l'assaut et infliges ${game.rules?.combat?.damage || 2} points d'Endurance.`);
  } else if (enemyAttack > playerAttack) {
    combat.pendingLuck = { kind: "defense", enemyName: enemy.name };
    lines.push(`L'adversaire remporte l'assaut et t'inflige ${game.rules?.combat?.damage || 2} points d'Endurance.`);
  } else {
    lines.push("Les attaques sont égales : aucun dégât n'est infligé.");
  }
  combat.log = lines.join(" ");
  if (!combat.pendingLuck) finishCombatRound();
  saveState();
  render();
}

function finishCombatRound() {
  const combat = state.combat;
  if (combat.enemyStamina <= 0) combat.result = "win";
  else if (state.stats.endurance <= 0) combat.result = "lose";
}

function resolveLuck(useLuck) {
  const combat = state.combat;
  const opportunity = combat && combat.pendingLuck;
  if (!opportunity) return;

  const combatRules = game.rules?.combat || {};
  const baseDamage = combatRules.damage || 2;
  let damage = baseDamage;
  let detail = "Tu n'utilises pas ta Chance.";
  if (useLuck) {
    const chanceBeforeTest = state.stats.chance;
    const luckCost = combatRules.luckCost || 1;
    const roll = rollD6(combatRules.luckDice || 2);
    state.stats.chance = Math.max(0, chanceBeforeTest - luckCost);
    const lucky = roll.total <= chanceBeforeTest;
    if (opportunity.kind === "attack") {
      damage = lucky
        ? combatRules.luckyAttackDamage || baseDamage + 2
        : combatRules.unluckyAttackDamage || Math.max(1, baseDamage - 1);
      detail = `Test de Chance : ${roll.rolls.join(" + ")} = ${roll.total}. ${lucky ? `Chanceux : ${damage} dégâts.` : `Malchanceux : ${damage} dégât.`}`;
    } else {
      damage = lucky
        ? combatRules.luckyDefenseDamage || Math.max(1, baseDamage - 1)
        : combatRules.unluckyDefenseDamage || baseDamage + 1;
      detail = `Test de Chance : ${roll.rolls.join(" + ")} = ${roll.total}. ${lucky ? `Chanceux : tu perds ${damage} point(s).` : `Malchanceux : tu perds ${damage} points.`}`;
    }
  }
  if (opportunity.kind === "attack") combat.enemyStamina = Math.max(0, combat.enemyStamina - damage);
  else state.stats.endurance = Math.max(0, state.stats.endurance - damage);

  combat.pendingLuck = null;
  combat.log = `${combat.log} ${detail}`;
  finishCombatRound();
  saveState();
  render();
}

function renderCombat(page) {
  initCombat(page);
  const combat = state.combat;
  const enemy = page.encounter;
  elements.combat.hidden = false;
  elements.combat.replaceChildren(
    makeElement("h2", "", `Combat : ${enemy.name}`),
    makeElement("p", "combat-line", `Ton Endurance : ${state.stats.endurance} · Endurance adverse : ${combat.enemyStamina}`),
    makeElement("p", "combat-log", combat.log)
  );

  if (combat.pendingLuck) {
    const question = combat.pendingLuck.kind === "attack"
      ? "Tenter ta Chance pour augmenter les dégâts ?"
      : "Tenter ta Chance pour réduire les dégâts ?";
    elements.combat.append(makeElement("p", "combat-line", question));
    const tryLuck = makeElement("button", "button button-primary", "Tenter ma Chance");
    tryLuck.type = "button";
    tryLuck.disabled = state.stats.chance < (game.rules?.combat?.luckCost || 1);
    tryLuck.addEventListener("click", () => resolveLuck(true));
    const skipLuck = makeElement("button", "button", "Ne pas tenter");
    skipLuck.type = "button";
    skipLuck.addEventListener("click", () => resolveLuck(false));
    elements.combat.append(tryLuck, skipLuck);
    return;
  }

  if (combat.result) {
    const destination = combat.result === "win" ? enemy.win : enemy.lose;
    const button = makeElement("button", "button button-primary", "Continuer");
    button.type = "button";
    button.addEventListener("click", () => navigateTo(destination));
    elements.combat.append(button);
    return;
  }

  const button = makeElement("button", "button button-primary", "Lancer les dés");
  button.type = "button";
  button.addEventListener("click", () => performCombatRound(page));
  elements.combat.append(button);
}

function renderSpellSelection() {
  const spells = game.spells || [];
  elements.spellChoices.replaceChildren();
  for (const spell of spells) {
    const label = makeElement("label", "spell-option");
    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.name = "learnedSpells";
    checkbox.value = spell.code;
    checkbox.addEventListener("change", () => {
      const checked = elements.spellChoices.querySelectorAll("input:checked").length;
      if (checked > getCharacterRules().startingSkillPoints) checkbox.checked = false;
      updateSpellSelectionCount();
    });
    const info = makeElement("span", "spell-option-info");
    info.append(
      makeElement("strong", "", `${spell.code} — ${spell.name}`),
      makeElement("span", "", `Apprentissage : ${SPELL_LEARNING_COST} point · Lancement : ${spell.cost} END${spell.requiredItem ? ` · Objet : ${spell.requiredItem}` : ""}`),
      makeElement("span", "spell-description", spell.description || "")
    );
    label.append(checkbox, info);
    elements.spellChoices.append(label);
  }
  updateSpellSelectionCount();
}

function updateSpellSelectionCount() {
  const count = elements.spellChoices.querySelectorAll("input:checked").length;
  const legend = elements.spellSelection.querySelector("legend");
  const maximum = getCharacterRules().startingSkillPoints;
  legend.textContent = `Formules apprises : ${count} · Points restants après création : ${maximum - count}/${maximum}`;
}

function toggleSpellSelection() {
  const isSorcerer = getCharacterRules().allowSorcerer &&
    elements.form.elements.classMode.value === "sorcerer";
  elements.spellSelection.hidden = !isSorcerer;
}

function createCharacter(event) {
  event.preventDefault();
  elements.setupMessage.hidden = true;
  const classMode = elements.form.elements.classMode.value;
  const characterRules = getCharacterRules();
  const learnedSpells = classMode === "sorcerer"
    ? [...elements.spellChoices.querySelectorAll("input:checked")].map(input => input.value)
    : [];
  if (classMode === "sorcerer" && !characterRules.allowSorcerer) {
    elements.setupMessage.textContent = "Le mode Sorcier n'est pas activé pour ce scénario.";
    elements.setupMessage.hidden = false;
    return;
  }
  if (classMode === "sorcerer" && learnedSpells.length > characterRules.startingSkillPoints) {
    elements.setupMessage.textContent = `Tu ne peux pas dépenser plus de ${characterRules.startingSkillPoints} points de compétence à la création.`;
    elements.setupMessage.hidden = false;
    return;
  }

  const skillRules = classMode === "warrior" ? characterRules.warriorSkill : characterRules.sorcererSkill;
  const skill = rollD6(skillRules.dice).total + skillRules.bonus;
  const endurance = rollD6(characterRules.endurance.dice).total + characterRules.endurance.bonus;
  const chance = rollD6(characterRules.luck.dice).total + characterRules.luck.bonus;
  state = {
    ...newGameState(),
    setupComplete: true,
    classMode,
    playerName: elements.playerName.value.trim() || "Aventurier",
    learnedSpells,
    skillPoints: classMode === "sorcerer"
      ? characterRules.startingSkillPoints - learnedSpells.length
      : 0,
    stats: { ...scenarioStats(), habilete: skill, endurance, chance },
    maxStats: { habilete: skill, endurance, chance },
    provisions: characterRules.startingProvisions
  };
  document.querySelector('[data-menu-view="spells"]').hidden = classMode !== "sorcerer";
  enterPage(state.pageId);
  render();
}

function resetCharacterSetup() {
  elements.form.reset();
  elements.playerName.value = game.player.name || "Aventurier";
  for (const checkbox of elements.spellChoices.querySelectorAll("input[type=checkbox]")) {
    checkbox.checked = false;
  }
  elements.setupMessage.hidden = true;
  elements.setupMessage.textContent = "";
  toggleSpellSelection();
  updateSpellSelectionCount();
}

function castSpell(spell) {
  if (state.classMode !== "sorcerer" || !state.learnedSpells.includes(spell.code)) {
    showError("Cette formule n'est pas connue par ton personnage.");
    return;
  }
  if (state.stats.endurance < spell.cost) {
    showError("Tu n'as pas assez d'Endurance pour lancer cette formule.");
    return;
  }
  if (spell.requiredItem && !state.inventory.includes(spell.requiredItem)) {
    showError(`Il te faut l'objet requis : ${spell.requiredItem}.`);
    return;
  }
  if (spell.effect?.type === "damage" && !state.combat) {
    showError("Cette formule ne peut être lancée que pendant un combat.");
    return;
  }
  if (spell.effect?.type === "skill" && !state.combat) {
    showError("Cette formule ne peut être lancée que pendant un combat.");
    return;
  }
  if (spell.effect && !["heal", "damage", "luck", "skill"].includes(spell.effect.type)) {
    showError(`Effet magique inconnu : ${spell.effect.type}`);
    return;
  }
  if (state.combat && (state.combat.result || state.combat.pendingLuck)) {
    showError("Termine l'assaut en cours avant de lancer une formule.");
    return;
  }

  state.stats.endurance -= spell.cost;
  if (spell.consumeItem && spell.requiredItem) {
    state.inventory = state.inventory.filter(item => item !== spell.requiredItem);
  }
  if (spell.effect?.type === "heal") {
    state.stats.endurance = Math.min(state.maxStats.endurance, state.stats.endurance + spell.effect.value);
  } else if (spell.effect?.type === "damage") {
    state.combat.enemyStamina = Math.max(0, state.combat.enemyStamina - spell.effect.value);
    finishCombatRound();
    state.combat.log = `${spell.code} est lancé : ${spell.effect.value} dégâts magiques.`;
  } else if (spell.effect?.type === "luck") {
    state.stats.chance = Math.min(state.maxStats.chance, state.stats.chance + spell.effect.value);
  } else if (spell.effect?.type === "skill") {
    state.combat.playerBonus = Number(state.combat.playerBonus || 0) + spell.effect.value;
  }

  if (spell.result) {
    state.lastMessage = spell.result;
  } else {
    state.lastMessage = `${spell.name} lancé.`;
  }
  saveState();
  render();
}

function learnSpell(spell) {
  if (state.classMode !== "sorcerer") {
    showError("Seul un Sorcier peut apprendre des formules.");
    return;
  }
  if (state.combat) {
    showError("Tu ne peux pas apprendre de formule pendant un combat.");
    return;
  }
  if (state.learnedSpells.includes(spell.code)) {
    showError("Cette formule est déjà apprise.");
    return;
  }
  if (state.skillPoints < SPELL_LEARNING_COST) {
    showError("Tu n'as pas assez de points de compétence pour apprendre cette formule.");
    return;
  }
  state.skillPoints -= SPELL_LEARNING_COST;
  state.learnedSpells.push(spell.code);
  state.lastMessage = `${spell.name} apprise.`;
  render();
}

function renderMagic() {
  elements.magic.replaceChildren();
  const isSorcerer = state.classMode === "sorcerer";
  elements.magic.hidden = !isSorcerer;
  if (!isSorcerer) return;

  elements.magic.append(
    makeElement("h2", "", "Formules magiques"),
    makeElement("p", "magic-cost", `Endurance disponible : ${state.stats.endurance}`),
    makeElement("p", "magic-cost", `Points de compétence : ${state.skillPoints} · 1 point pour apprendre une formule`)
  );
  const learnedSpells = (game.spells || []).filter(spell => state.learnedSpells.includes(spell.code));
  if (learnedSpells.length === 0) {
    elements.magic.append(makeElement("p", "", "Aucune formule connue."));
    return;
  }
  const list = makeElement("ul", "spell-list");
  for (const spell of learnedSpells) {
    const item = makeElement("li", "spell-card");
    const details = makeElement("div", "spell-details");
    details.append(
      makeElement("strong", "", `${spell.code} — ${spell.name}`),
      makeElement("span", "", `${spell.cost} END${spell.requiredItem ? ` · ${spell.requiredItem}` : ""}`),
      makeElement("span", "spell-description", spell.description || "")
    );
    const button = makeElement("button", "button", "Lancer");
    button.type = "button";
    button.disabled = state.stats.endurance < spell.cost ||
      Boolean(spell.requiredItem && !state.inventory.includes(spell.requiredItem)) ||
      Boolean(["damage", "skill"].includes(spell.effect?.type) && !state.combat) ||
      Boolean(state.combat && (state.combat.result || state.combat.pendingLuck));
    button.addEventListener("click", () => castSpell(spell));
    item.append(details, button);
    list.append(item);
  }
  elements.magic.append(list);
}

function renderMeal(page) {
  if (!page.allowMeal) return;
  const button = makeElement("button", "button meal-button", `Prendre un repas (${state.provisions} restant${state.provisions === 1 ? "" : "s"})`);
  button.type = "button";
  button.disabled = state.provisions <= 0;
  button.addEventListener("click", () => {
    if (state.provisions <= 0) return;
    state.provisions -= 1;
    state.stats.endurance = Math.min(
      state.maxStats.endurance,
      state.stats.endurance + Number(page.mealRestore || 0)
    );
    state.lastMessage = `Tu prends un repas et récupères ${Number(page.mealRestore || 0)} points d'Endurance.`;
    render();
  });
  elements.page.append(button);
}

function render() {
  clearError();
  elements.loading.hidden = true;
  elements.appError.hidden = true;
  elements.setup.hidden = state.setupComplete;
  elements.reader.hidden = !state.setupComplete;
  elements.openMenu.hidden = !state.setupComplete;
  elements.openMap.hidden = !state.setupComplete || !game.map;
  if (!state.setupComplete) return;
  const page = game.pages[state.pageId];
  if (!page) {
    showError(`La page ${state.pageId} n'existe pas.`);
    return;
  }

  elements.title.textContent = game.title;
  elements.page.replaceChildren(makeElement("h1", "", page.title || `Page ${state.pageId}`));
  if (page.category) {
    const categories = {
      exploration: "Exploration",
      rencontre: "Rencontre",
      decision: "Décision",
      combat: "Combat",
      fin: "Fin"
    };
    elements.page.append(makeElement("p", "page-category", categories[page.category] || page.category));
  }
  renderClock();
  if (state.lastMessage) {
    elements.page.append(makeElement("p", "spell-result", state.lastMessage));
    state.lastMessage = null;
  }
  if (page.illustration) {
    const image = document.createElement("img");
    image.className = "illustration";
    image.src = page.illustration;
    image.alt = page.illustrationAlt || "";
    image.addEventListener("error", () => {
      showError(`Illustration introuvable : ${page.illustration}`);
      image.remove();
    }, { once: true });
    elements.page.append(image);
  }
  if (page.text) elements.page.append(makeElement("p", "page-text", page.text));
  for (const extra of page.texts || []) {
    if (checkRequirement(extra.requires).allowed) {
      elements.page.append(makeElement("p", "page-text", extra.text));
    }
  }
  renderMeal(page);

  elements.combat.hidden = true;
  elements.combat.replaceChildren();
  if (page.type === "combat") renderCombat(page);
  if (page.ending) {
    elements.page.append(makeElement("p", "ending-label", "Fin de l’histoire"));
    const replay = makeElement("button", "button button-primary replay-button", "Rejouer cette histoire");
    replay.type = "button";
    replay.addEventListener("click", startNewAdventure);
    elements.page.append(replay);
  } else if (page.type !== "combat") {
    renderChoices(page);
  }

  elements.back.hidden = game.rules?.allowBack === false;
  elements.back.disabled = state.history.length === 0;
  renderMagic();
  if (elements.menu.open) renderMenu(activeMenuView);
  saveState();
}

function startNewAdventure() {
  if (elements.menu.open) elements.menu.close();
  state = newGameState();
  resetCharacterSetup();
  try {
    localStorage.removeItem(storageKey);
  } catch (error) {
    elements.setupMessage.textContent = `La sauvegarde précédente n'a pas pu être effacée : ${error.message}`;
    elements.setupMessage.hidden = false;
  }
  document.querySelector('[data-menu-view="spells"]').hidden = true;
  render();
  window.scrollTo({ top: 0 });
  elements.playerName.focus();
}

async function start() {
  elements.retry.addEventListener("click", () => window.location.reload());
  if (requestedScenario) {
    elements.brand.href = "../histoires/";
    elements.brand.textContent = "Histoires";
    elements.brand.setAttribute("aria-label", "Retour au catalogue des histoires");
  }
  try {
    let dataUrl = DATA_URL;
    if (requestedScenario) {
      const scenarioUrl = new URL(requestedScenario, window.location.href);
      if (scenarioUrl.origin !== window.location.origin) {
        throw new Error("Le scénario doit être servi depuis le même site que le moteur.");
      }
      dataUrl = scenarioUrl.href;
    }

    const response = await fetch(dataUrl);
    if (!response.ok) throw new Error(`Chargement du scénario impossible (${response.status}).`);
    if (!(response.headers.get("content-type") || "").includes("application/json")) {
      throw new Error("Le scénario demandé est introuvable ou ne contient pas de JSON valide.");
    }
    game = await response.json();
    validateGame(game);
    storageKey = `livre-jeu:v2:${game.id || game.title}`;
    state = loadState();
    const sorcererAllowed = getCharacterRules().allowSorcerer;
    elements.classOptions.hidden = !sorcererAllowed;
    elements.setupIntro.textContent = sorcererAllowed
      ? "Choisis ton profil. Les caractéristiques seront déterminées par les dés."
      : "Les caractéristiques de ton personnage seront déterminées par les dés.";
    elements.playerName.value = game.player.name || "Aventurier";
    renderSpellSelection();
    elements.form.addEventListener("change", event => {
      if (event.target.name === "classMode") toggleSpellSelection();
    });
    elements.form.addEventListener("submit", createCharacter);
    toggleSpellSelection();
    const sorcererOption = elements.form.querySelector('input[value="sorcerer"]').closest("label");
    sorcererOption.hidden = !getCharacterRules().allowSorcerer;
    const spellTab = document.querySelector('[data-menu-view="spells"]');
    spellTab.hidden = state.classMode !== "sorcerer";
    elements.openMenu.addEventListener("click", () => {
      renderMenu(activeMenuView);
      elements.menu.showModal();
    });
    elements.openMap.addEventListener("click", () => {
      renderMenu("map");
      elements.menu.showModal();
    });
    elements.closeMenu.addEventListener("click", () => elements.menu.close());
    elements.menu.addEventListener("click", event => {
      if (event.target === elements.menu) elements.menu.close();
    });
    elements.menu.addEventListener("keydown", event => {
      if (event.key === "Escape") {
        event.preventDefault();
        elements.menu.close();
      }
    });
    for (const tab of elements.menuTabs) {
      tab.addEventListener("click", () => renderMenu(tab.dataset.menuView));
    }
    elements.back.addEventListener("click", () => {
      if (state.history.length === 0) return;
      state.pageId = state.history.pop();
      state.combat = null;
      render();
    });
    const confirmRestart = () => {
      if (!window.confirm("Effacer la progression et recommencer ?")) return;
      startNewAdventure();
    };
    elements.menuRestart.addEventListener("click", confirmRestart);
    render();
  } catch (error) {
    elements.loading.hidden = true;
    elements.setup.hidden = true;
    elements.reader.hidden = true;
    elements.openMenu.hidden = true;
    elements.openMap.hidden = true;
    elements.appErrorMessage.textContent = error.message;
    elements.appError.hidden = false;
  }
}

start();
