"use strict";

function openOpponents() {
  editingOpponent = null;
  lastOppUndo = null;
  renderOpponentManager();
  $("opponentsDialog").showModal();
}

function renderOpponentManager() {
  const list = $("opponentsList"),
    rows = opponentCounts();
  $("oppStatus").innerHTML = lastOppUndo
    ? `<span>${escapeHTML(lastOppUndo.msg)}</span><button class="button ghost text-button" type="button" data-opp-undo>${t("undoAction")}</button>`
    : "";
  list.innerHTML = rows.length
    ? rows
        .map((o, i) =>
          o.name === editingOpponent
            ? `<div class="opp-row"><input data-opp-input maxlength="80" value="${escapeHTML(o.name)}" aria-label="${escapeHTML(fmt("oppNewName", { name: o.name }))}"><button class="button primary" type="button" data-opp-save="${i}">${t("save")}</button><button class="button secondary" type="button" data-opp-cancel>${t("cancel")}</button></div>`
            : `<div class="opp-row"><span class="opp-name">${escapeHTML(o.name)}</span><span class="opp-count muted">${matchesLabel(o.total)}</span><button class="history-action" type="button" data-opp-rename="${i}" aria-label="${escapeHTML(t("oppRename"))}: ${escapeHTML(o.name)}" title="${escapeHTML(t("oppRename"))}">${PENCIL_ICON}</button>${o.total === 0 ? `<button class="delete-history" type="button" data-opp-remove="${i}" aria-label="${escapeHTML(t("oppRemove"))}: ${escapeHTML(o.name)}" title="${escapeHTML(t("oppRemove"))}">×</button>` : ""}</div>`,
        )
        .join("")
    : `<div class="empty-state">${t("oppNone")}</div>`;
  const undo = $("oppStatus").querySelector("[data-opp-undo]");
  if (undo)
    undo.addEventListener("click", () => {
      restoreSnapshot(lastOppUndo.before);
      lastOppUndo = null;
      saveState();
      renderAll();
      renderOpponentManager();
    });
  list.querySelectorAll("[data-opp-rename]").forEach((b) =>
    b.addEventListener("click", () => {
      editingOpponent = rows[+b.dataset.oppRename].name;
      renderOpponentManager();
      const i = list.querySelector("[data-opp-input]");
      i.focus();
      i.select();
    }),
  );
  list.querySelectorAll("[data-opp-cancel]").forEach((b) =>
    b.addEventListener("click", () => {
      editingOpponent = null;
      renderOpponentManager();
    }),
  );
  list
    .querySelectorAll("[data-opp-save]")
    .forEach((b) =>
      b.addEventListener("click", () =>
        submitOpponentRename(
          rows[+b.dataset.oppSave].name,
          list.querySelector("[data-opp-input]").value,
        ),
      ),
    );
  list.querySelectorAll("[data-opp-remove]").forEach((b) =>
    b.addEventListener("click", () => {
      const k = normKey(rows[+b.dataset.oppRemove].name);
      state.opponents = state.opponents.filter((n) => normKey(n) !== k);
      lastOppUndo = null;
      saveState();
      renderOpponentManager();
    }),
  );
  const input = list.querySelector("[data-opp-input]");
  if (input)
    input.addEventListener("keydown", (e) => {
      if (e.key === "Enter") {
        e.preventDefault();
        submitOpponentRename(editingOpponent, input.value);
      } else if (e.key === "Escape") {
        e.preventDefault();
        e.stopPropagation();
        editingOpponent = null;
        renderOpponentManager();
      }
    });
}

function submitOpponentRename(from, raw) {
  const to = raw.trim().replace(/\s+/g, " ").slice(0, 80);
  if (!to) return;
  const fromKey = normKey(from),
    toKey = normKey(to);
  if (to === from) {
    editingOpponent = null;
    renderOpponentManager();
    return;
  }
  const target = toKey !== fromKey ? state.opponents.find((n) => normKey(n) === toKey) : null;
  if (target) {
    pendingMerge = { from, to: target };
    confirmAction(
      t("oppMergeTitle"),
      fmt("oppMergeAsk", { from, to: target }),
      t("oppMergeYes"),
      "mergeOpponent",
    );
    return;
  }
  applyOpponentRename(from, to, false);
}

function applyOpponentRename(from, to, merged) {
  const before = snapshot(),
    fromKey = normKey(from);
  pendingMerge = null;
  allDecks().forEach((d) =>
    d.battles.forEach((b) => {
      if (normKey(b.opponent) === fromKey) b.opponent = to;
    }),
  );
  state.opponents = state.opponents.filter((n) => normKey(n) !== fromKey);
  if (!state.opponents.some((n) => normKey(n) === normKey(to))) state.opponents.push(to);
  editingOpponent = null;
  lastOppUndo = { before, msg: t(merged ? "oppMerged" : "oppRenamed") };
  saveState();
  renderAll();
  renderOpponentManager();
}
