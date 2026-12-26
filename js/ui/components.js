"use strict";

let tipSeq = 0;

function helpTip(key, labelKey) {
  const id = "tip-x" + ++tipSeq;
  return `<button class="help-tip" type="button" aria-label="${escapeHTML(t(labelKey))}" aria-describedby="${id}">?<span class="tooltip" role="tooltip" id="${id}">${escapeHTML(t(key))}</span></button>`;
}

function pairCard(o) {
  const [a, b] = o.boxes,
    has = a.g.total || b.g.total;
  if (!has && !o.showEmpty) return "";
  const lead =
    a.g.total && b.g.total && a.g.winRate !== b.g.winRate
      ? a.g.winRate > b.g.winRate
        ? a.k
        : b.k
      : null;
  const box = (x) =>
    `<div class="turn-box${x.g.total ? "" : " empty"}${lead === x.k ? " lead" : ""}"><span class="turn-label">${t(x.label)}</span><strong class="turn-rate">${x.g.total ? x.g.winRate.toFixed(1) + "%" : "—"}</strong><span class="turn-meta">${x.g.total ? `${matchesLabel(x.g.total)} · <span class="rec win">${x.g.win}${t("winInitial")}</span> / <span class="rec draw">${x.g.draw}${t("drawInitial")}</span> / <span class="rec loss">${x.g.loss}${t("lossInitial")}</span>` : t("turnNoGames")}</span></div>`;
  return `<section class="card turn-card"><h2>${t(o.title)}${helpTip(o.tip, o.title)}</h2><p class="muted line-sub">${t(o.sub)}</p>${has ? `<div class="turn-grid">${box(a)}${box(b)}</div>${o.note ? `<p class="muted turn-note">${o.note}</p>` : ""}` : `<div class="empty-state">${t(o.empty)}</div>`}</section>`;
}

function turnCard(battles, active) {
  if (!battles.length) return "";
  const tr = turnStats(battles);
  return pairCard({
    tip: "turnTip",
    title: "turnTitle",
    sub: "turnSub",
    empty: "turnNoData",
    showEmpty: active,
    boxes: [
      { k: "first", label: "turnBoxFirst", g: tr.first },
      { k: "second", label: "turnBoxSecond", g: tr.second },
    ],
    note: tr.unknown ? fmt("turnUnknown", { matches: matchesLabel(tr.unknown) }) : "",
  });
}

function handCard(battles, active) {
  if (!battles.length) return "";
  const h = handStats(battles),
    known = h.ok.total + h.bad.total;
  const note = [
    known
      ? fmt("handFreq", {
          pct: Math.round((h.bad.total / known) * 100),
          n: h.bad.total,
          m: known,
        })
      : "",
    known && h.unknown ? fmt("turnUnknown", { matches: matchesLabel(h.unknown) }) : "",
  ]
    .filter(Boolean)
    .join(" ");
  return pairCard({
    tip: "handTip",
    title: "handTitle",
    sub: "handSub",
    empty: "handNoData",
    showEmpty: active,
    boxes: [
      { k: "ok", label: "handBoxOk", g: h.ok },
      { k: "bad", label: "handBoxBad", g: h.bad },
    ],
    note,
  });
}

function versionTag(d, large) {
  return familyDecks(d).length > 1
    ? `<span class="version-tag${large ? " version-lg" : ""}">v${d.version}</span>`
    : "";
}

function setVersionTag(id, deck) {
  const el = $(id);
  el.textContent = `v${deck.version}`;
  el.classList.toggle("hidden", familyDecks(deck).length < 2);
}

function makeCombo(inputId, optionsId, toggleId) {
  const input = $(inputId),
    box = $(optionsId),
    wrap = input.closest(".combo-wrap");
  const set = (open) => {
    box.classList.toggle("hidden", !open);
    input.setAttribute("aria-expanded", String(open));
    wrap.classList.toggle("open", open);
  };
  const render = (showAll) => {
    const query = showAll ? "" : normKey(input.value),
      matches = state.opponents.filter((n) => normKey(n).includes(query)).slice(0, 8);
    box.innerHTML = matches
      .map(
        (n) => `<button type="button" class="combo-option" role="option">${escapeHTML(n)}</button>`,
      )
      .join("");
    box.querySelectorAll("button").forEach((b) =>
      b.addEventListener("click", () => {
        input.value = b.textContent;
        set(false);
        input.focus();
        input.dispatchEvent(new Event("input"));
      }),
    );
    set(matches.length > 0);
  };
  input.addEventListener("input", () => render(false));
  input.addEventListener("click", () => render(false));
  input.addEventListener("keydown", (e) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      render(false);
      const first = box.querySelector("button");
      if (first) first.focus();
    }
  });
  $(toggleId).addEventListener("click", () => {
    if (box.classList.contains("hidden")) {
      render(true);
      input.focus();
    } else set(false);
  });
  wrap.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !box.classList.contains("hidden")) {
      e.preventDefault();
      e.stopPropagation();
      set(false);
      input.focus();
    }
  });
  document.addEventListener("click", (e) => {
    if (!wrap.contains(e.target)) set(false);
  });
  return { set, render };
}

function setOpponentOptions(open) {
  if (modalCombo) modalCombo.set(open);
}

function confirmAction(title, message, button, action, id) {
  $("confirmTitle").textContent = title;
  $("confirmMessage").textContent = message;
  $("confirmAccept").textContent = button;
  const type = /^(delete|discard|clear)/.test(action) ? "danger" : /^(undo|merge)/.test(action) ? "warning" : "info";
  $("confirmDialog").dataset.type = type;
  $("confirmIcon").innerHTML = ICONS[type];
  $("confirmAccept").className = `button ${type === "danger" ? "danger" : "primary"}`;
  $("confirmBackup").classList.toggle("hidden", action !== "clearAll");
  $("confirmDialog").dataset.action = action;
  if (id) $("confirmDialog").dataset.id = id;
  $("confirmDialog").showModal();
}

function statCard(label, value, kind, tipId, tipText) {
  const tip = tipId
    ? `<button class="help-tip" type="button" aria-label="${escapeHTML(label)}" aria-describedby="${tipId}">?<span class="tooltip" role="tooltip" id="${tipId}">${escapeHTML(tipText)}</span></button>`
    : "";
  return `<div class="stat-card"><div class="stat-label"><span>${escapeHTML(label)}</span>${tip}</div><div class="stat-value ${kind}">${value}</div></div>`;
}

function matchupHeading(id, title, tip) {
  return `<div class="matchup-title"><h3>${escapeHTML(title)}</h3><button class="help-tip" type="button" aria-label="${escapeHTML(title)}" aria-describedby="tip-${id}">?<span class="tooltip" role="tooltip" id="tip-${id}">${escapeHTML(tip)}</span></button></div>`;
}

function matchupRows(items, kind) {
  if (!items.length) return `<div class="empty-state">${t("noData")}</div>`;
  return `<div class="matchup-list">${items
    .map((m) => {
      const value = kind === "reliable" ? m.rate : kind === "worst" ? m.lossScore : m.rate;
      const extra =
        kind === "reliable"
          ? ` · ${t("score")}: ${m.score.toFixed(1)}%`
          : kind === "worst"
            ? ` · ${t("score")}: ${m.lossScore.toFixed(1)}%`
            : "";
      return `<div class="matchup-row"><span class="matchup-name">${escapeHTML(m.name)}</span><span class="matchup-rate${kind === "worst" ? " loss" : ""}">${value.toFixed(1)}%</span><span class="matchup-detail">${matchesLabel(m.total)} · <span class="rec win">${m.win}${t("winInitial")}</span> / <span class="rec draw">${m.draw}${t("drawInitial")}</span> / <span class="rec loss">${m.loss}${t("lossInitial")}</span>${extra}</span></div>`;
    })
    .join("")}</div>`;
}

function showToast(message, opts = {}) {
  const el = $("toast"),
    msg = document.createElement("span");
  msg.textContent = message;
  el.replaceChildren(msg);
  el.classList.toggle("has-action", !!opts.label);
  if (opts.label) {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "toast-action";
    b.textContent = opts.label;
    b.addEventListener("click", () => {
      clearTimeout(toastTimer);
      el.classList.remove("show");
      if (opts.onAction) opts.onAction();
    });
    el.append(b);
  }
  el.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove("show"), opts.duration || 2400);
}
