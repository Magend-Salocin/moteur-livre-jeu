"use strict";

async function loadStories() {
  const list = document.getElementById("story-list");
  const error = document.getElementById("catalog-error");

  try {
    const response = await fetch("index.json");
    if (!response.ok) throw new Error(`Impossible de charger la bibliothèque (${response.status}).`);
    const catalog = await response.json();

    for (const story of catalog.histories || []) {
      const card = document.createElement("article");
      card.className = "story-card";
      const title = document.createElement("h2");
      title.textContent = story.title || story.id;
      const status = document.createElement("p");
      status.textContent = story.status || "Prête à jouer";
      const link = document.createElement("a");
      link.className = "button button-primary";
      link.href = `../moteur/index.html?scenario=${encodeURIComponent(`../histoires/${story.path}`)}`;
      link.textContent = "Jouer cette histoire";
      card.append(title, status, link);
      list.append(card);
    }

    if (list.childElementCount === 0) {
      const empty = document.createElement("p");
      empty.textContent = "Aucune histoire n'est encore répertoriée.";
      list.append(empty);
    }
  } catch (loadError) {
    error.textContent = loadError.message;
    error.hidden = false;
  }
}

loadStories();
