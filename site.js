(() => {
  "use strict";
  const root = document.documentElement;
  const STORAGE_KEY = "deckPerformanceTracker.v1";
  const getSavedState = () => {
    try { return JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}"); }
    catch (e) { return {}; }
  };
  const saved = getSavedState();
  const preferred = saved.theme || localStorage.getItem("deckTrackerTheme");
  const initialTheme = preferred || (matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark");
  const syncTheme = (theme) => {
    root.dataset.theme = theme;
    const button = document.getElementById("themeToggle");
    if (button) {
      button.textContent = theme === "dark" ? "☼" : "☾";
      button.setAttribute("aria-label", "Alternar tema");
      button.setAttribute("title", "Alternar tema");
    }
  };
  const saveTheme = (theme) => {
    const state = getSavedState();
    state.theme = theme;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    localStorage.setItem("deckTrackerTheme", theme);
  };
  syncTheme(initialTheme);
  const themeButton = document.getElementById("themeToggle");
  if (themeButton) themeButton.addEventListener("click", () => {
    const next = root.dataset.theme === "dark" ? "light" : "dark";
    syncTheme(next);
    saveTheme(next);
  });
  const language = document.getElementById("language");
  if (language) {
    language.value = localStorage.getItem("deckTrackerLanguage") || "pt-BR";
    language.addEventListener("change", () => localStorage.setItem("deckTrackerLanguage", language.value));
  }
  const dataButton = document.getElementById("dataButton");
  if (dataButton) dataButton.addEventListener("click", () => { window.location.href = "index.html"; });
})();
