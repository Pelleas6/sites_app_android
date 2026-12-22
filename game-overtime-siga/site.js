"use strict";
const filmText = window.gameLanguage?.text ?? (fr => fr);

const invite = document.getElementById("invitation");
const copy = document.getElementById("copy-email");
const feedback = invite.querySelector(".copy-feedback");
const email = invite.querySelector(".address strong").textContent;
for (const link of document.querySelectorAll("[data-request]")) {
  // A mailto: link stays functional when JS or <dialog> is unavailable.
  if (!invite.showModal) continue;
  link.addEventListener("click", event => {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    feedback.textContent = "";
    invite.showModal();
  });
}
if (navigator.clipboard && navigator.clipboard.writeText) {
  copy.hidden = false;
  copy.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(email);
      feedback.textContent = filmText("Adresse copiée.", "Email address copied.");
    } catch {
      feedback.textContent = filmText("Sélectionne l’adresse ci-dessus pour la copier.", "Select the email address above to copy it.");
    }
  });
}

(() => {
  const preview = document.getElementById("extrait");
  const loopButton = document.querySelector(".loop-switch");
  const bounds = preview.getBoundingClientRect();
  let visible = !("IntersectionObserver" in window) || (bounds.bottom > 0 && bounds.top < window.innerHeight);
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  let pausedByUser = motion.matches || !!navigator.connection?.saveData;
  motion.addEventListener?.('change', e => {
    if (e.matches) { pausedByUser = true; syncLoop(); }
  });
  let failed = false;

  function label(button, value) {
    button.setAttribute("aria-label", value);
    button.title = value;
  }

  function paintLoop() {
    loopButton.classList.toggle("playing", !preview.paused);
    label(loopButton, preview.paused ? filmText("Lire l’aperçu animé", "Play animated preview") : filmText("Mettre l’aperçu en pause", "Pause animated preview"));
  }

  function syncLoop() {
    // Une interruption du navigateur ne doit pas mémoriser une pause manuelle.
    preview.autoplay = visible && !pausedByUser && !failed && !document.hidden && !document.querySelector("dialog[open]");
    if (!preview.autoplay) {
      preview.pause();
      return;
    }
    preview.muted = true;
    if (preview.paused) preview.play().catch(paintLoop);
  }

  loopButton.hidden = false;
  document.addEventListener("game-language", paintLoop);
  preview.addEventListener("play", paintLoop);
  preview.addEventListener("pause", paintLoop);
  preview.addEventListener("error", () => {
    failed = true;
    loopButton.hidden = true;
    preview.removeAttribute("src");
    preview.load();
  }, {once: true});
  loopButton.addEventListener("click", () => {
    pausedByUser = !preview.paused;
    syncLoop();
  });
  document.addEventListener("visibilitychange", syncLoop);
  window.addEventListener("pageshow", syncLoop);
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      syncLoop();
    }).observe(preview);
  }
  const dialogs = new MutationObserver(syncLoop);
  document.querySelectorAll("dialog").forEach(d => dialogs.observe(d, { attributes: true, attributeFilter: ["open"] }));
  paintLoop();
  syncLoop();

  const chapters = document.getElementById("film-chapters");
  const buttons = Array.from(chapters.querySelectorAll("button"));
  const stage = document.getElementById("film-stage");
  const bar = document.getElementById("film-bar");
  const toggle = document.getElementById("film-toggle");
  const sound = document.getElementById("film-volume");
  const screen = document.getElementById("film-screen");
  const position = document.getElementById("film-seek");
  const time = document.getElementById("film-time");
  const error = document.getElementById("video-error");
  const timeline = buttons.flatMap(button =>
    [button.dataset.start, button.dataset.resume].filter(Boolean).map(at => ({at: Number(at), button}))
  ).sort((a, b) => a.at - b.at);
  const duration = Number(position.max);
  let video = null;

  function syncControls() {
    if (!video) return;
    const t = video.currentTime;
    const active = timeline.filter(cue => cue.at <= t).pop().button;
    buttons.forEach(b => {
      if (b === active) b.setAttribute("aria-current", "true");
      else b.removeAttribute("aria-current");
    });
    time.textContent = "0:" + String(Math.floor(t)).padStart(2, "0");
    position.value = t;
    position.setAttribute("aria-valuetext", Math.floor(t) + filmText(" secondes sur ", " seconds of ") + duration);
    toggle.classList.toggle("playing", !video.paused);
    label(toggle, video.ended ? filmText("Revoir la démo", "Replay demo") : video.paused ? filmText("Lire la démo", "Play demo") : filmText("Mettre la démo en pause", "Pause demo"));
    sound.classList.toggle("muted", video.muted);
    label(sound, video.muted ? filmText("Activer le son", "Unmute") : filmText("Couper le son", "Mute"));
    const enlarged = document.fullscreenElement === stage || mediaDialog.classList.contains("expanded");
    screen.classList.toggle("is-large", enlarged);
    label(screen, enlarged ? filmText("Quitter le plein écran", "Exit full screen") : filmText("Passer en plein écran", "Enter full screen"));
  }

  function playFilm() {
    if (!video) return;
    video.play().catch(syncControls);
  }

  function toggleFilm() {
    if (!video) return;
    if (video.paused) playFilm();
    else video.pause();
  }

  toggle.addEventListener("click", toggleFilm);
  position.addEventListener("input", () => {
    if (video) video.currentTime = position.valueAsNumber;
  });
  sound.addEventListener("click", () => {
    if (video) video.muted = !video.muted;
  });
  function expandWindow(expanded) {
    mediaDialog.classList.toggle("expanded", expanded);
    syncControls();
  }
  screen.addEventListener("click", async () => {
    if (!video) return;
    if (mediaDialog.classList.contains("expanded")) {
      expandWindow(false);
      return;
    }
    const current = video;
    try {
      if (document.fullscreenElement === stage) await document.exitFullscreen();
      else if (stage.requestFullscreen && document.fullscreenEnabled) await stage.requestFullscreen();
      else if (current.webkitEnterFullscreen && current.readyState >= 1) current.webkitEnterFullscreen();
      else expandWindow(true);
    } catch {
      if (video === current && mediaDialog.open && document.fullscreenElement !== stage) expandWindow(true);
    }
  });
  mediaDialog.addEventListener("cancel", event => {
    if (mediaDialog.classList.contains("expanded")) {
      event.preventDefault();
      expandWindow(false);
      screen.focus();
    }
  });
  document.addEventListener("fullscreenchange", syncControls);
  chapters.addEventListener("click", event => {
    const button = event.target.closest("button[data-start]");
    if (button && video) {
      video.currentTime = Number(button.dataset.start);
      playFilm();
    }
  });
  mediaDialog.addEventListener("keydown", event => {
    if (!video || event.altKey || event.metaKey || event.ctrlKey || event.target === position) return;
    if (event.key === "ArrowRight" || event.key === "ArrowLeft") {
      event.preventDefault();
      video.currentTime = Math.max(0, Math.min(duration, video.currentTime + (event.key === "ArrowRight" ? 5 : -5)));
    }
    if (event.key === " " && !event.target.closest("button, a")) {
      event.preventDefault();
      toggleFilm();
    }
  });

  document.addEventListener("click", event => {
    const link = event.target.closest("a[data-film]");
    if (!link || !mediaDialog.showModal || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    document.getElementById("media-title").textContent = "Game OverTime · Pixel Rétro";
    const current = document.createElement("video");
    video = current;
    current.autoplay = current.playsInline = true;
    current.poster = filmText("assets/decouverte-pixel.webp", "assets/decouverte-pixel-en.webp");
    current.setAttribute("aria-label", filmText("Pixel Rétro en action sur Android", "Pixel Rétro in action on Android"));
    current.setAttribute("aria-describedby", "film-description");
    current.addEventListener("click", () => { if (!current.controls) toggleFilm(); });
    for (const type of ["play", "pause", "ended", "timeupdate", "seeking", "volumechange", "loadedmetadata"]) {
      current.addEventListener(type, syncControls);
    }
    current.addEventListener("error", () => {
      if (video !== current) return;
      expandWindow(false);
      error.hidden = false;
      bar.hidden = chapters.hidden = current.hidden = true;
    });
    mediaDialog.classList.add("film-dialog");
    mediaContent.replaceChildren(current);
    chapters.hidden = bar.hidden = false;
    current.src = link.href;
    syncControls();
    mediaDialog.showModal();
    current.play().catch(reason => {
      if (current !== video || !mediaDialog.open || reason.name !== "NotAllowedError") return;
      current.muted = true;
      playFilm();
    });
  });
  mediaDialog.addEventListener("close", () => {
    video = null;
    mediaDialog.classList.remove("film-dialog", "expanded");
    chapters.hidden = bar.hidden = error.hidden = true;
  });
})();
