"use strict";

function allDecks() {
  return [...state.finished, ...(state.active ? [state.active] : [])];
}

/* ---------- versões do deck ---------- */
function familyDecks(d) {
  const k = normKey(d.name);
  return allDecks()
    .filter((x) => normKey(x.name) === k)
    .sort((a, b) => a.version - b.version);
}

function nextVersion(name) {
  const k = normKey(name);
  return (
    allDecks()
      .filter((x) => normKey(x.name) === k)
      .reduce((m, x) => Math.max(m, x.version || 0), 0) + 1
  );
}

function deckImage(d) {
  if (d.image) return d.image;
  const withImg = familyDecks(d).filter((x) => x.image);
  return withImg.length ? withImg[withImg.length - 1].image : null;
}

function normalizeVersions() {
  const fams = new Map();
  allDecks().forEach((d) => {
    const k = normKey(d.name);
    if (!fams.has(k)) fams.set(k, []);
    fams.get(k).push(d);
    if (!Array.isArray(d.cards)) d.cards = [];
  });
  fams.forEach((list) => {
    const used = new Set();
    list.sort((a, b) => (a.startedAt || 0) - (b.startedAt || 0));
    const famName = list[0].name.trim().replace(/\s+/g, " ");
    list.forEach((d) => {
      d.name = famName;
    });
    list.forEach((d) => {
      if (Number.isInteger(d.version) && d.version > 0 && !used.has(d.version)) used.add(d.version);
      else d.version = 0;
    });
    let n = 1;
    list.forEach((d) => {
      if (!d.version) {
        while (used.has(n)) n++;
        d.version = n;
        used.add(n);
      }
    });
  });
}

function cardsDiff(a, b) {
  const ma = new Map(a.map((c) => [normKey(c.name), c])),
    mb = new Map(b.map((c) => [normKey(c.name), c])),
    added = [],
    removed = [],
    changed = [];
  b.forEach((c) => {
    const o = ma.get(normKey(c.name));
    if (!o) added.push(c);
    else if (o.qty !== c.qty) changed.push({ name: c.name, from: o.qty, to: c.qty });
  });
  a.forEach((c) => {
    if (!mb.has(normKey(c.name))) removed.push(c);
  });
  return { added, removed, changed };
}

function findDeck(target) {
  return target === "active" ? state.active : state.finished.find((d) => d.id === target);
}
