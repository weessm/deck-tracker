"use strict";

function init() {
  state.language ||= (navigator.language || "").toLowerCase().startsWith("en") ? "en-US" : "pt-BR";
  state.theme ||= matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark";
  if (normalizeData()) saveState();
  $("language").value = state.language;
  applyTheme();
  applyLanguage();
  $("themeToggle").addEventListener("click", () => {
    state.theme = state.theme === "dark" ? "light" : "dark";
    applyTheme();
    renderAll();
    saveState();
  });
  $("language").addEventListener("change", (e) => {
    state.language = e.target.value;
    applyLanguage();
    renderAll();
    saveState();
  });
  $("startForm").addEventListener("submit", startDeck);
  $("homeLogo").addEventListener("click", (e) => {
    e.preventDefault();
    currentSummaryId = null;
    renderAll();
    window.scrollTo({ top: 0, behavior: "smooth" });
  });
  $("deckName").addEventListener("input", renderStartHint);
  $("finishButton").addEventListener("click", confirmFinish);
  $("newDeckButton").addEventListener("click", () => {
    currentSummaryId = null;
    renderAll();
    window.scrollTo({ top: 0, behavior: "smooth" });
  });
  $("exportStatsButton").addEventListener("click", openExport);
  document.querySelectorAll(".format-choice").forEach((b) =>
    b.addEventListener("click", () => {
      exportFormat = b.dataset.format;
      syncFormats();
      updateExportPreview();
    }),
  );
  $("exportDownload").addEventListener("click", downloadExport);
  $("exportDialog").addEventListener("close", () => {
    exportState = null;
  });
  $("reopenButton").addEventListener("click", () => reopenDeck(currentSummaryId));
  $("newVersionButton").addEventListener("click", startNewVersion);
  $("renameActiveButton").addEventListener("click", () => openRename("active"));
  $("renameSummaryButton").addEventListener("click", () => openRename(currentSummaryId));
  $("renameForm").addEventListener("submit", submitRename);
  const openData = () => {
    $("dataError").textContent = "";
    $("dataStatus").textContent = "";
    updateStorageUI();
    $("dataDialog").showModal();
  };
  $("dataButton").addEventListener("click", openData);
  $("bannerBackup").addEventListener("click", openData);
  $("bannerClose").addEventListener("click", () => {
    dismissedStorageLevel = storageInfo().level;
    updateStorageUI();
  });
  $("exportBackupButton").addEventListener("click", exportBackup);
  $("importBackupButton").addEventListener("click", () => $("importBackupInput").click());
  $("importBackupInput").addEventListener("change", handleImportFile);
  $("importMerge").addEventListener("click", () => applyImport("merge"));
  $("importReplace").addEventListener("click", () => applyImport("replace"));
  $("importDialog").addEventListener("close", () => {
    pendingImport = null;
  });
  $("battleForm").addEventListener("submit", submitBattle);
  modalCombo = makeCombo("opponentInput", "opponentOptions", "opponentToggle");
  $("addBattleButton").addEventListener("click", openBattle);
  $("battleDialog").addEventListener("close", () => setOpponentOptions(false));
  $("historySearch").addEventListener("input", (e) => {
    historyView.query = e.target.value;
    renderHistory();
  });
  $("historySort").addEventListener("change", (e) => {
    historyView.sort = e.target.value;
    renderHistory();
  });
  $("historyMin").addEventListener("change", (e) => {
    historyView.min = +e.target.value;
    renderHistory();
  });
  $("clearDataButton").addEventListener("click", () =>
    confirmAction(t("clearTitle"), t("clearAsk"), t("clearYes"), "clearAll"),
  );
  document
    .querySelectorAll(".result-choice")
    .forEach((b) => b.addEventListener("click", () => chooseResult(b.dataset.result)));
  document
    .querySelectorAll(".turn-choice")
    .forEach((b) => b.addEventListener("click", () => chooseTurn(b.dataset.turn)));
  document.querySelectorAll(".hand-choice").forEach((b) =>
    b.addEventListener("click", () => {
      selectedHand = selectedHand === b.dataset.hand ? null : b.dataset.hand;
      syncChoices();
    }),
  );
  $("battleDialog").addEventListener("close", () => {
    editingBattle = null;
  });
  $("manageOpponentsLink").addEventListener("click", openOpponents);
  $("manageOppFromData").addEventListener("click", openOpponents);
  $("opponentsDialog").addEventListener("close", () => {
    editingOpponent = null;
    lastOppUndo = null;
  });
  $("cardsForm").addEventListener("submit", submitCards);
  $("cardsInput").addEventListener("input", updateCardsPreview);
  $("cardsDialog").addEventListener("close", () => {
    editingCards = null;
  });
  document
    .querySelectorAll("[data-close]")
    .forEach((b) => b.addEventListener("click", () => $(b.dataset.close).close()));
  $("confirmAccept").addEventListener("click", (e) => {
    e.preventDefault();
    const action = $("confirmDialog").dataset.action;
    $("confirmDialog").close();
    if (action === "undo") undoBattle();
    if (action === "finish") finishDeck();
    if (action === "delete") deleteDeck($("confirmDialog").dataset.id);
    if (action === "deleteBattle") deleteBattle();
    if (action === "discardActive") discardActive();
    if (action === "clearAll") clearAllData();
    if (action === "mergeOpponent" && pendingMerge)
      applyOpponentRename(pendingMerge.from, pendingMerge.to, true);
  });
  $("deckPhoto").addEventListener("click", () => $("deckImageInput").click());
  $("deckImageInput").addEventListener("change", handleImage);
  $("removeImageButton").addEventListener("click", removeImage);
  $("confirmBackup").addEventListener("click", exportBackup);
  renderAll();
}

function applyTheme() {
  document.documentElement.dataset.theme = state.theme;
  $("themeToggle").innerHTML = state.theme === "dark" ? ICONS.sun : ICONS.moon;
  $("themeToggle").setAttribute("aria-label", t("theme"));
}

function applyLanguage() {
  document.documentElement.lang = state.language;
  document.querySelectorAll("[data-i18n]").forEach((el) => {
    const key = el.dataset.i18n;
    if (translations[state.language][key]) el.innerHTML = translations[state.language][key];
  });
  document
    .querySelectorAll("[data-i18n-aria]")
    .forEach((el) => el.setAttribute("aria-label", t(el.dataset.i18nAria)));
  document.querySelectorAll("[data-i18n-label]").forEach((el) => {
    const l = t(el.dataset.i18nLabel);
    el.setAttribute("aria-label", l);
    el.title = l;
  });
  $("language").setAttribute("aria-label", t("language"));
  $("opponentToggle").setAttribute("aria-label", t("showOpponents"));
  document.querySelectorAll("[data-i18n-placeholder]").forEach((el) => {
    el.placeholder = t(el.dataset.i18nPlaceholder);
  });
  applyTheme();
}

function renderAll() {
  if (state.active) currentSummaryId = null;
  const inToolView = !!state.active || !!currentSummaryId;
  $("welcomeView").classList.toggle("hidden", inToolView);
  $("activeView").classList.toggle("hidden", !state.active);
  $("summaryView").classList.toggle("hidden", !currentSummaryId);
  $("editorialHome").classList.toggle("hidden", inToolView);
  $("historySection").classList.toggle("hidden", inToolView);
  if (state.active) {
    $("activeDeckName").textContent = state.active.name;
    $("sessionMeta").textContent = `${t("started")} ${dateText(state.active.startedAt)}`;
    renderStats($("activeStats"), state.active.battles, true, "active");
    setVersionTag("activeVersion", state.active);
    renderCardsCard("activeCards", state.active, "active", true);
    renderVersionsCard("activeVersions", state.active);
  }
  if (currentSummaryId) {
    const d = state.finished.find((x) => x.id === currentSummaryId);
    if (d) {
      $("summaryDeckName").textContent = d.name;
      $("summaryMeta").textContent = `${t("finished")} ${dateText(d.finishedAt)}`;
      renderImage(d);
      renderSummary(d);
      $("reopenButton").setAttribute("aria-disabled", String(!!state.active));
      renderStats($("summaryStats"), d.battles, false, d.id);
      $("newVersionButton").setAttribute("aria-disabled", String(!!state.active));
      setVersionTag("summaryVersion", d);
      renderCardsCard("summaryCards", d, d.id, false);
      renderVersionsCard("summaryVersions", d);
    } else currentSummaryId = null;
  }
  renderHistory();
  updateStorageUI();
  renderStartHint();
}

init();
