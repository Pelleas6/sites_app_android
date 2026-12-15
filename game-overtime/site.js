"use strict";

const filmChapters = document.getElementById("film-chapters");
const filmEnd = document.getElementById("film-end");
const chapterButtons = Array.from(filmChapters.querySelectorAll("button"));

function setFilmChapter(time) {
  const chapter = chapterButtons.slice().reverse().find((button) => time >= Number(button.dataset.start)) || chapterButtons[0];
  if (mediaDialog.dataset.phase === chapter.dataset.phase) return;
  mediaDialog.dataset.phase = chapter.dataset.phase;
  for (const button of chapterButtons) {
    if (button === chapter) button.setAttribute("aria-current", "true");
    else button.removeAttribute("aria-current");
  }
}

function prepareFilm(video) {
  video.controls = true;
  video.playsInline = true;
  video.poster = "assets/intro-demarrage.webp";
  video.setAttribute("aria-label", "Présentation de Game OverTime, du démarrage à la partie de boxe");
  const track = document.createElement("track");
  track.kind = "captions";
  track.label = "Description des images";
  track.srclang = "fr";
  track.src = "assets/intro-demo-fr.vtt?v=2";
  video.append(track);
  setFilmChapter(0);
  const sync = () => { if (video.isConnected) setFilmChapter(video.currentTime); };
  function showActions(ended) {
    if (!video.isConnected) return;
    filmEnd.hidden = !ended;
    filmChapters.hidden = ended;
  }
  video.addEventListener("ended", () => showActions(true));
  video.addEventListener("play", () => showActions(false));
  video.addEventListener("seeking", () => {
    showActions(false);
    sync();
  });
  video.addEventListener("timeupdate", sync);
  if (video.requestVideoFrameCallback) {
    const followFrame = (_, frame) => {
      if (!video.isConnected) return;
      setFilmChapter(frame.mediaTime);
      video.requestVideoFrameCallback(followFrame);
    };
    video.requestVideoFrameCallback(followFrame);
  }
}

filmChapters.addEventListener("click", (event) => {
  const button = event.target.closest("button[data-start]");
  const video = mediaContent.querySelector("video");
  if (!button || !video) return;
  video.currentTime = Number(button.dataset.start);
  video.play().catch(() => {});
});


const videoError = document.getElementById("video-error");
document.addEventListener("click", (event) => {
  const link = event.target.closest("a[data-film]");
  if (!link || !mediaDialog.showModal || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  event.preventDefault();
  document.getElementById("media-title").textContent = "Game OverTime · Démo 55 s";
  const video = document.createElement("video");
  mediaDialog.classList.add("film-dialog");
  filmChapters.hidden = false;
  prepareFilm(video);
  video.addEventListener("error", () => {
    if (!video.isConnected) return;
    videoError.hidden = false;
    filmChapters.hidden = true;
    video.hidden = true;
  });
  video.src = link.href;
  mediaContent.replaceChildren(video);
  mediaDialog.showModal();
  video.play().catch(() => {});
});
mediaDialog.addEventListener("close", () => {
  delete mediaDialog.dataset.phase;
  mediaDialog.classList.remove("film-dialog");
  filmChapters.hidden = true;
  filmEnd.hidden = true;
  videoError.hidden = true;
});
