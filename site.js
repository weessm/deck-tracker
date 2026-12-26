(() => {
  "use strict";
  const root = document.documentElement;
  const STORAGE_KEY = "deckPerformanceTracker.v1";
  const getState = () => { try { return JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}"); } catch (e) { return {}; } };
  const getLanguage = () => getState().language || localStorage.getItem("deckTrackerLanguage") || "pt-BR";
  const saveLanguage = (language) => {
    const state = getState();
    state.language = language;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    localStorage.setItem("deckTrackerLanguage", language);
  };
  const getTheme = () => getState().theme || localStorage.getItem("deckTrackerTheme") || (matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark");
  const syncTheme = (theme) => {
    root.dataset.theme = theme;
    const button = document.getElementById("themeToggle");
    if (button) {
      button.textContent = theme === "dark" ? "☼" : "☾";
      button.setAttribute("aria-label", "Alternar tema");
      button.setAttribute("title", "Alternar tema");
    }
  };
  const syncThemeStorage = (theme) => {
    const state = getState(); state.theme = theme;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    localStorage.setItem("deckTrackerTheme", theme);
  };

  const en = {
    home: {
      title: "DeckTracker — log matches and analyze your decks",
      description: "DeckTracker is a free tool for logging matches, comparing deck versions and understanding matchups. Your data stays in your browser.",
      editorial: `<div class="editorial-intro"><span class="eyebrow">HOW TO USE DECKTRACKER</span><h2 id="about-tool-title">A simple way to turn matches into learning</h2><p>DeckTracker helps you log each match, separate versions of the same deck and notice patterns that are easy to lose in memory. No account is required, and the tool runs directly in your browser.</p></div><div class="feature-grid"><article class="feature-card"><span class="feature-number">01</span><h3>Log the context</h3><p>Record the opposing deck, result, who went first and whether your opening hand was normal. These details make comparisons more useful.</p></article><article class="feature-card"><span class="feature-number">02</span><h3>Compare versions</h3><p>Save the card list for each version and see whether a change affected your win rate after a real sample.</p></article><article class="feature-card"><span class="feature-number">03</span><h3>Read the patterns</h3><p>Use the summary, balance over time and matchups to decide what to test in your next session.</p></article></div><div class="editorial-columns"><div><h3>Frequently asked questions</h3><details><summary>Are my data sent to a server?</summary><p>No. Your records and images stay in this browser's local storage. Use a backup to move them to another device.</p></details><details><summary>How many matches should I log?</summary><p>Start with at least ten matches before drawing conclusions about a version. Specific matchups need several games to make the rate less unstable.</p></details><details><summary>Does DeckTracker work for any game?</summary><p>Yes. The fields are generic: choose the deck name, record the opponent and set the result according to your card game's rules.</p></details></div><aside class="read-more"><span class="eyebrow">LEARN MORE</span><h3>Practical guides for analyzing your decks</h3><p>Read about samples, matchups, versions and organizing test sessions.</p><a class="button secondary" href="guides.html">See all guides <span aria-hidden="true">→</span></a></aside></div>`
    },
    guides: { title: "Guides for analyzing decks — DeckTracker", description: "Original guides about testing, matchups, statistics and using DeckTracker.", html: `<span class="page-kicker">STRATEGY LIBRARY</span><h1>Guides for analyzing your decks</h1><p class="lead">Practical content for logging matches, comparing versions and interpreting results without relying only on memory.</p><div class="ad-slot">Advertisement</div><div class="article-grid"><a class="article-card" href="sample-and-win-rates.html"><span class="tag">GUIDE</span><h2>How to interpret your deck's win rate</h2><p>Understand samples, win rates and why a few matches can be misleading.</p></a><a class="article-card" href="matchups.html"><span class="tag">GUIDE</span><h2>How to study matchups without rushing to conclusions</h2><p>Organize matchups, find patterns and use match data to adjust your decks.</p></a><a class="article-card" href="test-deck-versions.html"><span class="tag">GUIDE</span><h2>How to test a new deck version</h2><p>A simple method for comparing card lists and finding out whether a change improved performance.</p></a><a class="article-card" href="match-journal.html"><span class="tag">GUIDE</span><h2>How to create a useful match journal</h2><p>Learn what to record and how to turn short notes into better decisions.</p></a><a class="article-card" href="opening-hand.html"><span class="tag">GUIDE</span><h2>How to analyze the impact of your opening hand</h2><p>Separate normal openings from games where the deck did not find its resources.</p></a><a class="article-card" href="backup-and-privacy.html"><span class="tag">GUIDE</span><h2>Backup and privacy in DeckTracker</h2><p>Learn how local data works, why backups matter and what happens when you change browsers.</p></a><a class="article-card" href="performance-ratings.html"><span class="tag">GUIDE</span><h2>What does the performance rating mean?</h2><p>Understand the five summary bands: excellent, good, balanced, below expectations and weak.</p></a><a class="article-card" href="editing-recorded-battles.html"><span class="tag">GUIDE</span><h2>How to correct a recorded battle</h2><p>Learn how to edit the opponent, result and context information for a match.</p></a></div>` },
    about: { title: "About DeckTracker — DeckTracker", description: "Learn about DeckTracker and how the tool handles your data.", html: `<span class="page-kicker">ABOUT THE PROJECT</span><h1>A tool for studying matches</h1><p class="lead">DeckTracker was created for players who want to log results and review decisions with more clarity.</p><div class="ad-slot">Advertisement</div><h2>What the tool does</h2><p>You can create tests for different decks, record opponents, results, who went first and opening-hand quality. You can also save card lists, compare versions and export a summary image.</p><p>The goal is to reduce the work between one match and the next. Logging a battle takes a few seconds, and the history organizes the information so you can revisit an old session without relying on memory.</p><h2>Why log matches</h2><p>Players tend to remember close wins and frustrating losses more strongly. That memory is useful for telling stories, but it can hide the real frequency of a matchup or the effect of a list change.</p><p>When you record results with the same criteria, you create a point of comparison. Over time, you can find which decks appear most often, which situations hurt your execution and which changes deserve another test.</p><h2>How the project works</h2><p>The application runs in your browser and requires no account. Local storage keeps records on the device you use. The site also publishes guides about analysis concepts that help explain the numbers.</p><p>DeckTracker does not depend on an official card list or a game-specific API. Its fields are generic so players can follow different card games and use the deck names from their own environment.</p><h2>How to read the results</h2><p>A win rate is a snapshot of the recorded sample. It becomes more useful when paired with the number of matches, opponents and context. That is why the tool shows matchups, balance over time, versions and optional information such as who went first and opening-hand quality.</p><p>Use the data to formulate your next test. A statistic can indicate where to investigate, but the final decision still depends on the rules, format, opponents and choices made during matches.</p><h2>What the project does not promise</h2><p>A win rate does not replace player judgment. Results depend on the sample, environment and decisions in each match. DeckTracker is a personal organization and analysis tool, not a ranking system or an automatic deck recommendation.</p>` },
    privacy: { title: "Privacy policy — DeckTracker", description: "Learn about local storage, cookies, advertising and your rights in DeckTracker.", html: `<span class="page-kicker">TRANSPARENCY</span><h1>Privacy policy</h1><p class="lead">This page explains what data is handled when you use DeckTracker.</p><div class="ad-slot">Advertisement</div><h2>Data stored in your browser</h2><p>Decks, results, card lists, images, language preferences and theme preferences are kept in your browser's local storage. DeckTracker does not send these records to its own server.</p><h2>Advertising and third parties</h2><p>Editorial pages may use Google AdSense. Google may use cookies or similar identifiers to display and measure ads according to its own policies. The recording tool does not load ads.</p><h2>Cookies and consent</h2><p>The site may use technologies needed for operation and technologies for measurement or advertising on editorial pages. Where applicable, consent choices must be respected through the advertising provider's settings.</p><h2>LGPD</h2><p>You can erase local data with the “Clear all data” button or through your browser settings. Because the project does not maintain its own account or match database, DeckTracker does not keep a player profile. For requests related to third-party services, contact the responsible provider.</p><p class="contact-placeholder">Last updated: 24/12/2026</p>` },
    terms: { title: "Terms of use — DeckTracker", description: "Basic terms for using DeckTracker and its content.", html: `<span class="page-kicker">TERMS OF USE</span><h1>Terms of use</h1><p class="lead">By using DeckTracker, you agree to these basic rules.</p><div class="ad-slot">Advertisement</div><h2>Using the tool</h2><p>DeckTracker is provided for organizing and studying personal match data. You are responsible for the records you enter and the backups you export.</p><h2>Editorial content</h2><p>The guides are informational. They do not guarantee results in a particular game and do not replace official rules, tournament documents or organizer decisions.</p><h2>Availability</h2><p>The project may be updated, changed or discontinued. Since data stays in your browser, make periodic backups to reduce the risk of loss.</p><h2>Intellectual property</h2><p>Game names, brands and card names belong to their respective owners. DeckTracker does not claim ownership of those elements.</p>` },
    contact: { title: "Contact — DeckTracker", description: "Contact information and guidance for questions about DeckTracker.", html: `<span class="page-kicker">CONTACT THE PROJECT</span><h1>Contact</h1><p class="lead">Use this page for questions, suggestions and problem reports.</p><div class="ad-slot">Advertisement</div><h2>Before sending a message</h2><p>Include your browser, device and the steps that caused the problem. Do not send your backup file if it contains information you want to keep private.</p><h2>Official channel</h2><p class="legal-box contact-placeholder">decktrackercontact@gmail.com</p><p>For questions about ads, cookies or data handled by Google, also use Google's own support and privacy channels.</p>` },
    "sample-and-win-rates": { title: "How to interpret your deck's win rate — DeckTracker", description: "Understand samples, win rates and why a few matches can be misleading.", html: `<div class="breadcrumb"><a href="guides.html">Guides</a> / Statistics</div><span class="page-kicker">DECK ANALYSIS</span><h1>How to interpret your deck's win rate</h1><p class="lead">A percentage only helps when you know how many matches are behind it and under which conditions they happened.</p><div class="ad-slot">Advertisement</div><h2>A rate is a measure, not a verdict</h2><p>If a deck wins 7 of 10 matches, its rate is 70%. That number describes that session. It does not prove the deck will win 70% of all future matches.</p><p>The result depends on opponents, who went first, opening hands and decisions. Record that context to find out whether the rate holds.</p><h2>Use a minimum sample before changing everything</h2><p>With one or two matches, a single win changes the percentage dramatically. A practical rule is to test at least ten matches before comparing versions. For specific matchups, record more games.</p><p>In DeckTracker, a matchup is marked reliable starting at three matches. This is a reading filter, not a statistical guarantee.</p><h2>Compare similar sessions</h2><p>When testing a change, try to keep format, opponent level and approximate match count comparable. Record the card list as well. The observed difference then has a clearer cause.</p><a class="back-link" href="guides.html">← Back to guides</a>` },
    matchups: { title: "How to study matchups without rushing to conclusions — DeckTracker", description: "Learn how to organize matchups and use match data to adjust decks.", html: `<div class="breadcrumb"><a href="guides.html">Guides</a> / Matchups</div><span class="page-kicker">MATCHUPS</span><h1>How to study matchups without rushing to conclusions</h1><p class="lead">Your best matchup may simply be the one you played the fewest times. Reading the result requires frequency and context.</p><div class="ad-slot">Advertisement</div><h2>Start with frequency</h2><p>Before looking at the percentage, check how often the deck appeared. An 80% rate over five matches deserves a different reading from 55% over forty.</p><h2>Separate feelings from patterns</h2><p>A memorable loss can feel like a deck problem. Record several matches against the same archetype and see whether the pattern continues.</p><h2>Record who went first</h2><p>Some games change greatly depending on who starts. Mark this information so you can compare both situations. If the difference is large, the game plan and opening choice may deserve a separate test.</p><a class="back-link" href="guides.html">← Back to guides</a>` },
    "test-deck-versions": { title: "How to test a new deck version — DeckTracker", description: "A simple method for comparing card lists and testing deck changes.", html: `<div class="breadcrumb"><a href="guides.html">Guides</a> / Testing</div><span class="page-kicker">CONTROLLED TESTS</span><h1>How to test a new deck version</h1><p class="lead">Change a few things at a time, record why you changed them and compare the new version with a reference point.</p><div class="ad-slot">Advertisement</div><h2>Define the hypothesis</h2><p>Before the first match, write what you expect to improve. It may be consistency, a response to a matchup or the ability to recover from a lost game.</p><h2>Record the card list</h2><p>DeckTracker lets you paste the list used in each version. This creates a record of what changed and avoids comparing two versions without knowing their differences.</p><h2>Do not stop at the first streak</h2><p>A win streak is encouraging, but it may reflect the opponents in that session. Continue until you have a sample that allows a steadier comparison.</p><a class="back-link" href="guides.html">← Back to guides</a>` },
    "match-journal": { title: "How to create a useful match journal — DeckTracker", description: "What to record in each match and how to turn short notes into better decisions.", html: `<div class="breadcrumb"><a href="guides.html">Guides</a> / Logging</div><span class="page-kicker">LOGGING HABIT</span><h1>How to create a useful match journal</h1><p class="lead">A good record is quick enough for a play session and detailed enough to answer your questions.</p><div class="ad-slot">Advertisement</div><h2>Record data that changes the reading</h2><p>Opponent, result, who went first and opening-hand quality form a short base. When a match has an important event, use the summary note to record the decision.</p><h2>Write facts, not only emotions</h2><p>Instead of “the deck was bad,” write “I missed a search card in two of the first five matches.” The statement can be tested in a later session.</p><h2>Review at the end of the session</h2><p>After recording the matches, look for a pattern that can become a hypothesis. Choose one question for the next test.</p><a class="back-link" href="guides.html">← Back to guides</a>` },
    "opening-hand": { title: "How to analyze the impact of your opening hand — DeckTracker", description: "Learn how to compare normal opening hands with games affected by a bad start.", html: `<div class="breadcrumb"><a href="guides.html">Guides</a> / Consistency</div><span class="page-kicker">CONSISTENCY</span><h1>How to analyze the impact of your opening hand</h1><p class="lead">Opening hand quality is useful for investigating consistency when you define the criterion before starting.</p><div class="ad-slot">Advertisement</div><h2>Use a stable criterion</h2><p>Mark “bad hand” when the opening does not allow the deck's basic plan, and use the same criterion throughout the test. Changing the definition halfway distorts the comparison.</p><h2>Compare groups from the same test</h2><p>Look at the win rate with a normal hand and with a bad hand. The difference is a clue about consistency, but it does not by itself show which card should enter or leave.</p><h2>Look for a testable change</h2><p>If bad hands are frequent, choose a change that increases access to resources and test a new version. Record the list so you can compare the result.</p><a class="back-link" href="guides.html">← Back to guides</a>` },
    "backup-and-privacy": { title: "Backup and privacy in DeckTracker — DeckTracker", description: "Learn how local data works, why backups matter and what happens when you change browsers.", html: `<div class="breadcrumb"><a href="guides.html">Guides</a> / Tool</div><span class="page-kicker">USING DECKTRACKER</span><h1>Backup and privacy in DeckTracker</h1><p class="lead">DeckTracker works without an account. That reduces collection, but it also makes backups the player's responsibility.</p><div class="ad-slot">Advertisement</div><h2>Where data stays</h2><p>Decks, matches, card lists and images are stored in the browser's local storage. Clearing site data or changing devices can remove them.</p><h2>Export before changing devices</h2><p>Open “Backup & storage” and export the JSON file. On the new browser, use the import option. Keep the file in a safe place.</p><h2>Advertising and the tool</h2><p>Editorial pages may display advertising. The recording screen stays focused on logging and reviewing data. Read the privacy page for information about cookies and third parties.</p><a class="back-link" href="guides.html">← Back to guides</a>` },
    "performance-ratings": { title: "What does the performance rating mean? — DeckTracker", description: "Understand the five performance bands in the DeckTracker summary.", html: `<div class="breadcrumb"><a href="guides.html">Guides</a> / Performance</div><span class="page-kicker">READING THE SUMMARY</span><h1>What does the performance rating mean?</h1><p class="lead">The summary turns the recorded win rate into a reading band. It helps explain the number, but it does not replace match count or context.</p><div class="ad-slot">Advertisement</div><h2>The five rating bands</h2><div class="legal-box"><p><strong>Excellent — 65% or more:</strong> the deck had a high win rate in the recorded sample.</p><p><strong>Good — from 55% to under 65%:</strong> the deck was above an even split between wins and losses.</p><p><strong>Balanced — from 45% to under 55%:</strong> results were close to an even split.</p><p><strong>Below expectations — from 35% to under 45%:</strong> the rate was below the balanced band.</p><p><strong>Weak — under 35%:</strong> the deck won a smaller share of the recorded matches.</p></div><h2>What “good” means in the example</h2><p>In “15 matches: 9W / 0D / 6L, with a 60.0% win rate. Rating: good,” the word “good” means that 60% is between 55% and under 65%. It does not mean the deck is superior in every environment.</p><p>The sample has fifteen matches, so it provides more information than a short streak, but it can still change with new opponents, formats and decisions. Check matchups and progress as well.</p><h2>The rating is not based on session feeling</h2><p>The calculation uses recorded results. Draws count toward total matches and do not count as wins. Compare deck versions with a similar number of matches and a documented card list.</p><h2>When not to draw a conclusion</h2><p>With fewer than ten matches, the summary shows a small-sample warning. Treat the band as provisional and keep recording before deciding whether to keep or abandon a list.</p><a class="back-link" href="guides.html">← Back to guides</a>` },
    "editing-recorded-battles": { title: "How to correct a recorded battle — DeckTracker", description: "Learn how to edit the opponent, result and context of a recorded match.", html: `<div class="breadcrumb"><a href="guides.html">Guides</a> / Records</div><span class="page-kicker">DATA ORGANIZATION</span><h1>How to correct a recorded battle</h1><p class="lead">Typos and incomplete records do not need to contaminate your summary. DeckTracker lets you change a saved match.</p><div class="ad-slot">Advertisement</div><h2>Find the match</h2><p>Open the deck summary and expand “Recorded battles”. The list shows the number, opponent, optional context, date and result of each match.</p><h2>Edit with the pencil icon</h2><p>Click the pencil icon beside the battle. The same form used to record the match opens in edit mode. Change the opponent, result, who went first or opening-hand quality, then choose “Save changes”.</p><h2>What changes after editing</h2><p>History, win rate, matchups, charts, streaks and the performance summary are recalculated with the corrected record. Editing does not create an additional match.</p><h2>When deletion is better</h2><p>If the match was entered by mistake and should not be part of the test, use the delete button. DeckTracker offers an undo action immediately afterward. For incorrect information, prefer editing and keep the match.</p><p>Correct errors as soon as you notice them. Consistent data makes it easier to compare versions and write a useful test note.</p><a class="back-link" href="guides.html">← Back to guides</a>` }
  };

  const chrome = {
    pt: { guides: "Guias", about: "Sobre", privacy: "Privacidade", tool: "Ferramenta", footer: "Dados armazenados localmente · Sem conta, sem backend", aria: "Navegação principal" },
    en: { guides: "Guides", about: "About", privacy: "Privacy", tool: "Tool", footer: "Stored locally · No account, no backend", aria: "Main navigation" }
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
  const original = { html: homeBox && homeBox.innerHTML, title: document.title, description: meta && meta.content };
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
  if (themeButton && pageKey !== "home") themeButton.addEventListener("click", () => {
    const next = root.dataset.theme === "dark" ? "light" : "dark";
    syncTheme(next); syncThemeStorage(next);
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
    link.href = "index.html";
    link.textContent = isEnglish() ? "Continue" : "Continuar";
    banner.append(text, link);
    document.querySelector(".topbar")?.after(banner);
  }
  const dataButton = document.getElementById("dataButton");
  if (dataButton && pageKey !== "home") dataButton.addEventListener("click", () => { window.location.href = "index.html"; });
})();
