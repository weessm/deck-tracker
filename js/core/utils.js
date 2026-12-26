"use strict";

function t(key) {
  return translations[state.language || "pt-BR"][key] || key;
}

function dateText(value) {
  return new Intl.DateTimeFormat(state.language || "pt-BR", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(value));
}

function escapeHTML(value) {
  return String(value).replace(
    /[&<>"']/g,
    (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c],
  );
}

/* ---------- nomes de oponentes (normalização) ---------- */
function normKey(name) {
  return String(name)
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim()
    .replace(/\s+/g, " ")
    .toLocaleLowerCase();
}

function fmt(key, vars) {
  return t(key).replace(/\{(\w+)\}/g, (_, k) => vars[k] ?? "");
}

function matchesLabel(n) {
  return `${n} ${t(n === 1 ? "match" : "matches")}`;
}

function makeId() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
}
