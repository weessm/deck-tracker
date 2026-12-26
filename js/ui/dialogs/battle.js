"use strict";

/* ---------- lista de batalhas (editar / excluir) ---------- */
function battleListCard(battles, target) {
  if (!battles.length) return "";
  const resLabel = (r) => t(r === "win" ? "victory" : r === "draw" ? "draw" : "defeat");
  const rows = battles
    .map(
      (b, i) =>
        `<li class="battle-row"><span class="battle-no">#${i + 1}</span><span class="battle-main"><strong class="battle-opp">${escapeHTML(b.opponent)}</strong><span class="battle-meta">${b.first ? `<span class="battle-tag">${t(b.first === "first" ? "turnBadgeFirst" : "turnBadgeSecond")}</span>` : ""}${b.badHand === true ? `<span class="battle-tag bad">${t("badHandTag")}</span>` : b.badHand === false ? `<span class="battle-tag ok">${t("handTagOk")}</span>` : ""}<span>${dateText(b.at)}</span></span></span><span class="battle-result ${b.result}">${resLabel(b.result)}</span><span class="battle-actions"><button class="history-action" type="button" data-battle-edit="${i}" aria-label="${escapeHTML(t("editBattle"))} #${i + 1}" title="${escapeHTML(t("editBattle"))}">${PENCIL_ICON}</button><button class="delete-history" type="button" data-battle-del="${i}" aria-label="${escapeHTML(t("deleteBattleTitle"))} #${i + 1}" title="${escapeHTML(t("deleteBattleTitle"))}">×</button></span></li>`,
    )
    .reverse()
    .join("");
  return `<details class="card battles-card"${battlesOpen[target] ? " open" : ""}><summary><h2>${t("battleLog")} <span class="count-pill">${battles.length}</span></h2></summary><ul class="battle-list">${rows}</ul></details>`;
}

function confirmBattleDelete(target, index) {
  const deck = findDeck(target),
    b = deck && deck.battles[index];
  if (!b) return;
  pendingBattleDelete = { target, index };
  const info = `#${index + 1} (${b.opponent} — ${t(b.result === "win" ? "victory" : b.result === "draw" ? "draw" : "defeat")})`;
  confirmAction(
    t("deleteBattleTitle"),
    fmt("deleteBattleAsk", { info }),
    t("yesDelete"),
    "deleteBattle",
  );
}

function deleteBattle() {
  const p = pendingBattleDelete;
  pendingBattleDelete = null;
  if (!p) return;
  const deck = findDeck(p.target);
  if (!deck || !deck.battles[p.index]) return;
  const [removed] = deck.battles.splice(p.index, 1),
    ok = saveState();
  renderAll();
  if (ok)
    showToast(t("battleDeleted"), {
      label: t("undoAction"),
      duration: 8000,
      onAction: () => {
        const d = findDeck(p.target);
        if (!d) return;
        d.battles.splice(Math.min(p.index, d.battles.length), 0, removed);
        const ok2 = saveState();
        renderAll();
        if (ok2) showToast(t("battleRestored"));
      },
    });
}

function syncChoices() {
  document
    .querySelectorAll(".result-choice")
    .forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.result === selectedResult)));
  document
    .querySelectorAll(".turn-choice")
    .forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.turn === selectedTurn)));
  document
    .querySelectorAll(".hand-choice")
    .forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.hand === selectedHand)));
}

function setBattleMode(editing) {
  $("battleEyebrow").textContent = t(editing ? "editMatch" : "newMatch");
  $("battleTitle").textContent = t(editing ? "editBattle" : "recordBattle");
  $("confirmBattle").textContent = t(editing ? "saveChanges" : "confirmBattle");
}

function openBattle() {
  editingBattle = null;
  selectedResult = null;
  selectedTurn = null;
  selectedHand = null;
  setBattleMode(false);
  $("battleError").textContent = "";
  $("opponentInput").value = "";
  syncChoices();
  setOpponentOptions(false);
  $("battleDialog").showModal();
  $("opponentInput").focus();
}

function openBattleEdit(target, index) {
  const deck = findDeck(target),
    b = deck && deck.battles[index];
  if (!b) return;
  editingBattle = { target, index };
  selectedResult = b.result;
  selectedTurn = b.first || null;
  selectedHand = b.badHand === true ? "bad" : b.badHand === false ? "ok" : null;
  setBattleMode(true);
  $("battleError").textContent = "";
  $("opponentInput").value = b.opponent;
  syncChoices();
  setOpponentOptions(false);
  $("battleDialog").showModal();
  $("opponentInput").focus();
}

function chooseResult(result) {
  selectedResult = result;
  syncChoices();
}

function chooseTurn(turn) {
  selectedTurn = selectedTurn === turn ? null : turn;
  syncChoices();
}

function submitBattle(e) {
  e.preventDefault();
  const raw = $("opponentInput").value.trim();
  $("battleError").textContent = "";
  if (!raw) {
    $("battleError").textContent = t("noOpponent");
    return;
  }
  if (!selectedResult) {
    $("battleError").textContent = t("noResult");
    return;
  }
  const opponent = registerOpponent(raw);
  if (editingBattle) {
    const deck = findDeck(editingBattle.target),
      b = deck && deck.battles[editingBattle.index];
    if (!b) {
      $("battleDialog").close();
      return;
    }
    b.opponent = opponent;
    b.result = selectedResult;
    if (selectedTurn) b.first = selectedTurn;
    else delete b.first;
    if (selectedHand) b.badHand = selectedHand === "bad";
    else delete b.badHand;
    saveState();
    $("battleDialog").close();
    renderAll();
    showToast(t("battleUpdated"));
    return;
  }
  const battle = { opponent, result: selectedResult, at: Date.now() };
  if (selectedTurn) battle.first = selectedTurn;
  if (selectedHand) battle.badHand = selectedHand === "bad";
  state.active.battles.push(battle);
  saveState();
  $("battleDialog").close();
  renderAll();
  showToast(t("battleToast"));
}
