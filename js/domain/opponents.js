"use strict";

function canonicalOpponent(name) {
  const clean = name.trim().replace(/\s+/g, " "),
    key = normKey(clean);
  return state.opponents.find((n) => normKey(n) === key) || clean;
}

function registerOpponent(name) {
  const c = canonicalOpponent(name);
  if (!state.opponents.includes(c)) state.opponents.push(c);
  return c;
}

function normalizeData() {
  const before = snapshot(),
    canon = new Map();
  let migrated = false;
  if (!(state.schema >= 2)) {
    allDecks().forEach((d) =>
      d.battles.forEach((b) => {
        if (b.badHand === false) delete b.badHand;
      }),
    );
    state.schema = 2;
    migrated = true;
  }
  state.opponents = state.opponents.filter((n) => {
    const k = normKey(n);
    if (canon.has(k)) return false;
    canon.set(k, n);
    return true;
  });
  allDecks().forEach((d) =>
    d.battles.forEach((b) => {
      const k = normKey(b.opponent);
      if (!canon.has(k)) {
        const c = b.opponent.trim().replace(/\s+/g, " ");
        canon.set(k, c);
        state.opponents.push(c);
      }
      b.opponent = canon.get(k);
    }),
  );
  normalizeVersions();
  return migrated || snapshot() !== before;
}

/* ---------- gerenciar decks oponentes ---------- */
function opponentCounts() {
  const map = new Map();
  state.opponents.forEach((n) => map.set(normKey(n), { name: n, total: 0 }));
  allDecks().forEach((d) =>
    d.battles.forEach((b) => {
      const k = normKey(b.opponent);
      if (!map.has(k)) map.set(k, { name: b.opponent, total: 0 });
      map.get(k).total++;
    }),
  );
  return [...map.values()].sort((a, b) => b.total - a.total || a.name.localeCompare(b.name));
}
