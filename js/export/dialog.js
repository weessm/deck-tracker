"use strict";

let exportFormat = "portrait",
  exportState = null;

function syncFormats() {
  document
    .querySelectorAll(".format-choice")
    .forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.format === exportFormat)));
}

function updateExportPreview() {
  if (!exportState || !exportState.imgs) return;
  const deck = state.finished.find((d) => d.id === exportState.deckId);
  if (!deck) return;
  try {
    $("exportPreview").src = renderSharePng(deck, exportState.imgs, exportFormat, 1);
    $("exportPreview").classList.remove("hidden");
    $("exportPreparing").classList.add("hidden");
    $("exportDownload").disabled = false;
  } catch (e) {
    showToast(t("exportError"));
  }
}

async function openExport() {
  const deck = state.finished.find((d) => d.id === currentSummaryId);
  if (!deck) return;
  exportState = { deckId: deck.id, imgs: null };
  const mine = exportState;
  $("exportPreview").classList.add("hidden");
  $("exportPreparing").classList.remove("hidden");
  $("exportDownload").disabled = true;
  syncFormats();
  $("exportDialog").showModal();
  try {
    await document.fonts.ready;
    let deckImg = null;
    if (deck.image) {
      try {
        deckImg = await loadImg(deck.image);
      } catch (e) {}
    }
    let logo = null;
    try {
      logo = await loadImg(logoSrc(document.documentElement.dataset.theme === "light"));
    } catch (e) {}
    if (exportState !== mine) return;
    mine.imgs = { deck: deckImg, logo };
    updateExportPreview();
  } catch (e) {
    showToast(t("exportError"));
  }
}

function downloadExport() {
  if (!exportState || !exportState.imgs) return;
  const deck = state.finished.find((d) => d.id === exportState.deckId);
  if (!deck) return;
  try {
    const url = renderSharePng(deck, exportState.imgs, exportFormat, 2),
      a = document.createElement("a");
    const slug = (
      (familyDecks(deck).length > 1 ? `${deck.name}-v${deck.version}` : deck.name).trim() || "deck"
    )
      .replace(/[<>:"/\\|?*\u0000-\u001F]/g, "")
      .replace(/\s+/g, "-")
      .slice(0, 80);
    a.href = url;
    a.download = `${slug || "deck"}-${exportFormat}.png`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    $("exportDialog").close();
    showToast(t("exportToast"));
  } catch (e) {
    showToast(t("exportError"));
  }
}
