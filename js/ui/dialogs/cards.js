"use strict";

/* ---------- cartas do deck ---------- */
function cardsSummary(cards) {
  return fmt("cardsPreview", {
    distinct: cards.length === 1 ? t("cardsDistinct1") : fmt("cardsDistinctN", { n: cards.length }),
    total: cardsTotal(cards),
  });
}

function updateCardsPreview() {
  const cards = parseCards($("cardsInput").value);
  $("cardsPreview").textContent = cards.length ? cardsSummary(cards) : "";
}

function openCards(target, afterFinish) {
  const deck = findDeck(target);
  if (!deck) return;
  editingCards = target;
  $("cardsInput").value = cardsToText(deck.cards);
  $("cardsError").textContent = "";
  $("cardsCancel").textContent = t(afterFinish ? "cardsSkip" : "cancel");
  updateCardsPreview();
  $("cardsDialog").showModal();
  $("cardsInput").focus();
}

function submitCards(e) {
  e.preventDefault();
  const cards = parseCards($("cardsInput").value);
  if (cards.length > 150) {
    $("cardsError").textContent = t("cardsTooMany");
    return;
  }
  const deck = findDeck(editingCards);
  if (!deck) {
    $("cardsDialog").close();
    return;
  }
  deck.cards = cards;
  saveState();
  $("cardsDialog").close();
  renderAll();
  showToast(t("cardsSaved"));
}

function renderCardsCard(boxId, deck, target, active) {
  const box = $(boxId);
  if (!deck) {
    box.innerHTML = "";
    return;
  }
  const cards = deck.cards || [],
    total = cardsTotal(cards),
    open = cardsOpen[target] ?? (active && !deck.battles.length && cards.length > 0);
  box.innerHTML = `<details class="card battles-card cards-card"${open ? " open" : ""}><summary><h2>${t("cardsTitle")} <span class="count-pill">${total}</span></h2></summary><div class="cards-body"><div class="cards-actions"><span class="muted">${cards.length ? cardsSummary(cards) : t("cardsEmpty")}</span><button class="button secondary" type="button" data-edit-cards>${t(cards.length ? "cardsEdit" : "cardsAdd")}</button></div>${cards.length ? `<ul class="card-list">${cards.map((c) => `<li><span class="card-qty">${c.qty}×</span><span>${escapeHTML(c.name)}</span></li>`).join("")}</ul>` : ""}</div></details>`;
  const det = box.querySelector("details");
  det.addEventListener("toggle", () => {
    cardsOpen[target] = det.open;
  });
  box.querySelector("[data-edit-cards]").addEventListener("click", () => openCards(target, false));
}
