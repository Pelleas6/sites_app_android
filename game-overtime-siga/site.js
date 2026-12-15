"use strict";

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
      feedback.textContent = "Adresse copiée.";
    } catch {
      feedback.textContent = "Sélectionne l’adresse ci-dessus pour la copier.";
    }
  });
}
