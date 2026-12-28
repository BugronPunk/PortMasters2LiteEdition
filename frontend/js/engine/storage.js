"use strict";

function serializeState() {
  const data = {
    ...game,
    purchasedCards: [...game.purchasedCards],
    completedOrders: [...game.completedOrders],
    selectedLaneId: game.selectedLane?.id || null,
    currentEventId: game.currentEvent?.id || null,
  };
  delete data.selectedLane;
  delete data.currentEvent;
  return data;
}

function applyState(d) {
  if (!d || typeof d !== "object" || d.phase === 0 || !d.captainId)
    return false;
  const priorLogs = logs.slice();
  resetGameState();
  logs.length = 0;
  logs.push(...priorLogs);
  const data = { ...d };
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
    Hemp: 0,
    Silk: 0,
    Tea: 0,
    "Linen Clothes": 0,
    "Cotton Clothes": 0,
    Brocade: 0,
    Sachet: 0,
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
  game._mpPhaseKey = null;
  return true;
}

function saveGame() {
  if (isMpActive()) {
    showToast("Multiplayer progress syncs automatically.", "teal");
    return false;
  }
  if (game.phase === 0 || !game.captainId) {
    showToast("Start a voyage first, then save it here.", "amber");
    return false;
  }
  if (
    game.gameOver ||
    game.phase === "endgame" ||
    game.phase === "bankruptcy"
  ) {
    showToast("This run has ended. Start a new run to save again.", "amber");
    return false;
  }
  try {
    localStorage.setItem(getSaveKey(), JSON.stringify(serializeState()));
    log("Voyage saved locally.");
    showToast("Voyage progress saved.", "emerald");
    return true;
  } catch {
    showToast("Could not save progress.", "rose");
    return false;
  }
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
    log("Resumed saved voyage.");
    showToast("Resumed saved voyage!", "teal");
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
  showToast(game.soundEnabled ? "Sound enabled" : "Sound muted", "teal");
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
