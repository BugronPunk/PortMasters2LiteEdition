"use strict";

const DEFAULT_LOADOUT = {
  selectedCaptainId: "fleet_commander",
  selectedShipTypeId: "merchant_junk",
};

function freshRound() {
  return {
    selectedLane: null,
    activeBoonId: null,
    boonRerollUsed: false,
    marketRerollUsed: false,
    moduleRerollUsed: false,
    demandTags: [],
    revealedIntel: [],
    resourceCards: [],
    purchasedCards: new Set(),
    customerCards: [],
    completedOrders: new Set(),
    orderCount: 0,
    currentEvent: null,
    eventOutcome: null,
    roundRevenue: 0,
    roundCosts: 0,
    workerWages: 0,
    wagesOwed: false,
    maintenancePaid: false,
    dockDelivery: {},
    aidNeed: null,
    _draftChoices: null,
    _newModule: null,
    _mpFinalSettled: false,
  };
}

function freshVoyage() {
  return {
    phase: "hub",
    gameOver: false,
    lossReason: null,
    captainId: null,
    shipTypeId: "merchant_junk",
    currentRound: 1,
    money: 0,
    score: 0,
    inventory: emptyHold(),
    weavers: [],
    masterWeavers: [],
    sachetMakers: [],
    shipLevel: 0,
    equippedModules: [],
    relics: [],
    banes: [],
    guidedMode: false,
    surgePort: null,
    surgeItem: null,
    lockedCard: null,
    currentBoonChoices: [],
    lastSettlement: null,
    aidSeq: 0,
    _laneChoices: [],
    _mpPhaseKey: null,
    ...freshRound(),
  };
}

const game = { ...DEFAULT_LOADOUT, soundEnabled: true, ...freshVoyage() };
const logEntries = [];

function resetGameState() {
  Object.assign(game, freshVoyage());
  logEntries.length = 0;
}

function emptyHold() {
  return Object.fromEntries(GOODS.map((good) => [good, 0]));
}

function newArtisan() {
  return { task: null, producedCount: 0, isSkilled: false };
}

function crewOf(type) {
  return game[CREW_LISTS[type]];
}

function allArtisans() {
  return Object.keys(CREW_LISTS).flatMap(crewOf);
}

function getRankInfo(totalXp = PM.user?.xp || 0) {
  const listed = RANK_THRESHOLDS.length;
  const top = RANK_THRESHOLDS[listed - 1];
  const rank =
    totalXp >= top
      ? listed + Math.floor((totalXp - top) / RANK_STEP_XP)
      : RANK_THRESHOLDS.filter((xp) => totalXp >= xp).length;
  const floorOf = (r) =>
    r <= listed ? RANK_THRESHOLDS[r - 1] : top + (r - listed) * RANK_STEP_XP;
  const curFloor = floorOf(rank);
  const nextFloor = floorOf(rank + 1);
  const pct = Math.round(((totalXp - curFloor) / (nextFloor - curFloor)) * 100);
  return { rank, totalXp, nextFloor, pct };
}

function syncProgress() {
  const { xp, unlocked } = PM.user;
  writeStored(accountKey("progress"), { xp, unlocked });
  wsSend({ type: "sync_meta", xp, unlocked });
}

function awardXP(amount, reason, round = null) {
  if (isMpActive()) return;
  const oldRank = getRankInfo().rank;
  PM.user.xp += amount;
  syncProgress();
  const { rank } = getRankInfo();
  if (rank === oldRank) {
    log("xp_gain", { xp: amount, reason, round });
    return;
  }
  const unlocked = [...CAPTAINS, ...SHIP_TYPES]
    .filter((x) => x.unlockRank > oldRank && x.unlockRank <= rank)
    .map((x) => x.id);
  log("rank_up", { rank, unlocked });
  showToast(tLogEntry(logEntries[logEntries.length - 1]), "amber");
}

function isUnlocked(item) {
  return getRankInfo().rank >= item.unlockRank;
}

function rand(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function choice(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

function weightedChoice(items) {
  const total = items.reduce((sum, [, weight]) => sum + weight, 0);
  let r = Math.random() * total;
  for (const [item, weight] of items) {
    r -= weight;
    if (r <= 0) return item;
  }
  return items[0][0];
}

function drawWeighted(pool) {
  const picked = weightedChoice(pool);
  pool.splice(
    pool.findIndex(([item]) => item === picked),
    1,
  );
  return picked;
}

function drawThree(pool, shown = []) {
  const fresh = pool.filter(([item]) => !shown.includes(item));
  const repeats = pool.filter(([item]) => shown.includes(item));
  return Array.from({ length: 3 }, () =>
    drawWeighted(fresh.length ? fresh : repeats),
  );
}

function shuffle(items) {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function log(key, params = {}) {
  logEntries.push({ key, params });
  if (logEntries.length > 200) logEntries.shift();
}

function escapeHtml(s) {
  return String(s)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function nameHTML(name) {
  return escapeHtml(name).replace(/_/g, "_<wbr>");
}

function hasModule(id) {
  return game.equippedModules.some((m) => m.id === id);
}

function hasRelic(id) {
  return game.relics.includes(id);
}

function hasBane(id) {
  return game.banes.includes(id);
}

function getMaxModuleSlots() {
  return game.shipLevel + (game.shipTypeId === "treasure_carrack" ? 1 : 0);
}

function isShipyardOpen() {
  return getStep() === "shipyard";
}

function isFinalRound() {
  return game.currentRound >= MAX_ROUNDS;
}

function addRelic(id) {
  if (hasRelic(id)) return;
  game.relics.push(id);
  if (id === "loom_of_suzhou") {
    for (const w of allArtisans()) {
      if (w.producedCount >= 1) w.isSkilled = true;
    }
  }
  checkAchievements();
}

function grantRandomRelic() {
  const pool = Object.keys(RELICS).filter((id) => !hasRelic(id));
  if (!pool.length) {
    game.score += ALL_RELICS_RENOWN;
    return null;
  }
  const picked = choice(pool);
  addRelic(picked);
  return RELICS[picked];
}

function addBane(id) {
  if (!hasBane(id)) game.banes.push(id);
}

function cleanseBane(id) {
  if (!hasBane(id)) return;
  if (game.money < BANE_CLEANSE_COST) {
    showToast(
      t("toast_cleanse_need", { gold: tGoldWord(BANE_CLEANSE_COST) }),
      "rose",
    );
    flagGoldShort("cleanse", BANE_CLEANSE_COST - game.money);
    return;
  }
  spendGold(BANE_CLEANSE_COST);
  game.banes = game.banes.filter((b) => b !== id);
  log("cleanse_bane", { bane: id, gold: BANE_CLEANSE_COST });
  showToast(t("toast_cleansed", { name: tBane(id).name }), "emerald", id);
  playSound();
  render();
}

function spendGold(amount) {
  game.money -= amount;
  game.roundCosts += amount;
}

function earnGold(amount) {
  game.money += amount;
  game.roundRevenue += amount;
}

function unlockAchievement(id) {
  if (PM.user.unlocked.includes(id)) return;
  PM.user.unlocked.push(id);
  syncProgress();
  const trophy = ACHIEVEMENTS.find((a) => a.id === id);
  showToast(
    t("toast_trophy", { name: tAchievement(trophy).name }),
    "amber",
    id,
  );
}

function checkAchievements() {
  if (game.money >= 250) unlockAchievement("rich_250");
  if (game.relics.length >= 3) unlockAchievement("relic_3");
  if (game.shipLevel >= MAX_SHIP_LEVEL) unlockAchievement("full_rig");
  if (allArtisans().length >= 3) unlockAchievement("artisan_guild");
}

const TOAST_ICONS = {
  teal: "info",
  emerald: "check",
  amber: "sparkle",
  rose: "alert",
};
const _toasts = [];
let _toastTimer = null;
let _toastSince = 0;

function showToast(message, tone = "teal", avatarKey = null) {
  _toasts.push({ message, tone, avatarKey });
  if (_toasts.length > 4) _toasts.shift();
  const live = document.querySelector("#toast-root .toast");
  if (!live) nextToast();
  else if (!live.classList.contains("is-leaving")) scheduleToastExit();
}

function clearToasts() {
  clearTimeout(_toastTimer);
  _toasts.length = 0;
  document.getElementById("toast-root").replaceChildren();
}

function nextToast() {
  clearTimeout(_toastTimer);
  const item = _toasts.shift();
  if (!item) return;
  const el = document.createElement("div");
  el.className = `toast toast-${item.tone}`;
  el.setAttribute("role", "status");
  el.innerHTML = item.avatarKey
    ? gameIcon(item.avatarKey, "art-sm")
    : `<span class="toast-icon">${uiIcon(TOAST_ICONS[item.tone])}</span>`;
  const text = document.createElement("span");
  text.className = "toast-text";
  text.textContent = item.message;
  el.appendChild(text);
  document.getElementById("toast-root").replaceChildren(el);
  _toastSince = Date.now();
  scheduleToastExit();
}

function scheduleToastExit() {
  clearTimeout(_toastTimer);
  const stay = _toasts.length ? 1500 : 2900;
  _toastTimer = setTimeout(
    () => {
      const el = document.querySelector("#toast-root .toast");
      if (el) el.classList.add("is-leaving");
      _toastTimer = setTimeout(
        () => {
          if (el) el.remove();
          nextToast();
        },
        el ? 240 : 0,
      );
    },
    Math.max(0, _toastSince + stay - Date.now()),
  );
}
