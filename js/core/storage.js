"use strict";

function loadState() {
  try {
    return { ...freshState(), ...JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}") };
  } catch (e) {
    return freshState();
  }
}

function saveState() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    storageFailed = false;
    updateStorageUI();
    return true;
  } catch (e) {
    storageFailed = true;
    updateStorageUI();
    showToast(t("saveFailed"), { duration: 7000 });
    return false;
  }
}

function storageInfo() {
  let used = 0;
  try {
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      used += k.length + (localStorage.getItem(k) || "").length;
    }
  } catch (e) {}
  const withImage = [...state.finished, ...(state.active ? [state.active] : [])].filter(
      (d) => d.image,
    ),
    imageChars = withImage.reduce((n, d) => n + d.image.length, 0),
    pct = Math.min(100, (used / STORAGE_LIMIT) * 100);
  return {
    used,
    pct,
    images: withImage.length,
    imageChars,
    level: storageFailed || pct >= 95 ? 2 : pct >= 80 ? 1 : 0,
  };
}

function mbText(chars) {
  return (chars / 1e6).toLocaleString(state.language || "pt-BR", {
    minimumFractionDigits: 1,
    maximumFractionDigits: 2,
  });
}

function updateStorageUI() {
  if (!$("storageBanner")) return;
  const info = storageInfo();
  if (info.level < dismissedStorageLevel) dismissedStorageLevel = info.level;
  $("dataButton").classList.toggle("has-alert", info.level > 0);
  const show = info.level > dismissedStorageLevel;
  $("storageBanner").classList.toggle("hidden", !show);
  if (show)
    $("storageBannerText").textContent = storageFailed
      ? t("storageFull")
      : fmt(info.level === 2 ? "storageWarn2" : "storageWarn1", { pct: Math.round(info.pct) });
  $("storageText").textContent =
    `${mbText(info.used)} MB / ~${mbText(STORAGE_LIMIT)} MB (${Math.round(info.pct)}%)`;
  $("storageBar").style.width = `${info.pct}%`;
  $("storageMeter").dataset.level = info.level;
  $("storageDetail").textContent =
    `${info.images ? fmt("storageImages", { n: info.images, mb: mbText(info.imageChars) }) : t("storageNoImages")} ${t("storageNote")}`;
  $("lastBackup").textContent = state.lastBackupAt
    ? `${t("lastBackup")}: ${dateText(state.lastBackupAt)}`
    : t("neverBackedUp");
}

function restoreSnapshot(json) {
  const o = JSON.parse(json);
  state.active = o.active;
  state.finished = o.finished;
  state.opponents = o.opponents;
}

function snapshot() {
  return JSON.stringify({
    active: state.active,
    finished: state.finished,
    opponents: state.opponents,
  });
}
