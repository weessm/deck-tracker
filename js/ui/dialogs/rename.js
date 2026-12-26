"use strict";

function openRename(target) {
  const deck = findDeck(target);
  if (!deck) return;
  $("renameDialog").dataset.target = target;
  $("renameInput").value = deck.name;
  $("renameNote").classList.toggle("hidden", familyDecks(deck).length < 2);
  $("renameError").textContent = "";
  $("renameDialog").showModal();
  $("renameInput").focus();
  $("renameInput").select();
}

function submitRename(e) {
  e.preventDefault();
  const name = $("renameInput").value.trim();
  if (!name) {
    $("renameError").textContent = t("noName");
    return;
  }
  const deck = findDeck($("renameDialog").dataset.target);
  if (!deck) {
    $("renameDialog").close();
    return;
  }
  const oldKey = normKey(deck.name);
  allDecks()
    .filter((x) => normKey(x.name) === oldKey)
    .forEach((x) => {
      x.name = name;
    });
  normalizeVersions();
  saveState();
  $("renameDialog").close();
  renderAll();
  showToast(t("renameToast"));
}
