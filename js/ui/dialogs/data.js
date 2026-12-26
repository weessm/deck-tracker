"use strict";

function exportBackup() {
  const payload = {
    app: "DeckTracker",
    version: BACKUP_VERSION,
    exportedAt: new Date().toISOString(),
    data: { active: state.active, finished: state.finished, opponents: state.opponents },
  };
  const url = URL.createObjectURL(
      new Blob([JSON.stringify(payload)], { type: "application/json" }),
    ),
    a = document.createElement("a"),
    d = new Date(),
    p2 = (n) => String(n).padStart(2, "0");
  a.href = url;
  a.download = `decktracker-backup-${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())}.json`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  state.lastBackupAt = Date.now();
  saveState();
  updateStorageUI();
  $("dataStatus").textContent = t("backupExported");
  showToast(t("backupExported"));
}

function handleImportFile(e) {
  const file = e.target.files[0];
  e.target.value = "";
  if (!file) return;
  const fail = (key) => {
    $("dataStatus").textContent = "";
    $("dataError").textContent = t(key);
  };
  if (file.size > 12 * 1024 * 1024) {
    fail("importInvalid");
    return;
  }
  const reader = new FileReader();
  reader.onerror = () => fail("importInvalid");
  reader.onload = () => {
    let imp;
    try {
      imp = parseBackup(JSON.parse(reader.result));
    } catch (err) {
      fail("importInvalid");
      return;
    }
    if (!imp.finished.length && !imp.active) {
      fail("importEmpty");
      return;
    }
    pendingImport = imp;
    $("dataError").textContent = "";
    $("dataDialog").close();
    const n = imp.finished.length,
      total =
        imp.finished.reduce((s, d) => s + d.battles.length, 0) +
        (imp.active ? imp.active.battles.length : 0);
    $("importSummary").textContent = fmt("importSummary", {
      decks: `${n} ${t(n === 1 ? "deckDone" : "decksDone")}`,
      matches: matchesLabel(total),
      active: imp.active ? t("importActive") : "",
    });
    $("importDialog").showModal();
  };
  reader.readAsText(file);
}

function applyImport(mode) {
  const imp = pendingImport;
  if (!imp) return;
  pendingImport = null;
  $("importDialog").close();
  const before = JSON.stringify({
    active: state.active,
    finished: state.finished,
    opponents: state.opponents,
  });
  let added = imp.finished.length,
    skipped = 0,
    adoptedActive = false;
  if (mode === "replace") {
    state.finished = imp.finished;
    state.active = imp.active;
    state.opponents = imp.opponents;
  } else {
    const ids = new Set(state.finished.map((d) => d.id));
    if (state.active) ids.add(state.active.id);
    const fresh = imp.finished.filter((d) => !ids.has(d.id));
    added = fresh.length;
    skipped = imp.finished.length - added;
    adoptedActive = !state.active && !!imp.active && !ids.has(imp.active.id);
    if (!added && !adoptedActive) {
      showToast(t("importNothing"));
      return;
    }
    state.finished = [...state.finished, ...fresh].sort(
      (a, b) => (b.finishedAt || 0) - (a.finishedAt || 0),
    );
    if (adoptedActive) state.active = imp.active;
    imp.opponents.forEach((n) => {
      if (!state.opponents.some((o) => normKey(o) === normKey(n))) state.opponents.push(n);
    });
  }
  normalizeData();
  currentSummaryId = null;
  if (!saveState()) {
    restoreSnapshot(before);
    renderAll();
    return;
  }
  renderAll();
  showToast(mode === "replace" ? t("importReplaced") : fmt("importMerged", { added, skipped }), {
    label: t("undoAction"),
    duration: 9000,
    onAction: () => {
      restoreSnapshot(before);
      const ok = saveState();
      renderAll();
      if (ok) showToast(t("importUndone"));
    },
  });
}

function clearAllData() {
  state.active = null;
  state.finished = [];
  state.opponents = [];
  state.lastBackupAt = null;
  currentSummaryId = null;
  pendingImport = null;
  storageFailed = false;
  dismissedStorageLevel = 0;
  [cardsOpen, battlesOpen, versionsOpen, versionCmp].forEach((o) =>
    Object.keys(o).forEach((k) => delete o[k]),
  );
  historyView = { query: "", sort: "recent", min: 0 };
  $("historySearch").value = "";
  $("historySort").value = "recent";
  $("historyMin").value = "0";
  saveState();
  if ($("dataDialog").open) $("dataDialog").close();
  renderAll();
  showToast(t("dataCleared"));
}
