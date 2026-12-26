"use strict";

function diffBlock(A, B) {
  const ca = A.cards || [],
    cb = B.cards || [];
  if (!ca.length && !cb.length) return `<p class="muted turn-note">${t("cmpNoCardsBoth")}</p>`;
  if (!ca.length || !cb.length)
    return `<p class="muted turn-note">${fmt("cmpNoCardsOne", { v: "v" + (ca.length ? B.version : A.version) })}</p>`;
  const d = cardsDiff(ca, cb);
  if (!d.added.length && !d.removed.length && !d.changed.length)
    return `<p class="muted turn-note">${t("cmpSameCards")}</p>`;
  const group = (key, cls, items) =>
    items.length
      ? `<div class="diff-group"><h4>${t(key)} (${items.length})</h4><div class="diff-items">${items.map((x) => `<span class="diff-chip ${cls}">${x}</span>`).join("")}</div></div>`
      : "";
  return (
    group(
      "cmpAdded",
      "add",
      d.added.map((c) => `+${c.qty}× ${escapeHTML(c.name)}`),
    ) +
    group(
      "cmpRemoved",
      "rem",
      d.removed.map((c) => `−${c.qty}× ${escapeHTML(c.name)}`),
    ) +
    group(
      "cmpChanged",
      "chg",
      d.changed.map((c) => `${escapeHTML(c.name)} ${c.from}→${c.to}`),
    )
  );
}

function renderVersionsCard(boxId, deck) {
  const box = $(boxId),
    fam = deck ? familyDecks(deck) : [];
  if (!deck || fam.length < 2) {
    box.innerHTML = "";
    return;
  }
  const key = normKey(deck.name),
    valid = (id) => fam.some((x) => x.id === id);
  let cmp = versionCmp[key];
  if (!cmp || cmp.forDeck !== deck.id || !valid(cmp.a) || !valid(cmp.b) || cmp.a === cmp.b) {
    const i = fam.findIndex((x) => x.id === deck.id),
      prev = fam[i - 1] || fam.find((x) => x.id !== deck.id);
    cmp = versionCmp[key] = { a: prev.id, b: deck.id, forDeck: deck.id };
  }
  const A = fam.find((x) => x.id === cmp.a),
    B = fam.find((x) => x.id === cmp.b),
    sa = stats(A.battles),
    sb = stats(B.battles),
    blocked = !!state.active;
  const rec = (s) =>
    `<span class="rec win">${s.win}${t("winInitial")}</span> / <span class="rec draw">${s.draw}${t("drawInitial")}</span> / <span class="rec loss">${s.loss}${t("lossInitial")}</span>`;
  const rows = fam
    .map((d) => {
      const s = stats(d.battles),
        isActive = d === state.active,
        current = d.id === deck.id,
        lock = blocked && !isActive ? ' aria-disabled="true"' : "";
      return `<li class="version-row${current ? " current" : ""}"><span class="version-tag">v${d.version}</span><span class="version-info"><strong class="version-rate">${s.total ? s.winRate.toFixed(1) + "%" : "—"}</strong><span class="version-meta">${matchesLabel(s.total)} · ${rec(s)} · ${(d.cards || []).length ? `${cardsTotal(d.cards)} ${t("cardsWord")}` : t("noCardsShort")} · ${isActive ? t("inProgress") : dateText(d.finishedAt)}</span></span><span class="version-actions">${current ? "" : `<button class="button secondary" type="button" data-version-open="${d.id}"${lock}>${t("openVersion")}</button>`}${isActive || current ? "" : `<button class="button secondary" type="button" data-version-resume="${d.id}"${lock}>${t("resumeVersion")}</button>`}<button class="button secondary danger-outline" type="button" data-version-delete="${d.id}">${t("delete")}</button></span></li>`;
    })
    .join("");
  const opts = (sel) =>
    fam
      .map(
        (d) =>
          `<option value="${d.id}"${d.id === sel ? " selected" : ""}>v${d.version}${d === state.active ? ` (${t("inProgress")})` : ""}</option>`,
      )
      .join("");
  const pane = (d, s) =>
    `<div class="turn-box${s.total ? "" : " empty"}"><span class="turn-label">v${d.version}</span><strong class="turn-rate">${s.total ? s.winRate.toFixed(1) + "%" : "—"}</strong><span class="turn-meta">${s.total ? `${matchesLabel(s.total)} · ${rec(s)}` : t("turnNoGames")}</span></div>`;
  const delta = sb.winRate - sa.winRate,
    cls = Math.abs(delta) < 0.05 ? "flat" : delta > 0 ? "up" : "down";
  const deltaText =
    sa.total && sb.total
      ? `<p class="compare-delta ${cls}">${fmt("cmpDiff", { a: "v" + A.version, b: "v" + B.version, d: (delta > 0 ? "+" : "") + delta.toFixed(1) })}</p>`
      : `<p class="muted turn-note">${t("cmpNoMatches")}</p>`;
  const small = [
    [A, sa],
    [B, sb],
  ]
    .filter(([, s]) => s.total > 0 && s.total < 10)
    .map(([d]) => `<p class="muted turn-note">${fmt("cmpSmall", { v: "v" + d.version })}</p>`)
    .join("");
  const compare = deck.battles.length
    ? `<div class="compare-box"><div class="compare-head"><strong>${t("compareTitle")}</strong><select class="header-select" data-cmp="a" aria-label="${escapeHTML(t("compareTitle"))} A">${opts(cmp.a)}</select><span aria-hidden="true">→</span><select class="header-select" data-cmp="b" aria-label="${escapeHTML(t("compareTitle"))} B">${opts(cmp.b)}</select></div><div class="turn-grid">${pane(A, sa)}${pane(B, sb)}</div>${deltaText}${small}<h3 class="compare-sub">${t("cmpCardsTitle")}</h3>${diffBlock(A, B)}</div>`
    : "";
  box.innerHTML = `<details class="card battles-card versions-card"${versionsOpen[key] ? " open" : ""}><summary><h2>${t("versionsTitle")} <span class="count-pill">${fam.length}</span></h2></summary><div class="versions-body"><p class="muted line-sub">${t("versionsSub")}</p><ul class="version-list">${rows}</ul>${compare}</div></details>`;
  const det = box.querySelector("details");
  det.addEventListener("toggle", () => {
    versionsOpen[key] = det.open;
  });
  box.querySelectorAll("[data-cmp]").forEach((sel) =>
    sel.addEventListener("change", () => {
      versionCmp[key] = { ...versionCmp[key], [sel.dataset.cmp]: sel.value, forDeck: deck.id };
      renderVersionsCard(boxId, deck);
    }),
  );
  box.querySelectorAll("[data-version-open]").forEach((b) =>
    b.addEventListener("click", () => {
      if (state.active) {
        showToast(t("openBlocked"));
        return;
      }
      currentSummaryId = b.dataset.versionOpen;
      renderAll();
      window.scrollTo({ top: 0, behavior: "smooth" });
    }),
  );
  box
    .querySelectorAll("[data-version-resume]")
    .forEach((b) => b.addEventListener("click", () => reopenDeck(b.dataset.versionResume)));
  box
    .querySelectorAll("[data-version-delete]")
    .forEach((b) => b.addEventListener("click", () => deleteVersion(b.dataset.versionDelete)));
}

/* ---------- excluir / descartar versão, limpar dados ---------- */
function deleteVersion(id) {
  const d = allDecks().find((x) => x.id === id);
  if (!d) return;
  if (d === state.active)
    confirmAction(
      t("discardTitle"),
      fmt("discardAsk", { v: "v" + d.version, name: d.name, n: d.battles.length }),
      t("yesDiscard"),
      "discardActive",
    );
  else
    confirmAction(
      t("delete"),
      fmt("deleteVersionAsk", { v: "v" + d.version, name: d.name }),
      t("yesDelete"),
      "delete",
      d.id,
    );
}
