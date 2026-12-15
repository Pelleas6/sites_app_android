"use strict";

const softMenu = document.querySelector(".mobile-nav");
document.addEventListener("click", (event) => {
  if (softMenu.open && (!softMenu.contains(event.target) || event.target.closest("nav a"))) {
    softMenu.open = false;
  }
});
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && softMenu.open) {
    softMenu.open = false;
    softMenu.querySelector("summary").focus();
  }
});

const consoles = Array.from(document.querySelectorAll(".console-card"));
const consoleDialog = document.getElementById("console-dialog");
let consoleIndex = 0;

function showConsole(index) {
  const card = consoles[index];
  consoleIndex = index;
  consoleDialog.className = "modal hardware-dialog " + card.classList[1];
  document.getElementById("detail-image").src = card.querySelector(".console-art img").src;
  document.getElementById("detail-family").textContent = card.querySelector(".console-family").textContent;
  document.getElementById("console-title").textContent = card.querySelector("strong").textContent;
  const data = card.querySelector(".hardware-data");
  document.getElementById("detail-copy").replaceChildren(...Array.from(data.children, (child) => child.cloneNode(true)));
  document.getElementById("next-console").hidden = consoles.filter(item => !item.hidden).length < 2;
  if (!consoleDialog.open) consoleDialog.showModal();
  consoleDialog.scrollTop = 0;
}

consoles.forEach((card, index) => {
  const trigger = card.querySelector("summary");
  if (!consoleDialog.showModal) return;
  trigger.setAttribute("aria-haspopup", "dialog");
  trigger.addEventListener("click", (event) => {
    event.preventDefault();
    showConsole(index);
  });
});
document.getElementById("next-console").addEventListener("click", () => {
  let next = (consoleIndex + 1) % consoles.length;
  while (consoles[next].hidden && next !== consoleIndex) next = (next + 1) % consoles.length;
  showConsole(next);
  const title = document.getElementById("console-title");
  title.setAttribute("tabindex","-1");
  title.focus({preventScroll: true});
});

function setupPlayCarousel(carousel) {
  const slides = Array.from(carousel.querySelectorAll(".feature-slide"));
  const picker = carousel.querySelector(".feature-picker");
  const arrows = carousel.querySelector(".feature-arrows");
  const status = carousel.querySelector(".feature-status");
  let current = 0;
  let swipeStart = null;

  const tabs = slides.map((slide, index) => {
    const tab = document.createElement("button");
    tab.type = "button";
    tab.id = slide.id + "-tab";
    tab.textContent = slide.dataset.label;
    tab.setAttribute("role", "tab");
    tab.setAttribute("aria-controls", slide.id);
    slide.setAttribute("role", "tabpanel");
    slide.setAttribute("aria-labelledby", tab.id);
    tab.addEventListener("click", () => showFeature(index));
    picker.append(tab);
    return tab;
  });

  function showFeature(index, announce = false) {
    current = (index + slides.length) % slides.length;
    slides.forEach((slide, position) => {
      const selected = position === current;
      slide.hidden = !selected;
      tabs[position].tabIndex = selected ? 0 : -1;
      tabs[position].setAttribute("aria-selected", String(selected));
    });
    const tab = tabs[current];
    if (picker.scrollWidth > picker.clientWidth) {
      const offset = tab.getBoundingClientRect().left - picker.getBoundingClientRect().left;
      if (offset < 0 || offset + tab.offsetWidth > picker.clientWidth)
        picker.scrollLeft += offset + (tab.offsetWidth - picker.clientWidth) / 2;
    }
    status.textContent = announce ? slides[current].dataset.label + ", " + (current + 1) + " sur " + slides.length : "";
  }

  picker.addEventListener("keydown", (event) => {
    const destinations = { ArrowLeft: current - 1, ArrowRight: current + 1, Home: 0, End: slides.length - 1 };
    if (!Object.prototype.hasOwnProperty.call(destinations, event.key)) return;
    event.preventDefault();
    showFeature(destinations[event.key]);
    tabs[current].focus({preventScroll: true});
  });
  arrows.querySelector(".feature-prev").addEventListener("click", () => showFeature(current - 1, true));
  arrows.querySelector(".feature-next").addEventListener("click", () => showFeature(current + 1, true));

  carousel.addEventListener("pointerdown", (event) => {
    swipeStart = null;
    if (event.pointerType === "mouse" || !event.isPrimary || !event.target.closest(".feature-slide") || event.target.closest("a")) return;
    swipeStart = { id: event.pointerId, x: event.clientX, y: event.clientY };
  });
  carousel.addEventListener("pointerup", (event) => {
    if (!swipeStart || event.pointerId !== swipeStart.id) return;
    const dx = event.clientX - swipeStart.x;
    const dy = event.clientY - swipeStart.y;
    swipeStart = null;
    if (Math.abs(dx) >= 40 && Math.abs(dx) > 1.4 * Math.abs(dy)) showFeature(current + (dx < 0 ? 1 : -1), true);
  });
  carousel.addEventListener("pointercancel", () => { swipeStart = null; });

  showFeature(0);
  carousel.classList.add("is-ready");
  carousel.closest("section").setAttribute("aria-roledescription", "carrousel");
  picker.hidden = false;
  arrows.hidden = false;
}
document.querySelectorAll(".play-carousel").forEach(setupPlayCarousel);

const guideImage = document.getElementById("guide-picture");
const guideArt = document.getElementById("guide-art");
const guideAlts = {
  importer: "Des cartouches dans un coffret.",
  consoles: "Les consoles disponibles dans l’application.",
  commandes: "L’éditeur de commandes de la Mega Drive.",
  jaquettes: "Trois jaquettes illustrées.",
  reprendre: "Une cartouche violette flotte au-dessus d’un point de sauvegarde doré."
};
const guides = Array.from(document.querySelectorAll(".guide-entry"));
guides.forEach((guide) => {
  guide.addEventListener("toggle", () => {
    if (!guide.open) {
      if (!guides.some((item) => item.open)) guide.open = true;
      return;
    }
    for (const other of guides) if (other !== guide) other.open = false;
    const key = guide.dataset.guide;
    const link = guide.querySelector(".guide-text a");
    guideImage.src = guide.dataset.art;
    guideImage.alt = guideAlts[key];
    guideArt.href = link.href;
    guideArt.dataset.lightbox = link.dataset.lightbox;
    guideArt.setAttribute("aria-label", "Agrandir « " + link.dataset.lightbox + " »");
  });
});


// Match only a console name, a familiar abbreviation or a supported extension.
// No file access, server request or storage is needed.
const aliases = {
  n64: "nintendo64", sfc: "snes super nintendo super famicom", gcm: "gc game cube",
  gb: "gameboy", gbc: "gameboycolor", gba: "gameboyadvance", nds: "ds",
  sms: "sega master system", md: "sega genesis megadrive", gg: "sega gamegear",
  sat: "sega saturn", dc: "sega dreamcast"
};
const normalize = (s) => s.trim().toLowerCase().normalize("NFD")
  .replace(/[\u0300-\u036f]/g, "").replace(/[\s_-]+/g, "");
const searchData = consoles.map(card => {
  const id = card.dataset.system;
  const keys = [id, card.querySelector("strong").textContent, aliases[id] || ""];
  const extensions = Array.from(card.querySelectorAll("code"), node => node.textContent.split(" ")[0].toLowerCase());
  return { card, keys: keys.map(normalize), extensions };
});
const finder = document.getElementById("finder");
const field = document.getElementById("filter");
const reset = finder.querySelector("button");
const matches = document.getElementById("matches");
function filterConsoles() {
  const q = normalize(field.value);
  reset.hidden = !field.value;
  let count = 0;
  for (const {card, keys, extensions} of searchData) {
    const visible = keys.some(key => key.includes(q)) ||
      extensions.some(ext => q.startsWith(".") ? ext.startsWith(q) : ext === "." + q);
    card.hidden = !visible;
    if (visible) count++;
  }
  matches.textContent = !q ? "" : !count ? "Aucune correspondance. Vérifie le nom de la console ou l’extension du fichier." :
    count === 1 ? "1 console trouvée" : count + " consoles trouvées";
}
finder.hidden = false;
field.addEventListener("input", filterConsoles);
reset.addEventListener("click", () => { field.value = ""; filterConsoles(); field.focus(); });
window.addEventListener("pageshow", filterConsoles);

function revealQuestion() {
  const target = document.getElementById(location.hash.slice(1));
  if (target && target.matches(".questions details")) target.open = true;
}
window.addEventListener("hashchange", revealQuestion);
document.querySelectorAll("[data-help], .starter-link").forEach(link => link.addEventListener("click", () => {
  document.getElementById(link.hash.slice(1)).open = true;
}));
revealQuestion();

const mediaDialog = document.getElementById("media-dialog");
const mediaContent = document.getElementById("media-content");
document.addEventListener("click", (event) => {
  const link = event.target.closest("a[data-lightbox]");
  if (!link || !mediaDialog.showModal || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  event.preventDefault();
  const title = link.dataset.lightbox;
  document.getElementById("media-title").textContent = title;
  const item = document.createElement("img");
  item.alt = title;
  item.src = link.href;
  mediaContent.replaceChildren(item);
  mediaDialog.showModal();
});
mediaDialog.addEventListener("close", () => {
  const video = mediaContent.querySelector("video");
  if (video) {
    video.pause();
    video.remove();
    video.removeAttribute("src");
    video.load();
  }
  mediaContent.replaceChildren();
});
for (const dialog of document.querySelectorAll("dialog")) {
  for (const closer of dialog.querySelectorAll("[data-dismiss]")) {
    closer.addEventListener("click", () => dialog.close());
  }
  dialog.addEventListener("click", (event) => {
    if (event.target !== dialog) return;
    const rect = dialog.getBoundingClientRect();
    if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) dialog.close();
  });
}
