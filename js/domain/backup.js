"use strict";

function cleanDeck(d, usedIds, isFinished, legacy) {
  if (!d || typeof d !== "object" || typeof d.name !== "string" || !Array.isArray(d.battles))
    return null;
  const name = d.name.trim().slice(0, 80);
  if (!name) return null;
  let id = typeof d.id === "string" && /^[\w-]{1,64}$/.test(d.id) ? d.id : makeId();
  while (usedIds.has(id)) id = makeId();
  usedIds.add(id);
  const num = (v) => (Number.isFinite(v) ? v : Date.now());
  const battles = d.battles
    .map((b) =>
      b &&
      typeof b === "object" &&
      ["win", "draw", "loss"].includes(b.result) &&
      typeof b.opponent === "string" &&
      b.opponent.trim()
        ? {
            opponent: b.opponent.trim().slice(0, 80),
            result: b.result,
            at: num(b.at),
            ...(b.first === "first" || b.first === "second" ? { first: b.first } : {}),
            ...(typeof b.badHand === "boolean" && !(legacy && b.badHand === false)
              ? { badHand: b.badHand }
              : {}),
          }
        : null,
    )
    .filter(Boolean);
  const image =
    typeof d.image === "string" &&
    /^data:image\/(jpeg|png|webp|gif);base64,[A-Za-z0-9+\/=]+$/.test(d.image)
      ? d.image
      : null;
  const version = Number.isInteger(d.version) && d.version > 0 && d.version < 1000 ? d.version : 0;
  const cards = Array.isArray(d.cards)
    ? d.cards
        .filter(
          (c) =>
            c &&
            typeof c.name === "string" &&
            c.name.trim() &&
            Number.isInteger(c.qty) &&
            c.qty > 0 &&
            c.qty <= 99,
        )
        .slice(0, 150)
        .map((c) => ({ name: c.name.trim().replace(/\s+/g, " ").slice(0, 60), qty: c.qty }))
    : [];
  const note = typeof d.note === "string" ? d.note.trim().slice(0, 600) : "";
  const deck = {
    id,
    name,
    version,
    cards,
    battles,
    startedAt: num(d.startedAt),
    image,
    ...(note ? { note } : {}),
  };
  if (isFinished) deck.finishedAt = num(d.finishedAt);
  return deck;
}

function parseBackup(raw) {
  const src =
    raw && typeof raw === "object" && raw.data && typeof raw.data === "object" ? raw.data : raw;
  if (
    !src ||
    typeof src !== "object" ||
    !Array.isArray(src.finished) ||
    (raw.app && raw.app !== "DeckTracker")
  )
    throw new Error("format");
  const legacy = !(raw && raw.version >= 2),
    usedIds = new Set(),
    finished = src.finished.map((d) => cleanDeck(d, usedIds, true, legacy)).filter(Boolean),
    active = src.active ? cleanDeck(src.active, usedIds, false, legacy) : null;
  const opponents = Array.isArray(src.opponents)
    ? [
        ...new Set(
          src.opponents
            .filter((s) => typeof s === "string")
            .map((s) => s.trim().slice(0, 80))
            .filter(Boolean),
        ),
      ].slice(0, 500)
    : [];
  return { finished, active, opponents };
}
