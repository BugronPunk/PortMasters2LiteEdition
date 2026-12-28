"use strict";

function serializeState() {
  const data = {
    ...game,
    purchasedCards: [...game.purchasedCards],
    completedOrders: [...game.completedOrders],
    selectedLaneId: game.selectedLane?.id || null,
    currentEventId: game.currentEvent?.id || null,
    _logEntries: Array.isArray(logEntries) ? logEntries.slice(-100) : [],
    _draftSel:
      typeof _draftSelection === "object" && _draftSelection
        ? { ..._draftSelection }
        : null,
  };
  delete data.selectedLane;
  delete data.currentEvent;
  return data;
}

const LEGACY_GOOD_KEYS = {
  Hemp: "Hemp Cloth",
  Tea: "Tea Leaves",
  "Linen Clothes": "Hemp Garb",
  "Cotton Clothes": "Cloth Tunic",
  Brocade: "Fine Brocade",
  Sachet: "Scented Sachet",
};
const LEGACY_PORT_KEYS = {
  "Quanzhou Port": "Quanzhou",
  "Guangzhou Port": "Guangzhou",
  "Ningbo Port": "Ningbo",
  "Yangzhou Port": "Yangzhou",
  "Hangzhou Port": "Hangzhou",
};

function migrateGoodKey(key) {
  return typeof key === "string" && LEGACY_GOOD_KEYS[key]
    ? LEGACY_GOOD_KEYS[key]
    : key;
}

function migratePortKey(port) {
  return typeof port === "string" && LEGACY_PORT_KEYS[port]
    ? LEGACY_PORT_KEYS[port]
    : port;
}

function migrateResourceList(list) {
  return Array.isArray(list)
    ? list.map((r) =>
        r && typeof r === "object" ? { ...r, type: migrateGoodKey(r.type) } : r,
      )
    : list;
}

function migrateOrderCard(order) {
  if (!order || typeof order !== "object") return order;
  return {
    ...order,
    demandPort: migratePortKey(order.demandPort),
    resources: migrateResourceList(order.resources),
  };
}

function migrateGoodMap(map) {
  if (!map || typeof map !== "object") return map;
  const out = {};
  for (const key of Object.keys(map)) {
    const target = migrateGoodKey(key);
    out[target] = (Number(out[target]) || 0) + (Number(map[key]) || 0);
  }
  return out;
}

function migrateEventMeta(meta) {
  if (!meta || typeof meta !== "object" || !meta.params) return meta;
  const params = { ...meta.params };
  if (typeof params.good === "string")
    params.good = migrateGoodKey(params.good);
  return { ...meta, params };
}

function migrateLegacyStateKeys(data) {
  if (data.inventory) data.inventory = migrateGoodMap(data.inventory);
  if (data.dockDelivery) data.dockDelivery = migrateGoodMap(data.dockDelivery);
  for (const key of ["weavers", "masterWeavers", "sachetMakers"]) {
    if (!Array.isArray(data[key])) continue;
    data[key] = data[key].map((w) =>
      w && typeof w === "object" && typeof w.task === "string"
        ? { ...w, task: migrateGoodKey(w.task) }
        : w,
    );
  }
  if (Array.isArray(data.phase2DemandTags)) {
    data.phase2DemandTags = data.phase2DemandTags.map(migrateGoodKey);
  }
  if (Array.isArray(data.revealedIntel)) {
    data.revealedIntel = data.revealedIntel.map((r) =>
      r && typeof r === "object"
        ? {
            ...r,
            item: migrateGoodKey(r.item),
            port: migratePortKey(r.port),
            order: migrateOrderCard(r.order),
          }
        : r,
    );
  }
  if (Array.isArray(data.resourceCards)) {
    data.resourceCards = data.resourceCards.map((c) =>
      c && typeof c === "object"
        ? {
            ...c,
            port: migratePortKey(c.port),
            resources: migrateResourceList(c.resources),
          }
        : c,
    );
  }
  if (data.lockedCard && typeof data.lockedCard === "object") {
    data.lockedCard = {
      ...data.lockedCard,
      port: migratePortKey(data.lockedCard.port),
      resources: migrateResourceList(data.lockedCard.resources),
    };
  }
  if (Array.isArray(data.customerCards)) {
    data.customerCards = data.customerCards.map(migrateOrderCard);
  }
  if (typeof data.surgePort === "string") {
    data.surgePort = migratePortKey(data.surgePort);
  }
  if (typeof data.surgeItem === "string") {
    data.surgeItem = migrateGoodKey(data.surgeItem);
  }
  if (data._lastEventOutcomeMeta) {
    data._lastEventOutcomeMeta = migrateEventMeta(data._lastEventOutcomeMeta);
  }
  const outcome = data.eventOutcome;
  if (outcome && typeof outcome === "object") {
    data.eventOutcome = {
      ...outcome,
      outcomeMeta: migrateEventMeta(outcome.outcomeMeta),
      deltas: Array.isArray(outcome.deltas)
        ? outcome.deltas.map((d) =>
            d && typeof d === "object" && d.kind === "good"
              ? {
                  ...d,
                  good: migrateGoodKey(d.good),
                  icon: migrateGoodKey(d.icon),
                }
              : d,
          )
        : outcome.deltas,
    };
  }
}

function applyState(d) {
  if (!d || typeof d !== "object" || d.phase === 0 || !d.captainId)
    return false;
  const savedLogs =
    Array.isArray(d._logEntries) && d._logEntries.length
      ? d._logEntries.filter(
          (e) => e && typeof e === "object" && typeof e.key === "string",
        )
      : null;
  const savedDraftSel =
    d._draftSel && typeof d._draftSel === "object" ? { ...d._draftSel } : null;
  const priorEntries = savedLogs || logEntries.slice();
  resetGameState();
  logEntries.length = 0;
  logEntries.push(...priorEntries);
  rebuildLogs();
  const data = { ...d };
  migrateLegacyStateKeys(data);
  const laneId =
    data.selectedLaneId !== undefined
      ? data.selectedLaneId
      : data.selectedLane?.id;
  const eventId =
    data.currentEventId !== undefined
      ? data.currentEventId
      : data.currentEvent?.id;
  delete data.selectedLaneId;
  delete data.currentEventId;
  delete data.selectedLane;
  delete data.currentEvent;
  delete data._logEntries;
  delete data._draftSel;
  delete data._autoResume;
  delete data._savedAt;
  delete data.materialCosts;
  delete data.maintenanceCosts;
  delete data.vatPaid;
  delete data.incomeTaxPaid;
  delete data.purchaseCount;
  delete data._upkeepPaid;
  const validKeys = new Set(Object.keys(game));
  for (const key of Object.keys(data)) {
    if (!validKeys.has(key)) delete data[key];
  }
  Object.assign(game, data);
  game.purchasedCards = new Set(
    Array.isArray(data.purchasedCards) ? data.purchasedCards : [],
  );
  game.completedOrders = new Set(
    Array.isArray(data.completedOrders) ? data.completedOrders : [],
  );
  game.selectedLane = SEA_LANES.find((l) => l.id === laneId) || null;
  game.currentEvent = EVENTS.find((e) => e.id === eventId) || null;
  if (game.phase !== "event") game.eventOutcome = null;
  if (game.phase === "event" && !game.currentEvent && !game.eventOutcome)
    game.phase = 2;
  game.guidedMode = !!data.guidedMode && !isMpActive();
  game.modifierFlags =
    data.modifierFlags && typeof data.modifierFlags === "object"
      ? data.modifierFlags
      : {};
  game._laneChoices = (
    Array.isArray(data._laneChoices) ? data._laneChoices : []
  )
    .map((l) => SEA_LANES.find((x) => x.id === (l && l.id ? l.id : l)))
    .filter((l, i, arr) => l && arr.findIndex((x) => x && x.id === l.id) === i);
  if (!game._laneChoices.length) {
    game._laneChoices = pickLaneChoices(game.currentRound);
  }
  const invDefaults = {
    "Hemp Cloth": 0,
    Silk: 0,
    "Tea Leaves": 0,
    "Hemp Garb": 0,
    "Cloth Tunic": 0,
    "Fine Brocade": 0,
    "Scented Sachet": 0,
  };
  game.inventory = { ...invDefaults };
  if (data.inventory && typeof data.inventory === "object") {
    for (const key of Object.keys(invDefaults)) {
      const amount = Number(data.inventory[key]);
      if (Number.isFinite(amount)) game.inventory[key] = amount;
    }
  }
  const workerTypes = {
    weavers: "weaver",
    masterWeavers: "master",
    sachetMakers: "sachet_maker",
  };
  for (const key of Object.keys(workerTypes)) {
    const list = Array.isArray(game[key]) ? game[key] : [];
    const allowedTasks = WORKER_TASKS[workerTypes[key]];
    game[key] = list.map((w) => {
      const worker = w && typeof w === "object" ? w : {};
      const producedCount =
        Number(worker.producedCount ?? worker.crafts ?? 0) || 0;
      return {
        task:
          typeof worker.task === "string" && allowedTasks.includes(worker.task)
            ? worker.task
            : null,
        producedCount,
        isSkilled: !!worker.isSkilled,
      };
    });
  }
  const canonicalModule = (m) => {
    const id = typeof m === "string" ? m : m && m.id;
    return id ? MODULES.find((x) => x.id === id) || null : null;
  };
  const seenModules = new Set();
  game.equippedModules = (
    Array.isArray(data.equippedModules) ? data.equippedModules : []
  )
    .map(canonicalModule)
    .filter((m) => {
      if (!m || seenModules.has(m.id)) return false;
      seenModules.add(m.id);
      return true;
    })
    .slice(0, Math.max(0, getMaxModuleSlots()));
  game.shipUpgradePenalty = hasModule("bulk_hauler") ? 15 : 0;
  game.maintenancePenalty = hasModule("overdrive_engine") ? 10 : 0;
  game.relics = [
    ...new Set(
      (Array.isArray(data.relics) ? data.relics : []).filter(
        (id) => RELICS[id],
      ),
    ),
  ];
  game.banes = [
    ...new Set(
      (Array.isArray(data.banes) ? data.banes : []).filter((id) => BANES[id]),
    ),
  ];
  game.resourceCards = (
    Array.isArray(data.resourceCards) ? data.resourceCards : []
  )
    .filter((c) => c && typeof c === "object")
    .map((c, i) => ({
      ...c,
      id: typeof c.id === "number" ? c.id : i,
      uid: c.uid || newCardUid(),
    }));
  const shadowOwned = hasRelic("shadow_ledger");
  game.customerCards = (
    Array.isArray(data.customerCards) ? data.customerCards : []
  ).map((o) =>
    o && typeof o === "object"
      ? {
          ...o,
          _shadowApplied:
            typeof o._shadowApplied === "boolean"
              ? o._shadowApplied
              : shadowOwned,
        }
      : o,
  );
  const seenBoons = new Set();
  game.currentBoonChoices = (
    Array.isArray(data.currentBoonChoices) ? data.currentBoonChoices : []
  )
    .map((b) =>
      BOONS.find((x) => x.id === (b && typeof b === "object" ? b.id : b)),
    )
    .filter((b) => {
      if (!b || seenBoons.has(b.id)) return false;
      seenBoons.add(b.id);
      return true;
    });
  if (game.phase === 5 && !game.currentBoonChoices.length) {
    game.currentBoonChoices = rollBoonChoices();
  }
  game.phase2DemandTags = Array.isArray(data.phase2DemandTags)
    ? data.phase2DemandTags
    : [];
  game.revealedIntel = Array.isArray(data.revealedIntel)
    ? data.revealedIntel
    : [];
  if (game.lockedCard)
    game.lockedCard = {
      ...game.lockedCard,
      uid: game.lockedCard.uid || newCardUid(),
    };
  game._draftChoices = Array.isArray(data._draftChoices)
    ? data._draftChoices
        .map(canonicalModule)
        .filter(
          (m, i, arr) => m && arr.findIndex((x) => x && x.id === m.id) === i,
        )
    : null;
  game._newModule = canonicalModule(data._newModule);
  const activeBoon = BOONS.find((b) => b.id === game.activeBoonId);
  game.activeBoonId = activeBoon ? activeBoon.id : null;
  if (
    game.phase === "module_draft" &&
    (!game._draftChoices || !game._draftChoices.length)
  ) {
    game._draftChoices = rollModuleBatch();
  }
  if (savedDraftSel && typeof _draftSelection === "object" && _draftSelection) {
    Object.assign(_draftSelection, savedDraftSel);
  }
  game._mpPhaseKey = null;
  return true;
}

function canAutoSaveSolo() {
  return !!(
    typeof PM !== "undefined" &&
    PM.authed &&
    !isMpActive() &&
    game.phase !== 0 &&
    game.captainId &&
    !game.gameOver &&
    game.phase !== "endgame" &&
    game.phase !== "bankruptcy"
  );
}

function autoSaveSolo(autoResume = true) {
  if (!canAutoSaveSolo()) return false;
  try {
    const payload = {
      ...serializeState(),
      _autoResume: !!autoResume,
      _savedAt: Date.now(),
    };
    localStorage.setItem(getSaveKey(), JSON.stringify(payload));
    return true;
  } catch {
    return false;
  }
}

function tryAutoResumeSolo() {
  if (isMpActive()) return false;
  try {
    const raw = localStorage.getItem(getSaveKey());
    if (!raw) return false;
    const d = JSON.parse(raw);
    if (!d || d.gameOver || d.phase === 0 || !d.captainId) return false;
    if (d.phase === "endgame" || d.phase === "bankruptcy") {
      localStorage.removeItem(getSaveKey());
      return false;
    }
    if (d._autoResume === false) return false;
    return applyState(d);
  } catch {
    return false;
  }
}

function saveGame() {
  if (isMpActive()) {
    showToast(t("toast_mp_auto_sync"), "teal");
    return false;
  }
  if (game.phase === 0 || !game.captainId) {
    showToast(t("toast_save_need_run"), "amber");
    return false;
  }
  if (
    game.gameOver ||
    game.phase === "endgame" ||
    game.phase === "bankruptcy"
  ) {
    showToast(t("toast_save_ended"), "amber");
    return false;
  }
  try {
    localStorage.setItem(
      getSaveKey(),
      JSON.stringify({
        ...serializeState(),
        _autoResume: true,
        _savedAt: Date.now(),
      }),
    );
    log("saved_local", {});
    showToast(t("toast_saved"), "emerald");
    return true;
  } catch {
    showToast(t("toast_save_fail"), "rose");
    return false;
  }
}

function getUiStateKey() {
  const u =
    PM.user && PM.user.username ? PM.user.username.toLowerCase() : "guest";
  return `portmasters_ui_${u}`;
}

const RESTORABLE_MODAL_KINDS = new Set([
  "codex",
  "glossary",
  "tip",
  "tips",
  "upgrades",
  "log",
  "order_detail",
  "rumor",
  "achievements",
  "tutorial",
  "mp_standings",
  "host_room",
  "invite_room",
]);

let _uiRestoring = false;

function saveAuthUiState() {
  try {
    localStorage.setItem(
      "portmasters_auth_ui",
      JSON.stringify({
        authMode: PM.authMode === "register" ? "register" : "login",
        authDraftUser: String(PM.authDraftUser || "").slice(0, 24),
      }),
    );
  } catch {}
}

function loadAuthUiState() {
  try {
    const raw = localStorage.getItem("portmasters_auth_ui");
    if (!raw) return;
    const d = JSON.parse(raw);
    if (!d || typeof d !== "object") return;
    if (d.authMode === "register" || d.authMode === "login") {
      PM.authMode = d.authMode;
    }
    if (typeof d.authDraftUser === "string") {
      PM.authDraftUser = d.authDraftUser.slice(0, 24);
    }
  } catch {}
}

function saveUiState(opts = {}) {
  if (_uiRestoring || typeof PM === "undefined" || !PM.authed || !PM.user) {
    return false;
  }
  try {
    const clearOverlays = !!opts.clearOverlays;
    const activeModal =
      !clearOverlays &&
      typeof _activeModalRef !== "undefined" &&
      _activeModalRef &&
      RESTORABLE_MODAL_KINDS.has(_activeModalRef.kind)
        ? {
            kind: _activeModalRef.kind,
            arg: _activeModalRef.arg !== undefined ? _activeModalRef.arg : null,
          }
        : null;
    const modalBody = activeModal
      ? document.querySelector("#modal-root .modal-body")
      : null;
    const chatOpen =
      !clearOverlays && typeof isChatOpen === "function" && isChatOpen();
    const shipOpen =
      !clearOverlays && typeof isDrawerOpen === "function" && isDrawerOpen();
    const chatInput = chatOpen ? document.getElementById("chat-input") : null;
    const hostNameInput =
      activeModal && activeModal.kind === "host_room"
        ? document.getElementById("host-room-name")
        : null;
    const hostMaxInput =
      activeModal && activeModal.kind === "host_room"
        ? document.getElementById("host-room-max")
        : null;

    const payload = {
      hubTab: ["solo", "multi", "history"].includes(PM.hubTab)
        ? PM.hubTab
        : "solo",
      historyFilter: ["all", "solo", "multi"].includes(PM.historyFilter)
        ? PM.historyFilter
        : "all",
      guidedPref: PM.guidedPref === null ? null : !!PM.guidedPref,
      selectedCaptainId: game.selectedCaptainId || "fleet_commander",
      selectedShipTypeId: game.selectedShipTypeId || "merchant_junk",
      soundEnabled: !!game.soundEnabled,
      modal: activeModal,
      modalScrollTop: modalBody ? modalBody.scrollTop || 0 : 0,
      shipDrawerOpen: shipOpen,
      chatDrawerOpen: chatOpen,
      chatDraft: chatInput ? String(chatInput.value || "").slice(0, 240) : "",
      hostRoomDraft:
        hostNameInput || hostMaxInput
          ? {
              name: hostNameInput ? String(hostNameInput.value || "") : "",
              max: hostMaxInput ? String(hostMaxInput.value || "5") : "5",
            }
          : null,
      savedAt: Date.now(),
    };
    localStorage.setItem(getUiStateKey(), JSON.stringify(payload));
    return true;
  } catch {
    return false;
  }
}

function loadUiState() {
  if (typeof PM === "undefined" || !PM.user) return null;
  try {
    const raw = localStorage.getItem(getUiStateKey());
    if (!raw) return null;
    const d = JSON.parse(raw);
    return d && typeof d === "object" ? d : null;
  } catch {
    return null;
  }
}

function applyUiPrefsFromSaved(ui) {
  if (!ui || typeof ui !== "object") return;
  if (["solo", "multi", "history"].includes(ui.hubTab)) {
    PM.hubTab = ui.hubTab;
  }
  if (["all", "solo", "multi"].includes(ui.historyFilter)) {
    PM.historyFilter = ui.historyFilter;
  }
  if (typeof ui.guidedPref === "boolean") {
    PM.guidedPref = ui.guidedPref;
  } else if (ui.guidedPref === null) {
    PM.guidedPref = null;
  }
  if (typeof ui.soundEnabled === "boolean") {
    game.soundEnabled = ui.soundEnabled;
  }
  if (typeof ui.selectedCaptainId === "string") {
    const cap = CAPTAINS.find((c) => c.id === ui.selectedCaptainId);
    if (cap && isCaptainUnlocked(cap)) game.selectedCaptainId = cap.id;
  }
  if (typeof ui.selectedShipTypeId === "string") {
    const ship = SHIP_TYPES.find((s) => s.id === ui.selectedShipTypeId);
    if (ship && isShipUnlocked(ship)) game.selectedShipTypeId = ship.id;
  }
}

function reopenSavedModal(modal, ui) {
  if (!modal || !RESTORABLE_MODAL_KINDS.has(modal.kind)) return false;
  const { kind, arg } = modal;
  const inRun = game.phase !== 0 && !game.gameOver;
  if (
    ["tip", "upgrades", "log", "order_detail", "rumor"].includes(kind) &&
    !inRun
  ) {
    return false;
  }
  if (kind === "mp_standings" && !isMpActive()) return false;
  if (kind === "invite_room" && !PM.myRoom) return false;
  if (kind === "host_room" && (PM.myRoom || isMpActive() || game.phase !== 0)) {
    return false;
  }
  if (kind === "order_detail" && !game.customerCards?.[arg]) return false;

  if (kind === "codex" && typeof showCodex === "function") showCodex(arg);
  else if (kind === "glossary" && typeof showGlossaryModal === "function")
    showGlossaryModal(arg);
  else if (kind === "tip" && typeof showTipModal === "function") showTipModal();
  else if (kind === "tips" && typeof showTips === "function") showTips();
  else if (kind === "upgrades" && typeof showUpgradesModal === "function")
    showUpgradesModal();
  else if (kind === "log" && typeof showLogModal === "function") showLogModal();
  else if (
    kind === "order_detail" &&
    typeof showOrderDetailModal === "function"
  )
    showOrderDetailModal(arg);
  else if (kind === "rumor" && typeof showRumorBoard === "function")
    showRumorBoard();
  else if (
    kind === "achievements" &&
    typeof showAchievementsModal === "function"
  )
    showAchievementsModal();
  else if (kind === "tutorial" && typeof showTutorial === "function")
    showTutorial(Number(arg) || 0);
  else if (
    kind === "mp_standings" &&
    typeof showMpStandingsModal === "function"
  )
    showMpStandingsModal();
  else if (kind === "host_room" && typeof openHostRoomModal === "function") {
    openHostRoomModal();
    if (ui && ui.hostRoomDraft) {
      const nEl = document.getElementById("host-room-name");
      const mEl = document.getElementById("host-room-max");
      if (nEl && typeof ui.hostRoomDraft.name === "string")
        nEl.value = ui.hostRoomDraft.name;
      if (mEl && typeof ui.hostRoomDraft.max === "string")
        mEl.value = ui.hostRoomDraft.max;
    }
  } else if (
    kind === "invite_room" &&
    typeof openInviteRoomModal === "function"
  ) {
    openInviteRoomModal();
  } else {
    return false;
  }

  if (ui && Number(ui.modalScrollTop) > 0) {
    const body = document.querySelector("#modal-root .modal-body");
    if (body) body.scrollTop = Number(ui.modalScrollTop);
  }
  return true;
}

function restoreUiOverlays(stage = "auth") {
  const pending = PM._pendingUiRestore;
  if (!pending || typeof pending !== "object") return;
  _uiRestoring = true;
  try {
    if (stage === "auth" || stage === "match") {
      if (
        pending.shipDrawerOpen &&
        game.phase !== 0 &&
        typeof openShipDrawer === "function"
      ) {
        openShipDrawer();
        pending.shipDrawerOpen = false;
      }
      if (pending.modal) {
        const deferToLobby =
          stage === "auth" && pending.modal.kind === "invite_room";
        const deferToMatch =
          stage === "auth" && pending.modal.kind === "mp_standings";
        if (!deferToLobby && !deferToMatch) {
          reopenSavedModal(pending.modal, pending);
          pending.modal = null;
        }
      }
    }
    if (stage === "lobby" || stage === "match") {
      if (
        pending.chatDrawerOpen &&
        typeof isChatAvailable === "function" &&
        isChatAvailable() &&
        typeof openChatDrawer === "function"
      ) {
        openChatDrawer();
        if (pending.chatDraft) {
          const inp = document.getElementById("chat-input");
          if (inp) inp.value = pending.chatDraft;
        }
        pending.chatDrawerOpen = false;
      }
      if (
        stage === "lobby" &&
        pending.modal &&
        pending.modal.kind === "invite_room" &&
        PM.myRoom
      ) {
        reopenSavedModal(pending.modal, pending);
        pending.modal = null;
      }
    }
    if (!pending.modal && !pending.shipDrawerOpen && !pending.chatDrawerOpen) {
      PM._pendingUiRestore = null;
    }
  } finally {
    _uiRestoring = false;
  }
}

if (typeof window !== "undefined") {
  window.addEventListener("beforeunload", () => {
    autoSaveSolo(true);
    saveUiState();
  });
  window.addEventListener("pagehide", () => {
    autoSaveSolo(true);
    saveUiState();
  });
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "hidden") {
      autoSaveSolo(true);
      saveUiState();
    }
  });
}

function loadGame() {
  try {
    const raw = localStorage.getItem(getSaveKey());
    if (!raw) return false;
    const d = JSON.parse(raw);
    if (!d || d.gameOver || d.phase === 0 || !d.captainId) return false;
    if (d.phase === "endgame" || d.phase === "bankruptcy") {
      localStorage.removeItem(getSaveKey());
      return false;
    }
    if (!applyState(d)) return false;
    log("resumed_local", {});
    showToast(t("toast_resumed"), "teal");
    render();
    return true;
  } catch {
    return false;
  }
}

let _audioCtx = null;

function toggleSound() {
  game.soundEnabled = !game.soundEnabled;
  if (typeof renderSoundIcon === "function") renderSoundIcon();
  saveUiState();
  showToast(
    t(game.soundEnabled ? "toast_sound_on" : "toast_sound_off"),
    "teal",
  );
}

function triggerJuice() {
  if (game.soundEnabled) playSound();
}

function playSound() {
  try {
    const AudioCtor = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtor) return;
    if (!_audioCtx) _audioCtx = new AudioCtor();
    if (_audioCtx.state === "suspended") _audioCtx.resume();
    const osc = _audioCtx.createOscillator();
    const gain = _audioCtx.createGain();
    osc.connect(gain);
    gain.connect(_audioCtx.destination);
    osc.frequency.setValueAtTime(520, _audioCtx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(
      880,
      _audioCtx.currentTime + 0.09,
    );
    gain.gain.setValueAtTime(0.16, _audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.005, _audioCtx.currentTime + 0.25);
    osc.start();
    osc.stop(_audioCtx.currentTime + 0.25);
  } catch {}
}
