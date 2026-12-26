"use strict";

/* ---------- quem começou ---------- */
function turnStats(battles) {
  const g = () => ({ win: 0, draw: 0, loss: 0, total: 0, winRate: 0 }),
    r = { first: g(), second: g(), unknown: 0 };
  battles.forEach((b) => {
    if (b.first !== "first" && b.first !== "second") {
      r.unknown++;
      return;
    }
    r[b.first][b.result]++;
    r[b.first].total++;
  });
  ["first", "second"].forEach((k) => {
    r[k].winRate = r[k].total ? (r[k].win / r[k].total) * 100 : 0;
  });
  return r;
}

function handStats(battles) {
  const g = () => ({ win: 0, draw: 0, loss: 0, total: 0, winRate: 0 }),
    r = { ok: g(), bad: g(), unknown: 0 };
  battles.forEach((b) => {
    if (typeof b.badHand !== "boolean") {
      r.unknown++;
      return;
    }
    const k = b.badHand ? "bad" : "ok";
    r[k][b.result]++;
    r[k].total++;
  });
  ["ok", "bad"].forEach((k) => {
    r[k].winRate = r[k].total ? (r[k].win / r[k].total) * 100 : 0;
  });
  return r;
}

function ratingLevel(rate) {
  return rate >= 65 ? 5 : rate >= 55 ? 4 : rate >= 45 ? 3 : rate >= 35 ? 2 : 1;
}

function stats(battles) {
  const s = { win: 0, draw: 0, loss: 0 };
  let cur = 0,
    maxStreak = 0,
    curLoss = 0,
    maxLossStreak = 0;
  battles.forEach((b) => {
    s[b.result]++;
    if (b.result === "win") {
      cur++;
      curLoss = 0;
      if (cur > maxStreak) maxStreak = cur;
    } else if (b.result === "loss") {
      cur = 0;
      curLoss++;
      if (curLoss > maxLossStreak) maxLossStreak = curLoss;
    }
  });
  const total = battles.length;
  return {
    ...s,
    total,
    maxStreak,
    maxLossStreak,
    winRate: total ? (s.win / total) * 100 : 0,
    drawRate: total ? (s.draw / total) * 100 : 0,
    lossRate: total ? (s.loss / total) * 100 : 0,
  };
}

function matchupData(battles) {
  const map = new Map();
  battles.forEach((b) => {
    const k = normKey(b.opponent);
    if (!map.has(k)) map.set(k, { name: b.opponent, win: 0, draw: 0, loss: 0, total: 0 });
    const m = map.get(k);
    m[b.result]++;
    m.total++;
  });
  const all = [...map.values()].map((m) => ({
    ...m,
    rate: (m.win / m.total) * 100,
    score: ((m.win + 1) / (m.total + 2)) * 100,
    lossScore: ((m.loss + 1) / (m.total + 2)) * 100,
  }));
  return {
    best: [...all].sort((a, b) => b.rate - a.rate || b.total - a.total),
    reliable: all
      .filter((m) => m.total >= 3)
      .sort((a, b) => b.score - a.score || b.total - a.total),
    worst: all
      .filter((m) => m.total >= 3)
      .sort((a, b) => b.lossScore - a.lossScore || b.total - a.total),
  };
}
