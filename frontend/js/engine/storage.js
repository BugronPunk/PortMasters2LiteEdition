"use strict";

const SAVE_VERSION = 2;
const VOYAGE_KEYS = Object.keys(freshVoyage());
const CATALOG_FIELDS = {
  selectedLane: SEA_LANES,
  _laneChoices: SEA_LANES,
  currentBoonChoices: BOONS,
  currentEvent: EVENTS,
  equippedModules: MODULES,
  _draftChoices: MODULES,
  _newModule: MODULES,
};
const NUMBERED_PHASES = {
  1: "cargo",
  2: "orders",
  3: "maintenance",
  4: "shipyard",
  5: "boon",
  worker_mgmt: "artisans",
};

function accountKey(kind) {
  return `portmasters_${kind}_${PM.user.username.toLowerCase()}`;
}

function readStored(key) {
  try {
    return JSON.parse(localStorage.getItem(key));
  } catch {
    return null;
  }
}

function writeStored(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

function serializeState() {
  const data = {
    saveVersion: SAVE_VERSION,
    logEntries: logEntries.slice(-100),
    draftSelection: _draftSelection,
  };
  for (const key of VOYAGE_KEYS) data[key] = game[key];
  for (const key of Object.keys(CATALOG_FIELDS)) {
    const value = game[key];
    data[key] = Array.isArray(value) ? value.map((x) => x.id) : value?.id;
  }
  data.purchasedCards = [...game.purchasedCards];
  data.completedOrders = [...game.completedOrders];
  return data;
}

function upgradeOutcome({ choiceIdx, deltas, outcomeMeta }) {
  const { relicId, loss, ...params } = outcomeMeta.params || {};
  if (relicId) params.relic = relicId;
  if (loss) params.gold = loss;
  return { choiceIdx, deltas, key: outcomeMeta.key, params };
}

function upgradeSave(d) {
  if (d.saveVersion === SAVE_VERSION) return d;
  return {
    ...d,
    phase: NUMBERED_PHASES[d.phase] || d.phase,
    logEntries: [],
    draftSelection: { ...d._draftSel, module: null },
    selectedLane: d.selectedLaneId,
    currentEvent: d.currentEventId,
    demandTags: d.phase2DemandTags || [],
    eventOutcome: d.eventOutcome && upgradeOutcome(d.eventOutcome),
    customerCards: Array.isArray(d.customerCards)
      ? d.customerCards.map((o) =>
          o._shadowApplied ? { ...o, reward: Math.ceil(o.reward / 1.1) } : o,
        )
      : [],
  };
}

function isUsableSave(d) {
  return !!(
    d?.captainId &&
    !d.gameOver &&
    d.inventory &&
    GOODS.every((good) => Number.isFinite(d.inventory[good]))
  );
}

function applyState(saved) {
  if (!isUsableSave(saved)) return false;
  const data = upgradeSave(saved);
  resetGameState();
  logEntries.push(...data.logEntries);
  Object.assign(_draftSelection, data.draftSelection);
  for (const key of VOYAGE_KEYS) if (key in data) game[key] = data[key];
  for (const [key, catalog] of Object.entries(CATALOG_FIELDS)) {
    const find = (ref) => catalog.find((x) => x.id === (ref?.id || ref));
    const value = data[key];
    game[key] = Array.isArray(value)
      ? value.map(find).filter(Boolean)
      : find(value) || null;
  }
  game.purchasedCards = new Set(data.purchasedCards);
  game.completedOrders = new Set(data.completedOrders);
  game._mpPhaseKey = null;
  return true;
}

function readSavedVoyage() {
  const saved = readStored(accountKey("save"));
  return isUsableSave(saved) ? saved : null;
}

function clearStored(kind) {
  try {
    localStorage.removeItem(accountKey(kind));
  } catch {}
}

function isSavableVoyage() {
  return PM.authed && !isMpActive() && game.phase !== "hub" && !game.gameOver;
}

function writeSavedVoyage(autoResume) {
  return writeStored(accountKey("save"), {
    ...serializeState(),
    _autoResume: autoResume,
  });
}

function autoSaveSolo(autoResume = true) {
  if (isSavableVoyage()) writeSavedVoyage(autoResume);
}

function saveGame() {
  if (isMpActive()) showToast(t("toast_mp_auto_sync"), "teal");
  else if (!isSavableVoyage())
    showToast(
      t(game.gameOver ? "toast_save_ended" : "toast_save_need_run"),
      "amber",
    );
  else if (writeSavedVoyage(true)) {
    log("saved_local");
    showToast(t("toast_saved"), "emerald");
  } else showToast(t("toast_save_fail"), "rose");
}

function resumeSavedVoyage() {
  if (!applyState(readSavedVoyage())) return false;
  log("resumed_local");
  showToast(t("toast_resumed"), "teal");
  return true;
}

function loadGame() {
  if (resumeSavedVoyage()) render();
}

function saveAuthUiState() {
  writeStored("portmasters_auth_ui", {
    authMode: PM.authMode,
    authDraftUser: PM.authDraftUser,
  });
}

function loadAuthUiState() {
  Object.assign(PM, readStored("portmasters_auth_ui"));
}

function saveUiState({ clearOverlays = false } = {}) {
  if (!PM.authed) return;
  const fieldValue = (id) => document.getElementById(id)?.value || "";
  writeStored(accountKey("ui"), {
    hubTab: PM.hubTab,
    historyFilter: PM.historyFilter,
    guidedPref: PM.guidedPref,
    selectedCaptainId: game.selectedCaptainId,
    selectedShipTypeId: game.selectedShipTypeId,
    soundEnabled: game.soundEnabled,
    modal: clearOverlays ? null : _activeModal,
    modalScrollTop:
      document.querySelector("#modal-root .modal-body")?.scrollTop || 0,
    shipDrawerOpen: !clearOverlays && isDrawerOpen(),
    chatDrawerOpen: !clearOverlays && isChatOpen(),
    chatDraft: fieldValue("chat-input"),
    hostRoomDraft: {
      name: fieldValue("host-room-name"),
      max: fieldValue("host-room-max"),
    },
  });
}

function applyUiPrefs(ui) {
  for (const key of ["hubTab", "historyFilter", "guidedPref"])
    if (key in ui) PM[key] = ui[key];
  if ("soundEnabled" in ui) game.soundEnabled = ui.soundEnabled;
  const captain = CAPTAINS.find((c) => c.id === ui.selectedCaptainId);
  const ship = SHIP_TYPES.find((s) => s.id === ui.selectedShipTypeId);
  if (captain && isUnlocked(captain)) game.selectedCaptainId = captain.id;
  if (ship && isUnlocked(ship)) game.selectedShipTypeId = ship.id;
}

function restoreUiOverlays() {
  const ui = PM.pendingUi;
  if (!ui) return;
  if (ui.shipDrawerOpen && !isSoloMode()) {
    ui.shipDrawerOpen = false;
    openShipDrawer();
  }
  if (ui.chatDrawerOpen && isChatAvailable()) {
    ui.chatDrawerOpen = false;
    openChatDrawer();
    document.getElementById("chat-input").value = ui.chatDraft;
  }
  if (ui.modal && canReopenModal(ui.modal.kind)) {
    const { kind, arg } = ui.modal;
    ui.modal = null;
    MODAL_OPENERS[kind](arg);
    if (kind === "host_room") {
      const draft = ui.hostRoomDraft || {};
      document.getElementById("host-room-name").value = draft.name || "";
      if (draft.max) document.getElementById("host-room-max").value = draft.max;
    }
    const body = document.querySelector("#modal-root .modal-body");
    if (body) body.scrollTop = ui.modalScrollTop;
  }
}

function persistSession() {
  autoSaveSolo();
  saveUiState();
}

window.addEventListener("pagehide", persistSession);
document.addEventListener("visibilitychange", () => {
  if (document.visibilityState === "hidden") persistSession();
});
