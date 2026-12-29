"use strict";

const game = {
  captainId: null,
  shipTypeId: "merchant_junk",
  selectedCaptainId: "fleet_commander",
  selectedShipTypeId: "merchant_junk",
  inventory: {
    "Hemp Cloth": 8,
    Silk: 5,
    "Tea Leaves": 3,
    "Hemp Garb": 0,
    "Cloth Tunic": 0,
    "Fine Brocade": 0,
    "Scented Sachet": 0,
  },
  money: 100,
  score: 0,
  currentRound: 1,
  maxRounds: MAX_ROUNDS,
  workerWages: 0,
  maintenancePaid: false,
  dockDelivery: {},
  lastSettlement: null,
  lossReason: null,
  lossReasonMeta: null,
  roundRevenue: 0,
  roundCosts: 0,
  weavers: [],
  masterWeavers: [],
  sachetMakers: [],
  fixedCost: 15,
  shipLevel: 0,
  shipUpgradeCost: [15, 25, 40],
  shipUpgradePenalty: 0,
  maintenancePenalty: 0,
  phase: 0,
  resourceCards: [],
  lockedCard: null,
  customerCards: [],
  purchasedCards: new Set(),
  completedOrders: new Set(),
  orderCount: 0,
  gameOver: false,
  modifierFlags: {},
  selectedLane: null,
  surgePort: null,
  surgeItem: null,
  phase2DemandTags: [],
  revealedIntel: [],
  intelCost: 5,
  equippedModules: [],
  relics: [],
  banes: [],
  moduleRerollUsed: false,
  marketRerollUsed: false,
  boonRerollUsed: false,
  currentBoonChoices: [],
  currentEvent: null,
  eventOutcome: null,
  _lastEventOutcomeMeta: null,
  guidedMode: false,
  soundEnabled: true,
  _draftChoices: null,
  _newModule: null,
  _laneChoices: null,
  _mpPhaseKey: null,
  _mpFinalSettled: false,
  activeBoonId: null,
  wagesOwed: false,
  aidNeed: null,
  aidSeq: 0,
};

const logEntries = [];
const logs = [];

function getMetaStats() {
  if (window.PM && PM.user) {
    return {
      xp: PM.user.xp || 0,
      bestScore: PM.user.best_score || 0,
      runs: PM.user.runs_cleared || 0,
      unlocked: Array.isArray(PM.user.unlocked) ? [...PM.user.unlocked] : [],
    };
  }
  return { xp: 0, bestScore: 0, runs: 0, unlocked: [] };
}

function saveMetaStats(data) {
  if (window.PM && PM.user) {
    PM.user.xp = Math.max(PM.user.xp || 0, data.xp || 0);
    PM.user.best_score = Math.max(PM.user.best_score || 0, data.bestScore || 0);
    PM.user.runs_cleared = Math.max(PM.user.runs_cleared || 0, data.runs || 0);
    if (Array.isArray(data.unlocked)) PM.user.unlocked = [...data.unlocked];
    if (typeof wsSend === "function" && PM.authed && !isMpActive()) {
      wsSend({
        type: "sync_meta",
        xp: PM.user.xp,
        unlocked: PM.user.unlocked,
      });
    }
  }
}

function getRankInfo(xp = null) {
  const meta = getMetaStats();
  const totalXp = xp !== null ? xp : meta.xp || 0;
  let rank = 1;
  for (let i = 1; i < RANK_THRESHOLDS.length; i++) {
    if (totalXp >= RANK_THRESHOLDS[i]) rank = i + 1;
  }
  if (totalXp >= RANK_THRESHOLDS[RANK_THRESHOLDS.length - 1]) {
    const extra = Math.floor(
      (totalXp - RANK_THRESHOLDS[RANK_THRESHOLDS.length - 1]) / 450,
    );
    rank = RANK_THRESHOLDS.length + extra;
  }
  const curFloor =
    rank <= RANK_THRESHOLDS.length
      ? RANK_THRESHOLDS[rank - 1]
      : RANK_THRESHOLDS[RANK_THRESHOLDS.length - 1] +
        (rank - RANK_THRESHOLDS.length) * 450;
  const nextFloor =
    rank < RANK_THRESHOLDS.length ? RANK_THRESHOLDS[rank] : curFloor + 450;
  const pct = Math.min(
    100,
    Math.max(
      0,
      Math.round(((totalXp - curFloor) / (nextFloor - curFloor)) * 100),
    ),
  );
  return { rank, totalXp, curFloor, nextFloor, pct };
}

function awardXP(amount, reason = "", round = null) {
  if (isMpActive()) return;
  const meta = getMetaStats();
  const oldRank = getRankInfo(meta.xp || 0).rank;
  meta.xp = (meta.xp || 0) + amount;
  saveMetaStats(meta);
  const newInfo = getRankInfo(meta.xp);
  if (newInfo.rank > oldRank) {
    const newCaps = CAPTAINS.filter(
      (c) => c.unlockRank > oldRank && c.unlockRank <= newInfo.rank,
    );
    const newShips = SHIP_TYPES.filter(
      (s) => s.unlockRank > oldRank && s.unlockRank <= newInfo.rank,
    );
    const unlockIds = [
      ...newCaps.map((c) => c.id),
      ...newShips.map((s) => s.id),
    ];
    const unlockNames = [
      ...newCaps.map((c) => tCaptain(c).name),
      ...newShips.map((s) => tShip(s).name),
    ];
    const unlockMsg = unlockNames.length
      ? t("toast_rank_unlock", {
          rank: newInfo.rank,
          names: tJoin(unlockNames),
        })
      : t("toast_rank_up", { rank: newInfo.rank });
    showToast(unlockMsg, "amber");
    log("rank_up", { rank: newInfo.rank, unlockNames: unlockIds });
  } else if (reason) {
    log("xp_gain", { amount, reason, round });
  }
}

function isCaptainUnlocked(cap) {
  return getRankInfo().rank >= cap.unlockRank;
}

function isShipUnlocked(ship) {
  return getRankInfo().rank >= ship.unlockRank;
}

function rand(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}
function choice(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}
function weightedChoice(items) {
  const total = items.reduce((s, [, w]) => s + w, 0);
  let r = Math.random() * total;
  for (const [item, w] of items) {
    r -= w;
    if (r <= 0) return item;
  }
  return items[0][0];
}
function shuffle(items) {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}
function log(keyOrMsg, params = null) {
  const entry =
    params !== null
      ? { key: keyOrMsg, params }
      : typeof keyOrMsg === "string" && typeof tLogEntry === "function"
        ? { key: keyOrMsg, params: { fallback: keyOrMsg } }
        : keyOrMsg;
  logEntries.push(entry);
  if (logEntries.length > 200) logEntries.shift();
  const rendered =
    typeof tLogEntry === "function" ? tLogEntry(entry) : String(keyOrMsg);
  logs.push(rendered);
  if (logs.length > 200) logs.shift();
}

function rebuildLogs() {
  logs.length = 0;
  for (const e of logEntries) {
    logs.push(tLogEntry(e));
  }
  if (game.lossReasonMeta) {
    game.lossReason = tLossReason(game.lossReasonMeta);
  }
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

function addRelic(id) {
  if (!RELICS[id] || hasRelic(id)) return false;
  game.relics.push(id);
  if (id === "loom_of_suzhou") {
    for (const list of [game.weavers, game.masterWeavers, game.sachetMakers]) {
      for (const w of list || []) {
        if (!w.isSkilled && (w.producedCount || 0) >= 1) {
          w.isSkilled = true;
        }
      }
    }
  }
  checkAchievements();
  return true;
}

function grantRandomRelic() {
  const pool = Object.keys(RELICS).filter((id) => !hasRelic(id));
  if (!pool.length) {
    game.score += 35;
    return null;
  }
  const picked = choice(pool);
  addRelic(picked);
  return RELICS[picked];
}

function addBane(id) {
  if (!BANES[id] || hasBane(id)) return;
  game.banes.push(id);
}

function cleanseBane(id) {
  const bane = BANES[id];
  if (!bane || !hasBane(id)) return;
  if (game.money < BANE_CLEANSE_COST) {
    showToast(
      t("toast_cleanse_need", { gold: tGoldWord(BANE_CLEANSE_COST) }),
      "rose",
    );
    flagGoldShort("cleanse", BANE_CLEANSE_COST - game.money);
    return;
  }
  game.money -= BANE_CLEANSE_COST;
  game.roundCosts += BANE_CLEANSE_COST;
  game.banes = game.banes.filter((b) => b !== id);
  log("cleanse_bane", { baneId: id, cost: BANE_CLEANSE_COST });
  showToast(t("toast_cleansed", { name: tBane(id).name }), "emerald", id);
  triggerJuice();
  render();
}

function unlockAchievement(id) {
  const meta = getMetaStats();
  meta.unlocked = meta.unlocked || [];
  if (!meta.unlocked.includes(id)) {
    meta.unlocked.push(id);
    saveMetaStats(meta);
    const a = ACHIEVEMENTS.find((x) => x.id === id);
    if (a)
      showToast(
        t("toast_trophy", { name: tAchievement(a).name }),
        "amber",
        a.id,
      );
  }
}

function checkAchievements() {
  if (game.money >= 250) unlockAchievement("rich_250");
  if (game.relics.length >= 3) unlockAchievement("relic_3");
  if (game.shipLevel >= 3) unlockAchievement("full_rig");
  const totalWorkers =
    game.weavers.length + game.masterWeavers.length + game.sachetMakers.length;
  if (totalWorkers >= 3) unlockAchievement("artisan_guild");
}

const _toasts = [];
let _toastTimer = null;
let _toastSince = 0;

function showToast(message, tone = "teal", avatarKey = null) {
  const root = document.getElementById("toast-root");
  if (!root) return;
  _toasts.push({ message, tone, avatarKey });
  if (_toasts.length > 4) _toasts.shift();
  const live = root.firstElementChild;
  if (!live) nextToast();
  else if (!live.classList.contains("is-leaving")) scheduleToastExit();
}

function nextToast() {
  const root = document.getElementById("toast-root");
  clearTimeout(_toastTimer);
  const item = _toasts.shift();
  if (!root || !item) return;
  const tone = ["teal", "emerald", "amber", "rose"].includes(item.tone)
    ? item.tone
    : "teal";
  const el = document.createElement("div");
  el.className = `toast toast-${tone}`;
  el.setAttribute("role", "status");
  el.innerHTML = item.avatarKey
    ? gameIcon(item.avatarKey, "art-sm")
    : `<span class="toast-icon">${uiIcon(tone === "emerald" ? "check" : tone === "amber" ? "sparkle" : tone === "rose" ? "alert" : "info")}</span>`;
  const text = document.createElement("span");
  text.className = "toast-text";
  text.textContent = String(item.message || "");
  el.appendChild(text);
  root.replaceChildren(el);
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
