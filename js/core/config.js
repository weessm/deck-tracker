"use strict";

const STORAGE_KEY = "deckPerformanceTracker.v1";

const SITE_URL = "https://deck-tracker.pages.dev/";

const SITE_HOST = "deck-tracker.pages.dev";

const PENCIL_ICON =
  '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 20h9"/><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"/></svg>';

const $ = (id) => document.getElementById(id);

const freshState = () => ({
  active: null,
  finished: [],
  opponents: [],
  language: null,
  theme: null,
  lastBackupAt: null,
});

const STORAGE_LIMIT = 5000000;
// estimativa (~5 MB); o limite real varia por navegador
const BACKUP_VERSION = 2;
