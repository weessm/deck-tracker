"use strict";

function renderHistory() {
  const list = $("historyList"),
    total = state.finished.length;
  if (total < 2) {
    historyView = { query: "", sort: "recent", min: 0 };
    $("historySearch").value = "";
    $("historySort").value = "recent";
    $("historyMin").value = "0";
  }
  $("historyTools").classList.toggle("hidden", total < 2);
  const q = normKey(historyView.query),
    rate = (d) => stats(d.battles).winRate,
    cnt = (d) => d.battles.length;
  const order =
    {
      recent: (a, b) => (b.finishedAt || 0) - (a.finishedAt || 0),
      oldest: (a, b) => (a.finishedAt || 0) - (b.finishedAt || 0),
      rate: (a, b) => rate(b) - rate(a) || cnt(b) - cnt(a),
      rateAsc: (a, b) => rate(a) - rate(b) || cnt(b) - cnt(a),
      matches: (a, b) => cnt(b) - cnt(a) || rate(b) - rate(a),
      name: (a, b) => a.name.localeCompare(b.name) || a.version - b.version,
    }[historyView.sort] || ((a, b) => 0);
  const shown = state.finished
    .filter(
      (d) => (!q || normKey(`${d.name} v${d.version}`).includes(q)) && cnt(d) >= historyView.min,
    )
    .sort(order);
  $("historyCount").textContent = shown.length === total ? total : `${shown.length}/${total}`;
  if (total && !shown.length) {
    list.innerHTML = `<div class="empty-state">${t("noResults")} <button type="button" class="link-button" id="clearHistoryFilters">${t("clearFilters")}</button></div>`;
    $("clearHistoryFilters").addEventListener("click", () => {
      historyView = { query: "", sort: "recent", min: 0 };
      $("historySearch").value = "";
      $("historySort").value = "recent";
      $("historyMin").value = "0";
      renderHistory();
    });
    return;
  }
  if (!state.finished.length) {
    list.innerHTML = `<div class="empty-state">${t("emptyHistory")}</div>`;
    return;
  }
  list.innerHTML = shown
    .map((d) => {
      const s = stats(d.battles),
        img = deckImage(d),
        locked = !!state.active;
      const thumb = img
        ? `<img class="history-thumb" src="${img}" alt="">`
        : `<span class="history-thumb history-placeholder" aria-hidden="true">${escapeHTML(d.name.slice(0, 1).toUpperCase())}</span>`;
      return `<article class="history-item${locked ? " locked" : ""}">${thumb}<div class="history-body"><div class="history-title"><button class="history-open" type="button" data-open="${d.id}"${locked ? ' aria-disabled="true"' : ""}><span class="history-name">${escapeHTML(d.name)}</span></button>${versionTag(d)}<button class="history-action" type="button" data-rename="${d.id}" aria-label="${t("renameDeck")}: ${escapeHTML(d.name)}" title="${t("renameDeck")}">${PENCIL_ICON}</button></div><span class="history-meta">${matchesLabel(s.total)} · <span class="rec-group"><span class="rec win">${s.win}${t("winInitial")}</span> / <span class="rec draw">${s.draw}${t("drawInitial")}</span> / <span class="rec loss">${s.loss}${t("lossInitial")}</span></span></span><span class="history-date">${dateText(d.finishedAt)}</span></div><strong class="history-rate">${s.winRate.toFixed(1)}%</strong><button class="delete-history" type="button" data-delete="${d.id}" aria-label="${t("delete")} ${escapeHTML(d.name)}" title="${t("delete")}">×</button></article>`;
    })
    .join("");
  list.querySelectorAll("[data-open]").forEach((b) =>
    b.addEventListener("click", () => {
      if (state.active) {
        showToast(t("openBlocked"));
        return;
      }
      currentSummaryId = b.dataset.open;
      renderAll();
      window.scrollTo({ top: 0, behavior: "smooth" });
    }),
  );
  list
    .querySelectorAll("[data-rename]")
    .forEach((b) => b.addEventListener("click", () => openRename(b.dataset.rename)));
  list
    .querySelectorAll("[data-delete]")
    .forEach((b) =>
      b.addEventListener("click", () =>
        confirmAction(t("delete"), t("deleteAsk"), t("yesDelete"), "delete", b.dataset.delete),
      ),
    );
}

function deleteDeck(id) {
  const index = state.finished.findIndex((d) => d.id === id);
  if (index < 0) return;
  const [deck] = state.finished.splice(index, 1);
  if (currentSummaryId === id) currentSummaryId = null;
  const saved = saveState();
  renderAll();
  if (saved)
    showToast(t("deckDeleted"), {
      label: t("undoAction"),
      duration: 8000,
      onAction: () => {
        if (state.finished.some((d) => d.id === deck.id)) return;
        state.finished.splice(Math.min(index, state.finished.length), 0, deck);
        const ok = saveState();
        renderAll();
        if (ok) showToast(t("deckRestored"));
      },
    });
}
