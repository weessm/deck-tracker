"use strict";

function startDeck(e) {
  e.preventDefault();
  const typed = $("deckName").value.trim().replace(/\s+/g, " ");
  if (!typed) return;
  const fam = allDecks()
      .filter((x) => normKey(x.name) === normKey(typed))
      .sort((x, y) => x.version - y.version),
    last = fam[fam.length - 1];
  state.active = {
    id: makeId(),
    name: last ? last.name : typed,
    version: last ? nextVersion(typed) : 1,
    cards: last ? (last.cards || []).map((c) => ({ ...c })) : [],
    battles: [],
    startedAt: Date.now(),
    image: null,
  };
  currentSummaryId = null;
  if (last) cardsOpen.active = true;
  saveState();
  $("deckName").value = "";
  renderAll();
  if (last) showToast(fmt("versionStarted", { v: `v${state.active.version}` }), { duration: 6000 });
}

function renderStartHint() {
  const box = $("startHint"),
    typed = $("deckName").value.trim(),
    fam = typed
      ? allDecks()
          .filter((x) => normKey(x.name) === normKey(typed))
          .sort((a, b) => a.version - b.version)
      : [];
  if (!fam.length) {
    box.classList.add("hidden");
    box.innerHTML = "";
    return;
  }
  const last = fam[fam.length - 1],
    resumable = fam.filter((x) => state.finished.includes(x));
  box.innerHTML = `<strong>${escapeHTML(last.name)}</strong> · ${fmt("startHintExisting", { versions: fam.map((x) => "v" + x.version).join(", "), v: "v" + nextVersion(typed), from: "v" + last.version })}${resumable.length ? `<div class="start-resume"><span>${t("startHintResume")}</span>${resumable.map((x) => `<button type="button" class="link-button" data-resume="${x.id}">${t("resumeVersion")} v${x.version}</button>`).join("")}</div>` : ""}`;
  box.classList.remove("hidden");
  box
    .querySelectorAll("[data-resume]")
    .forEach((b) => b.addEventListener("click", () => reopenDeck(b.dataset.resume)));
}

function discardActive() {
  const deck = state.active;
  if (!deck) return;
  state.active = null;
  const ok = saveState();
  renderAll();
  if (ok)
    showToast(t("testDiscarded"), {
      label: t("undoAction"),
      duration: 8000,
      onAction: () => {
        if (state.active) {
          showToast(t("reopenBlocked"));
          return;
        }
        state.active = deck;
        const ok2 = saveState();
        renderAll();
        if (ok2) showToast(t("testRestored"));
      },
    });
}

function confirmFinish() {
  confirmAction(t("finishTitle"), t("finishAsk"), t("yesFinish"), "finish");
}

function finishDeck() {
  const d = state.active;
  if (!d) return;
  d.finishedAt = Date.now();
  state.finished.unshift(d);
  state.active = null;
  currentSummaryId = d.id;
  saveState();
  renderAll();
  showToast(t("finishToast"));
  if (!(d.cards || []).length) openCards(d.id, true);
}

function undoPrompt() {
  const b = state.active.battles.at(-1);
  if (!b) return;
  const resultLabel = t(b.result === "win" ? "victory" : b.result === "draw" ? "draw" : "defeat");
  confirmAction(
    t("undo"),
    `${t("undoAsk")} (${b.opponent} — ${resultLabel})?`,
    t("undoYes"),
    "undo",
  );
}

function undoBattle() {
  if (!state.active?.battles.length) return;
  state.active.battles.pop();
  saveState();
  renderAll();
  showToast(t("undoDone"));
}
