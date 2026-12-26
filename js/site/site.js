(() => {
  "use strict";
  const root = document.documentElement;
  const STORAGE_KEY = "deckPerformanceTracker.v1";
  const getState = () => {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");
    } catch (e) {
      return {};
    }
  };
  const getLanguage = () =>
    getState().language || localStorage.getItem("deckTrackerLanguage") || "pt-BR";
  const saveLanguage = (language) => {
    const state = getState();
    state.language = language;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    localStorage.setItem("deckTrackerLanguage", language);
  };
  const getTheme = () =>
    getState().theme ||
    localStorage.getItem("deckTrackerTheme") ||
    (matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark");
  const syncTheme = (theme) => {
    root.dataset.theme = theme;
    const button = document.getElementById("themeToggle");
    if (button) {
      button.innerHTML = theme === "dark" ? ICONS.sun : ICONS.moon;
      button.setAttribute("aria-label", "Alternar tema");
      button.setAttribute("title", "Alternar tema");
    }
  };
  const syncThemeStorage = (theme) => {
    const state = getState();
    state.theme = theme;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    localStorage.setItem("deckTrackerTheme", theme);
  };

  const en = EN_PAGES;

  const chrome = {
    pt: {
      guides: "Guias",
      about: "Sobre",
      privacy: "Privacidade",
      tool: "Ferramenta",
      footer: "Dados armazenados localmente · Sem conta, sem backend",
      aria: "Navegação principal",
    },
    en: {
      guides: "Guides",
      about: "About",
      privacy: "Privacy",
      tool: "Tool",
      footer: "Stored locally · No account, no backend",
      aria: "Main navigation",
    },
  };
  const pageKey = (document.body.dataset.page || "home").replace(/\.html$/, "");
  const isEnglish = () => getLanguage() === "en-US";
  const setChrome = (language) => {
    const c = language === "en-US" ? chrome.en : chrome.pt;
    const nav = document.querySelector(".site-nav");
    if (nav) {
      const links = nav.querySelectorAll("a");
      if (links[0]) links[0].textContent = c.guides;
      if (links[1]) links[1].textContent = c.about;
      if (links[2]) links[2].textContent = c.privacy;
      nav.setAttribute("aria-label", c.aria);
    }
    const tool = document.querySelector(".header-actions");
    if (tool) {
      const select = document.getElementById("language");
      if (select) select.setAttribute("aria-label", language === "en-US" ? "Language" : "Idioma");
    }
    const footer = document.querySelector("footer");
    if (footer) {
      const spans = footer.querySelectorAll("span");
      if (spans[1]) spans[1].textContent = c.footer;
      const links = footer.querySelectorAll(".footer-links a");
      if (links[0]) links[0].textContent = c.about;
      if (links[1]) links[1].textContent = c.privacy;
      if (links[2]) links[2].textContent = language === "en-US" ? "Terms" : "Termos";
      if (links[3]) links[3].textContent = language === "en-US" ? "Contact" : "Contato";
    }
  };
  const meta = document.querySelector('meta[name="description"]');
  const homeBox = pageKey === "home" ? document.querySelector(".editorial-home") : null;
  const original = {
    html: homeBox && homeBox.innerHTML,
    title: document.title,
    description: meta && meta.content,
  };
  const applyLanguage = (language) => {
    setChrome(language);
    const dictionary = en[pageKey];
    if (language === "en-US" && dictionary) {
      const content = document.querySelector(".editorial-page");
      if (content && dictionary.html) content.innerHTML = dictionary.html;
      if (dictionary.editorial) {
        const home = document.querySelector(".editorial-home");
        if (home) home.innerHTML = dictionary.editorial;
      }
      if (dictionary.title) document.title = dictionary.title;
      if (dictionary.description) {
        const meta = document.querySelector('meta[name="description"]');
        if (meta) meta.content = dictionary.description;
      }
      document.documentElement.lang = "en-US";
    } else {
      if (homeBox) {
        homeBox.innerHTML = original.html;
        document.title = original.title;
        if (meta) meta.content = original.description;
      }
      document.documentElement.lang = "pt-BR";
    }
  };

  syncTheme(getTheme());
  const themeButton = document.getElementById("themeToggle");
  if (themeButton && pageKey !== "home")
    themeButton.addEventListener("click", () => {
      const next = root.dataset.theme === "dark" ? "light" : "dark";
      syncTheme(next);
      syncThemeStorage(next);
    });
  const language = document.getElementById("language");
  if (language) {
    language.value = getLanguage();
    language.addEventListener("change", () => {
      if (pageKey !== "home") saveLanguage(language.value);
      applyLanguage(language.value);
      if (pageKey !== "home") window.location.reload();
    });
  }
  applyLanguage(getLanguage());
  const active = pageKey !== "home" && getState().active;
  if (active) {
    const banner = document.createElement("div");
    const text = document.createElement("span");
    const link = document.createElement("a");
    banner.className = "storage-banner";
    text.textContent = `${isEnglish() ? "Test in progress" : "Teste em andamento"}: ${active.name}`;
    link.className = "button secondary";
    link.href = document.querySelector(".brand").getAttribute("href");
    link.textContent = isEnglish() ? "Continue" : "Continuar";
    banner.append(text, link);
    document.querySelector(".topbar")?.after(banner);
  }
  const dataButton = document.getElementById("dataButton");
  if (dataButton && pageKey !== "home")
    dataButton.addEventListener("click", () => {
      window.location.href = document.querySelector(".brand").getAttribute("href");
    });
})();
