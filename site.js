(() => {
  "use strict";
  const root = document.documentElement;
  const theme = localStorage.getItem("deckTrackerTheme") || (matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark");
  root.dataset.theme = theme;
  const themeButton = document.getElementById("themeToggle");
  if (themeButton) themeButton.addEventListener("click", () => {
    const next = root.dataset.theme === "dark" ? "light" : "dark";
    root.dataset.theme = next;
    localStorage.setItem("deckTrackerTheme", next);
  });
  const language = document.getElementById("language");
  if (language) {
    language.value = localStorage.getItem("deckTrackerLanguage") || "pt-BR";
    language.addEventListener("change", () => localStorage.setItem("deckTrackerLanguage", language.value));
  }
  const dataButton = document.getElementById("dataButton");
  if (dataButton) dataButton.addEventListener("click", () => { window.location.href = "index.html"; });
})();
