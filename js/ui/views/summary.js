"use strict";

function startNewVersion() {
  const src = state.finished.find((d) => d.id === currentSummaryId);
  if (!src) return;
  if (state.active) {
    showToast(t("versionBlocked"));
    return;
  }
  state.active = {
    id: makeId(),
    name: src.name,
    version: nextVersion(src.name),
    cards: (src.cards || []).map((c) => ({ ...c })),
    battles: [],
    startedAt: Date.now(),
    image: null,
  };
  currentSummaryId = null;
  cardsOpen.active = true;
  saveState();
  renderAll();
  window.scrollTo({ top: 0, behavior: "smooth" });
  showToast(fmt("versionStarted", { v: `v${state.active.version}` }), { duration: 6000 });
}

function reopenDeck(id) {
  const index = state.finished.findIndex((d) => d.id === id);
  if (index < 0) return;
  if (state.active) {
    showToast(t("reopenBlocked"));
    return;
  }
  const [deck] = state.finished.splice(index, 1);
  delete deck.finishedAt;
  state.active = deck;
  currentSummaryId = null;
  saveState();
  renderAll();
  window.scrollTo({ top: 0, behavior: "smooth" });
  showToast(t("reopenToast"));
}

/* ---------- resumo do deck ---------- */
const NOTE_ICON =
  '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>';

function summaryRows(deck) {
  const b = deck.battles,
    s = stats(b),
    rows = [];
  if (!s.total)
    return { rows: [{ label: "smOverview", html: escapeHTML(t("smEmpty")) }], level: 0 };
  const rec = (x) =>
    `<span class="rec win">${x.win}${t("winInitial")}</span> / <span class="rec draw">${x.draw}${t("drawInitial")}</span> / <span class="rec loss">${x.loss}${t("lossInitial")}</span>`;
  const bold = (v) => `<strong>${v}</strong>`,
    signed = (n) => (n > 0 ? `+${n}` : n < 0 ? `−${Math.abs(n)}` : "0"),
    pts = (x) => `${x > 0 ? "+" : x < 0 ? "−" : ""}${Math.abs(x).toFixed(1)}`,
    ptsI = (x) => `${x > 0 ? "+" : x < 0 ? "−" : ""}${Math.abs(Math.round(x))}`;
  const m = matchupData(b),
    level = ratingLevel(s.winRate),
    faced = m.best.length,
    warn = (k) => ` <span class="sum-warn">${t(k)}</span>`;
  rows.push({
    label: "smOverview",
    html:
      fmt("smOverviewText", {
        matches: matchesLabel(s.total),
        rec: rec(s),
        rate: s.winRate.toFixed(1),
        level: bold(t("lvl" + level)),
        range: t("lvlRange" + level),
        faced: faced === 1 ? t("smFaced1") : fmt("smFacedN", { n: faced }),
      }) + (s.total < 10 ? warn("smSmall") : ""),
  });
  const cmpKey =
    s.maxStreak > s.maxLossStreak
      ? "smStreakWin"
      : s.maxLossStreak > s.maxStreak
        ? "smStreakLoss"
        : "smStreakEven";
  rows.push({
    label: "smStreaks",
    html: fmt("smStreaksText", {
      w: bold(s.maxStreak),
      l: bold(s.maxLossStreak),
      cmp: t(cmpKey),
    }),
  });
  const evo = [];
  if (s.total >= 10) {
    const half = Math.floor(s.total / 2),
      rate = (a) => (a.filter((x) => x.result === "win").length / a.length) * 100,
      r1 = rate(b.slice(0, half)),
      r2 = rate(b.slice(half)),
      diff = r2 - r1;
    evo.push(
      fmt("smEvolutionHalves", {
        a: r1.toFixed(0),
        b: r2.toFixed(0),
        trend: fmt(diff >= 10 ? "smTrendUp" : diff <= -10 ? "smTrendDown" : "smTrendFlat", {
          d: Math.abs(diff).toFixed(0),
        }),
      }),
    );
  }
  if (s.total >= 3) {
    let bal = 0,
      peak = { v: 0, i: 0 },
      low = { v: 0, i: 0 };
    b.forEach((x, i) => {
      bal += x.result === "win" ? 1 : x.result === "loss" ? -1 : 0;
      if (bal > peak.v) peak = { v: bal, i: i + 1 };
      if (bal < low.v) low = { v: bal, i: i + 1 };
    });
    const where = (i) => (i ? fmt("smAt", { i }) : t("smStart"));
    evo.push(
      fmt("smBalance", {
        final: bold(signed(bal)),
        peak: signed(peak.v),
        pw: where(peak.i),
        valley: signed(low.v),
        vw: where(low.i),
      }),
    );
  }
  if (evo.length) rows.push({ label: "smEvolution", html: evo.join(" ") });
  const prev = familyDecks(deck)
    .filter((x) => x.version < deck.version)
    .pop();
  if (prev && prev.battles.length) {
    const ps = stats(prev.battles);
    let html = fmt("smVersionText", {
      rate: s.winRate.toFixed(1),
      prevRate: ps.winRate.toFixed(1),
      prev: "v" + prev.version,
      d: pts(s.winRate - ps.winRate),
    });
    const ca = prev.cards || [],
      cb = deck.cards || [];
    if (ca.length && cb.length) {
      const df = cardsDiff(ca, cb);
      html +=
        " " +
        (df.added.length || df.removed.length || df.changed.length
          ? fmt("smCardsDiff", { a: df.added.length, r: df.removed.length, c: df.changed.length })
          : t("smCardsSame"));
    }
    if (Math.min(s.total, ps.total) < 10) html += warn("smVersionSmall");
    rows.push({ label: "smVersion", html });
  }
  const side = (g) =>
    g.total
      ? fmt("smSide", { rate: g.winRate.toFixed(0), matches: matchesLabel(g.total), rec: rec(g) })
      : t("smNoMatches");
  const tr = turnStats(b),
    tk = tr.first.total + tr.second.total;
  if (tk) {
    let cmp;
    if (tr.first.total && tr.second.total) {
      const d = tr.first.winRate - tr.second.winRate,
        big = Math.abs(d) >= 15,
        ad = Math.abs(d).toFixed(0);
      cmp = big
        ? fmt(d > 0 ? "smTurnFirst" : "smTurnSecond", { d: ad })
        : fmt("smTurnEven", { d: ad });
      if (big && Math.min(tr.first.total, tr.second.total) < 5) cmp += warn("smSideSmall");
    } else cmp = t("smTurnOne");
    rows.push({
      label: "smTurn",
      html: fmt("smTurnText", {
        first: side(tr.first),
        second: side(tr.second),
        cmp,
        known: tk,
        total: s.total,
      }),
    });
  }
  const hd = handStats(b),
    hk = hd.ok.total + hd.bad.total;
  if (hk) {
    let cmp;
    if (hd.ok.total && hd.bad.total) {
      const d = hd.ok.winRate - hd.bad.winRate,
        ad = Math.abs(d).toFixed(0),
        big = Math.abs(d) >= 15;
      cmp = big
        ? fmt(d > 0 ? "smHandDrop" : "smHandRaise", { d: ad })
        : fmt("smHandEven", { d: ad });
      if (big && Math.min(hd.ok.total, hd.bad.total) < 5) cmp += warn("smSideSmall");
    } else cmp = t("smHandOne");
    rows.push({
      label: "smHand",
      html: fmt("smHandText", {
        ok: side(hd.ok),
        bad: side(hd.bad),
        freq: hd.bad.total
          ? fmt("smHandFreq", {
              pct: Math.round((hd.bad.total / hk) * 100),
              n: hd.bad.total,
              m: hk,
            })
          : "",
        cmp,
        known: hk,
        total: s.total,
      }),
    });
  }
  const rel = m.reliable;
  let mu = fmt("smMatchupsCount", { r: rel.length });
  const line = (key, x) =>
    fmt(key, {
      name: bold(escapeHTML(x.name)),
      rate: x.rate.toFixed(0),
      matches: matchesLabel(x.total),
      d: ptsI(x.rate - s.winRate),
    });
  if (rel.length === 1) mu += " " + line("smOnly", rel[0]);
  else if (rel.length > 1) {
    mu += " " + line("smBest", rel[0]);
    const worst = m.worst.find((x) => normKey(x.name) !== normKey(rel[0].name));
    if (worst) mu += " " + line("smWorst", worst);
  } else mu += " " + t("smNoReliable");
  rows.push({ label: "smMatchups", html: mu });
  return { rows, level };
}

function noteBlock(deck) {
  const label = `<span class="note-label">${NOTE_ICON} ${t("smNote")}</span>`;
  if (editingNote === deck.id)
    return `<div class="player-note">${`<div class="note-head">${label}</div>`}<textarea id="noteInput" maxlength="600" rows="4" placeholder="${escapeHTML(t("smNotePlaceholder"))}" aria-label="${escapeHTML(t("smNote"))}">${escapeHTML(noteDraft)}</textarea><div class="note-actions"><span class="muted" id="noteCount"></span><button class="button secondary" type="button" data-note-cancel>${t("cancel")}</button><button class="button primary" type="button" data-note-save>${t("save")}</button></div></div>`;
  if (deck.note)
    return `<div class="player-note"><div class="note-head">${label}<button class="history-action" type="button" data-note-edit aria-label="${escapeHTML(t("smNoteEdit"))}" title="${escapeHTML(t("smNoteEdit"))}">${PENCIL_ICON}</button></div><p class="note-text">${escapeHTML(deck.note)}</p></div>`;
  return `<button class="note-add" type="button" data-note-edit>${ICONS.plus} ${t("smNoteAdd")}</button>`;
}

function renderSummary(deck) {
  const box = $("performanceSummary");
  if (editingNote && editingNote !== deck.id) editingNote = null;
  const { rows, level } = summaryRows(deck),
    open = summaryOpen[deck.id] ?? true,
    chip = level
      ? `<span class="rating-chip lvl${level}">${escapeHTML(t("lvl" + level))}</span>`
      : "";
  box.innerHTML = `<details class="card battles-card summary-card"${open ? " open" : ""}><summary><h2>${t("sumTitle")}${chip}</h2></summary><div class="summary-body"><dl class="sum-list">${rows.map((r) => `<div class="sum-row"><dt>${t(r.label)}</dt><dd>${r.html}</dd></div>`).join("")}</dl>${noteBlock(deck)}</div></details>`;
  const det = box.querySelector("details");
  det.addEventListener("toggle", () => {
    summaryOpen[deck.id] = det.open;
  });
  box.querySelectorAll("[data-note-edit]").forEach((b) =>
    b.addEventListener("click", () => {
      editingNote = deck.id;
      noteDraft = deck.note || "";
      summaryOpen[deck.id] = true;
      renderSummary(deck);
      const ta = $("noteInput");
      ta.focus();
      ta.setSelectionRange(ta.value.length, ta.value.length);
    }),
  );
  const ta = $("noteInput");
  if (ta) {
    const count = () => {
      $("noteCount").textContent = `${ta.value.length}/600`;
    };
    count();
    ta.addEventListener("input", () => {
      noteDraft = ta.value;
      count();
    });
    box.querySelector("[data-note-cancel]").addEventListener("click", () => {
      editingNote = null;
      renderSummary(deck);
    });
    box.querySelector("[data-note-save]").addEventListener("click", () => {
      const text = ta.value.trim().slice(0, 600);
      if (text) deck.note = text;
      else delete deck.note;
      editingNote = null;
      const ok = saveState();
      renderSummary(deck);
      if (ok) showToast(t("smNoteSaved"));
    });
  }
}

function renderImage(deck) {
  const img = deckImage(deck),
    el = $("summaryImage"),
    label = t(img ? "changeImage" : "addImage");
  el.classList.toggle("hidden", !img);
  if (img) el.src = img;
  else el.removeAttribute("src");
  $("photoPlaceholder").classList.toggle("hidden", !!img);
  $("photoPlaceholder").textContent = deck.name.slice(0, 1).toUpperCase();
  $("photoLabel").textContent = label;
  $("deckPhoto").setAttribute("aria-label", label);
  $("deckPhoto").title = label;
  $("removeImageButton").classList.toggle("hidden", !deck.image);
  $("imageError").textContent = "";
}

function handleImage(e) {
  const file = e.target.files[0];
  e.target.value = "";
  if (!file) return;
  const deck = state.finished.find((d) => d.id === currentSummaryId);
  if (!deck) return;
  if (file.size > 2 * 1024 * 1024) {
    $("imageError").textContent = t("imageTooBig");
    return;
  }
  if (!["image/jpeg", "image/png", "image/webp", "image/gif"].includes(file.type)) {
    $("imageError").textContent = t("imageType");
    return;
  }
  const reader = new FileReader();
  reader.onload = () => {
    const img = new Image();
    img.onload = () => {
      try {
        const scale = Math.min(1, 800 / img.width),
          canvas = document.createElement("canvas");
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext("2d");
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        const data = canvas.toDataURL("image/jpeg", 0.8);
        const old = deck.image;
        deck.image = data;
        if (!saveState()) {
          deck.image = old;
          return;
        }
        renderAll();
        showToast(state.language === "pt-BR" ? "Imagem salva." : "Image saved.");
      } catch (err) {
        $("imageError").textContent = t("imageError");
      }
    };
    img.onerror = () => ($("imageError").textContent = t("imageError"));
    img.src = reader.result;
  };
  reader.onerror = () => ($("imageError").textContent = t("imageError"));
  reader.readAsDataURL(file);
}

function removeImage() {
  const deck = state.finished.find((d) => d.id === currentSummaryId);
  if (!deck) return;
  deck.image = null;
  saveState();
  renderAll();
}
