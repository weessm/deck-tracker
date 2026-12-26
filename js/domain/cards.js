"use strict";

function cardsTotal(cards) {
  return (cards || []).reduce((n, c) => n + c.qty, 0);
}

function cardsToText(cards) {
  return (cards || []).map((c) => `${c.qty} ${c.name}`).join("\n");
}

function parseCards(text) {
  const map = new Map();
  text.split(/\r?\n/).forEach((raw) => {
    const line = raw
      .replace(/^[\s\-*•]+/, "")
      .trim()
      .replace(/\s+/g, " ");
    if (!line) return;
    let qty = 1,
      name = line,
      m;
    if ((m = line.match(/^(\d{1,3})\s*[x×]?\s+(.+)$/i))) {
      qty = +m[1];
      name = m[2];
    } else if ((m = line.match(/^(.+?)\s+[x×]\s*(\d{1,3})$/i))) {
      name = m[1];
      qty = +m[2];
    }
    name = name.trim().slice(0, 60);
    if (!name) return;
    qty = Math.min(99, Math.max(1, qty));
    const k = normKey(name),
      o = map.get(k);
    if (o) o.qty = Math.min(99, o.qty + qty);
    else map.set(k, { name, qty });
  });
  return [...map.values()];
}
