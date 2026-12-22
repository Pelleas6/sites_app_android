"use strict";
const uiText = window.gameLanguage?.text ?? (fr => fr);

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
  document.dispatchEvent(new CustomEvent("console-show", {detail: card.dataset.system}));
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
  let inView = !("IntersectionObserver" in window);
  let pressing = false;
  let timer;
  const interval = 7000;

  // Un seul délai, réinitialisé après chaque navigation ou reprise.
  function canAdvance() {
    return !matchMedia('(prefers-reduced-motion: reduce)').matches && inView && !pressing && !document.hidden &&
      !slides[current].hasAttribute("data-clip-paused") &&
      !document.querySelector("dialog[open]") && !carousel.querySelector(":focus-visible");
  }

  function schedule() {
    clearTimeout(timer);
    if (!canAdvance()) return;
    timer = setTimeout(() => {
      if (canAdvance()) showFeature(current + 1);
    }, interval);
  }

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
    const previous = current;
    current = (index + slides.length) % slides.length;
    if (previous !== current) {
      const from = tabs[previous].getBoundingClientRect();
      const to = tabs[current].getBoundingClientRect();
      const sameRow = Math.abs(from.top - to.top) < 1;
      const forward = index > previous;
      const wrap = forward && current === 0;
      const dx = sameRow && !wrap ? from.left - to.left : (forward ? -16 : 16);
      tabs[current].style.setProperty("--tab-dx", dx + "px");
      tabs[current].style.setProperty("--tab-scale", String(to.width && sameRow && !wrap ? from.width / to.width : 1));
      carousel.style.setProperty("--slide-x", forward ? "-9%" : "9%");
    }
    slides.forEach((slide, position) => {
      const selected = position === current;
      slide.hidden = !selected;
      slide.toggleAttribute("inert", !selected);
      tabs[position].tabIndex = selected ? 0 : -1;
      tabs[position].setAttribute("aria-selected", String(selected));
    });
    const tab = tabs[current];
    if (picker.scrollWidth > picker.clientWidth) {
      const offset = tab.getBoundingClientRect().left - picker.getBoundingClientRect().left;
      if (offset < 0 || offset + tab.offsetWidth > picker.clientWidth)
        picker.scrollLeft += offset + (tab.offsetWidth - picker.clientWidth) / 2;
    }
    status.textContent = announce ? slides[current].dataset.label + ", " + (current + 1) + uiText(" sur ", " of ") + slides.length : "";
    schedule();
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
    if (event.isPrimary) {
      pressing = true;
      clearTimeout(timer);
    }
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
  function release(event) {
    if (!pressing || !event.isPrimary) return;
    pressing = false;
    swipeStart = null;
    schedule();
  }
  window.addEventListener("pointerup", release);
  window.addEventListener("pointercancel", release);
  carousel.addEventListener("focusin", schedule);
  carousel.addEventListener("focusout", () => queueMicrotask(schedule));
  document.addEventListener("visibilitychange", () => {
    pressing = false;
    swipeStart = null;
    schedule();
  });
  window.addEventListener("pageshow", schedule);
  const changes = new MutationObserver(schedule);
  slides.forEach(slide => changes.observe(slide, {attributes:true, attributeFilter:["data-clip-paused"]}));
  document.querySelectorAll("dialog").forEach(dialog => {
    changes.observe(dialog, {attributes:true, attributeFilter:["open"]});
  });

  carousel.classList.add("is-ready");
  function translateTabs() {
    carousel.closest("section").setAttribute("aria-roledescription", uiText("carrousel", "carousel"));
    tabs.forEach((tab, i) => { tab.textContent = slides[i].dataset.label; });
    showFeature(current);
  }
  translateTabs();
  document.addEventListener("game-language", translateTabs);
  picker.hidden = false;
  arrows.hidden = false;
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(entries => {
      inView = entries[entries.length - 1].isIntersecting;
      schedule();
    }, {rootMargin:"-64px 0px 0px 0px"}).observe(picker);
  }
}
document.querySelectorAll(".play-carousel").forEach(setupPlayCarousel);

const guideImage = document.getElementById("guide-picture");
const guideArt = document.getElementById("guide-art");
const guides = Array.from(document.querySelectorAll(".guide-entry"));
guides.forEach((guide) => {
  guide.addEventListener("toggle", () => {
    if (!guide.open) {
      if (!guides.some((item) => item.open)) guide.open = true;
      return;
    }
    for (const other of guides) if (other !== guide) other.open = false;
    showGuide(guide);
  });
});
function showGuide(guide) {
  // La vignette et son agrandissement partagent le même dessin en FR et EN.
  // Seul le lien dans le texte ouvre la capture localisée de l’application.
  const {art, artAlt} = guide.dataset;
  const title = guide.querySelector("summary span").textContent.trim();
  if (guideImage.getAttribute("src") !== art) guideImage.src = art;
  guideImage.alt = artAlt;
  guideArt.href = art;
  guideArt.dataset.lightbox = title;
  guideArt.setAttribute("aria-label", uiText("Agrandir l’illustration « " + title + " »", "Enlarge illustration · " + title));
}
function currentGuide() { showGuide(guides.find(guide => guide.open) || guides[0]); }
currentGuide();
document.addEventListener("game-language", currentGuide);

// Lookup across both editions, without requesting another page until the visitor
// follows a link. Only a known console id can leave the search field.
const normalize = (s) => s.trim().toLowerCase().normalize("NFD")
  .replace(/[\u0300-\u036f]/g, "").replace(/[\s_-]+/g, "");
const catalogue = [
  // id, name, other names and abbreviations, file extensions
  ["n64", "Nintendo 64", ["64"], ["z64", "v64", "n64"]],
  ["gcm", "GameCube", ["GC", "NGC", "Nintendo GameCube"], ["gcm", "iso"]],
  ["nes", "NES", ["Famicom", "Nintendo NES", "Nintendo Entertainment System"], ["nes"]],
  ["sfc", "Super NES", ["SNES", "Super Nintendo", "Super Nintendo Entertainment System", "Super Famicom"], ["sfc", "smc"]],
  ["gb", "Game Boy", ["Nintendo Game Boy"], ["gb"]],
  ["gbc", "Game Boy Color", ["Game Boy Colour", "Nintendo Game Boy Color"], ["gbc"]],
  ["gba", "Game Boy Advance", ["Nintendo Game Boy Advance"], ["gba"]],
  ["nds", "Nintendo DS", ["DS"], ["nds"]],
  ["sms", "Master System", ["MS", "Sega Master System"], ["sms"]],
  ["md", "Mega Drive", ["Genesis", "Sega Genesis", "Sega Mega Drive"], ["md", "gen", "smd", "bin"]],
  ["gg", "Game Gear", ["Sega Game Gear"], ["gg"]],
  ["sat", "Saturn", ["Sega Saturn"], ["iso", "cue", "chd"]],
  ["dc", "Dreamcast", ["Sega Dreamcast"], ["gdi", "cdi", "cue", "chd"]]
].map(([id, name, aliases, formats]) => ({
  id, name, formats, keys: [id, name, ...aliases].map(normalize),
  card: consoles.find(card => card.dataset.system === id)
}));
function findSystems(q) {
  // An exact name or acronym always wins. NES must never match Genesis or SNES.
  const exact = catalogue.filter(system => system.keys.includes(q));
  if (exact.length) return exact;
  const dot = q.lastIndexOf(".");
  const format = q.slice(dot + 1);
  const files = catalogue.filter(system => system.formats.includes(format));
  if (files.length) return files;
  if (dot >= 0) return dot === 0 && format ?
    catalogue.filter(system => system.formats.some(ext => ext.startsWith(format))) : [];
  return catalogue.filter(system => system.keys.some(key => key.startsWith(q)));
}
const finder = document.getElementById("finder");
const field = document.getElementById("filter");
const reset = finder.querySelector("button");
const matches = document.getElementById("matches");
const otherEdition = document.querySelector(".other-edition");
const otherPage = otherEdition.querySelector("a");
const otherCount = catalogue.length - consoles.length;
function filterConsoles() {
  const q = normalize(field.value);
  const results = q ? findSystems(q) : catalogue;
  const here = results.filter(system => system.card);
  const elsewhere = results.filter(system => !system.card);
  reset.hidden = !field.value;
  for (const card of consoles) card.hidden = !here.some(system => system.card === card);
  matches.replaceChildren();
  document.dispatchEvent(new CustomEvent("console-filter", {detail: q && here.length === 1 && !elsewhere.length ? here[0].id : null}));
  otherEdition.hidden = false;
  if (!q) return;
  if (!results.length) {
    matches.textContent = uiText("Aucune correspondance. Vérifie le nom de la console ou l’extension du fichier.", "No matches. Check the console name or file extension.");
    return;
  }
  if (here.length) matches.append(here.length === 1 ? uiText("1 console trouvée", "1 console found") : here.length + uiText(" consoles trouvées", " consoles found"));
  if (!elsewhere.length) return;
  otherEdition.hidden = true;
  const notice = document.createElement("span");
  notice.className = "console-transfer";
  notice.append(uiText(elsewhere.length === 1 ?
    "La " + elsewhere[0].name + " fait partie des " + otherCount + " consoles." :
    "Dans l’édition " + otherCount + " consoles",
    elsewhere.length === 1 ? elsewhere[0].name + " is in the " + otherCount + "-console edition." :
    "In the " + otherCount + "-console edition"));
  for (const system of elsewhere) {
    const link = document.createElement("a");
    const url = new URL(otherPage.href);
    url.searchParams.set("console", system.id);
    link.href = window.ovnisAudience?.edition(url.href) ?? url.href;
    link.textContent = uiText("Voir la ", "View ") + system.name;
    notice.append(link);
  }
  matches.append(notice);
}
const requestedId = new URLSearchParams(location.search).get("console");
const selected = catalogue.find(system => system.card && system.id === requestedId);
if (selected) field.value = selected.name;
finder.hidden = false;
field.addEventListener("input", filterConsoles);
reset.addEventListener("click", () => { field.value = ""; filterConsoles(); field.focus(); });
window.addEventListener("pageshow", filterConsoles);
document.addEventListener("game-language", filterConsoles);
filterConsoles();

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
  item.alt = link === guideArt ? guideImage.alt : title;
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
