"use strict";
// sem o Chart.js (rede ou bloqueador), o app segue sem gráficos
if (!window.Chart) window.Chart = class { destroy() {} };

function renderStats(target, battles, active, deckTarget) {
  const s = stats(battles),
    m = matchupData(battles),
    p = target.id;
  for (const k of [p, p + "-line"])
    if (charts[k]) {
      charts[k].destroy();
      delete charts[k];
    }
  target.innerHTML = `${active && s.total ? `<div class="undo-row"><button class="button ghost text-button" id="undoButton">${ICONS.undo} ${t("undo")}</button></div>` : ""}
      <div class="stats-grid">
      ${statCard(t("total"), s.total, "")}${statCard(t("winRate"), s.winRate.toFixed(1) + "%", "win")}${statCard(t("drawRate"), s.drawRate.toFixed(1) + "%", "draw")}${statCard(t("lossRate"), s.lossRate.toFixed(1) + "%", "loss")}${statCard(t("streak"), s.maxStreak, "streak", `tip-${p}-streak`, t("streakTip"))}${statCard(t("streakLoss"), s.maxLossStreak, "streakloss", `tip-${p}-streakloss`, t("streakLossTip"))}
      </div>
      <div class="analytics-grid"><section class="card chart-card"><h2>${t("distribution")}</h2>${s.total ? `<div class="chart-wrap"><canvas class="result-chart" role="img" aria-label="${escapeHTML(t("distribution"))}"></canvas></div>${chartLegend(s)}` : `<div class="empty-state">${t("noData")}</div>`}</section>
      <section class="card matchup-card"><div class="matchup-block">${matchupHeading(p + "-best", t("best"), t("bestTip"))}${matchupRows(m.best, "best")}</div>
      <div class="matchup-block">${matchupHeading(p + "-reliable", t("reliable"), t("reliableTip"))}${m.reliable.length ? matchupRows(m.reliable, "reliable") : `<div class="empty-state">${t("noReliable")}</div>`}</div>
      <div class="matchup-block">${matchupHeading(p + "-worst", t("worst"), t("worstTip"))}${m.worst.length ? matchupRows(m.worst, "worst") : `<div class="empty-state">${t("noWorst")}</div>`}</div></section></div>${turnCard(battles, active)}${handCard(battles, active)}${s.total ? `<section class="card line-card"><h2>${t("evolution")}</h2><p class="muted line-sub">${t("evolutionSub")}</p>${lineLegend()}<div class="line-wrap"><canvas class="evolution-chart" role="img" aria-label="${escapeHTML(t("evolution"))}"></canvas></div></section>` : ""}${battleListCard(battles, deckTarget)}`;
  if (active && s.total) $("undoButton").addEventListener("click", undoPrompt);
  const log = target.querySelector(".battles-card");
  if (log) {
    log.addEventListener("toggle", () => {
      battlesOpen[deckTarget] = log.open;
    });
    log
      .querySelectorAll("[data-battle-edit]")
      .forEach((b) =>
        b.addEventListener("click", () => openBattleEdit(deckTarget, +b.dataset.battleEdit)),
      );
    log
      .querySelectorAll("[data-battle-del]")
      .forEach((b) =>
        b.addEventListener("click", () => confirmBattleDelete(deckTarget, +b.dataset.battleDel)),
      );
  }
  if (s.total) {
    const lineCanvas = target.querySelector(".evolution-chart");
    if (lineCanvas) evolutionChart(lineCanvas, battles, p + "-line");
  }
  if (s.total) {
    const canvas = target.querySelector(".result-chart");
    if (canvas) {
      const css = getComputedStyle(document.documentElement),
        v = (n) => css.getPropertyValue(n).trim();
      charts[p] = new Chart(canvas, {
        type: "doughnut",
        data: {
          labels: [t("victory"), t("draw"), t("defeat")],
          datasets: [
            {
              data: [s.win, s.draw, s.loss],
              backgroundColor: [v("--win"), v("--draw"), v("--loss")],
              borderColor: v("--surface"),
              borderWidth: 3,
              hoverOffset: 5,
            },
          ],
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: { legend: { display: false } },
        },
      });
    }
  }
}

function evolutionChart(canvas, battles, key) {
  const css = getComputedStyle(document.documentElement),
    v = (n) => css.getPropertyValue(n).trim(),
    muted = v("--muted"),
    grid = v("--border"),
    col = { win: v("--win"), draw: v("--draw"), loss: v("--loss") };
  const balance = [0];
  battles.forEach((x) =>
    balance.push(
      balance[balance.length - 1] + (x.result === "win" ? 1 : x.result === "loss" ? -1 : 0),
    ),
  );
  const stepColor = (from, to) => (to > from ? col.win : to < from ? col.loss : col.draw),
    signed = (n) => (n > 0 ? `+${n}` : `${n}`),
    pointColors = balance.map((y, i) => (i ? stepColor(balance[i - 1], y) : muted));
  charts[key] = new Chart(canvas, {
    type: "line",
    data: {
      labels: balance.map((_, i) => i),
      datasets: [
        {
          data: balance,
          borderWidth: 3,
          borderColor: col.draw,
          borderJoinStyle: "round",
          segment: { borderColor: (c) => stepColor(c.p0.parsed.y, c.p1.parsed.y) },
          pointRadius: battles.length > 30 ? 0 : 3.5,
          pointHoverRadius: 6,
          pointBackgroundColor: pointColors,
          pointBorderColor: pointColors,
        },
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      interaction: { mode: "index", intersect: false },
      scales: {
        x: {
          title: { display: true, text: t("battleNo"), color: muted },
          ticks: { color: muted },
          grid: { color: grid },
        },
        y: {
          suggestedMin: -1,
          suggestedMax: 1,
          title: { display: true, text: t("balanceAxis"), color: muted },
          ticks: { precision: 0, color: muted },
          grid: {
            color: (c) => (c.tick.value === 0 ? muted : grid),
            lineWidth: (c) => (c.tick.value === 0 ? 2 : 1),
          },
        },
      },
      plugins: {
        legend: { display: false },
        tooltip: {
          displayColors: false,
          callbacks: {
            title: (i) => (i[0].dataIndex ? `${t("battleNo")} ${i[0].dataIndex}` : t("start")),
            afterTitle: (i) => (i[0].dataIndex ? battles[i[0].dataIndex - 1].opponent : []),
            label: (c) => `${t("balanceLabel")}: ${signed(c.parsed.y)}`,
            afterLabel: (c) =>
              c.dataIndex
                ? t(
                    { win: "victory", draw: "draw", loss: "defeat" }[
                      battles[c.dataIndex - 1].result
                    ],
                  )
                : [],
          },
        },
      },
    },
  });
}

function lineLegend() {
  return `<ul class="line-legend"><li class="win"><span class="legend-dot" aria-hidden="true"></span>${t("legendUp")}</li><li class="draw"><span class="legend-dot" aria-hidden="true"></span>${t("legendFlat")}</li><li class="loss"><span class="legend-dot" aria-hidden="true"></span>${t("legendDown")}</li></ul>`;
}

function chartLegend(s) {
  return `<ul class="chart-legend">${[
    ["win", "victory", s.win],
    ["draw", "draw", s.draw],
    ["loss", "defeat", s.loss],
  ]
    .map(
      ([kind, label, n]) =>
        `<li class="legend-item ${kind}"><span class="legend-name"><span class="legend-dot" aria-hidden="true"></span>${escapeHTML(t(label))}</span><strong class="legend-count">${n}</strong></li>`,
    )
    .join("")}</ul>`;
}
