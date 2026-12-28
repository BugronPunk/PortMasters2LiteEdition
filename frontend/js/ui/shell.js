"use strict";

function getVisibleMenuItems() {
  const menu = document.getElementById("overflow-menu");
  if (!menu) return [];
  return [...menu.querySelectorAll('[role="menuitem"]')].filter(
    (el) => el.offsetParent !== null && !el.disabled,
  );
}
function toggleOverflowMenu(ev) {
  if (ev) ev.stopPropagation();
  const menu = document.getElementById("overflow-menu");
  const btn = document.getElementById("btn-more");
  if (!menu || !btn) return;
  const open = menu.classList.toggle("is-open");
  btn.setAttribute("aria-expanded", String(open));
  if (open) {
    const items = getVisibleMenuItems();
    if (items.length) items[0].focus({ preventScroll: true });
  }
}
function closeOverflowMenu(returnFocus = false) {
  const menu = document.getElementById("overflow-menu");
  const btn = document.getElementById("btn-more");
  if (menu) menu.classList.remove("is-open");
  if (btn) {
    btn.setAttribute("aria-expanded", "false");
    if (returnFocus) btn.focus({ preventScroll: true });
  }
}
document.addEventListener("click", (e) => {
  const menu = document.getElementById("overflow-menu");
  if (
    menu &&
    menu.classList.contains("is-open") &&
    !e.target.closest(".menu-wrap")
  ) {
    closeOverflowMenu();
  }
});

let _saveFeedbackTimer = null;
function handleSaveClick() {
  const ok = saveGame();
  if (ok) {
    const btn = document.getElementById("btn-save");
    const lbl = document.getElementById("save-btn-label");
    if (btn && lbl) {
      btn.classList.add("is-saved");
      lbl.textContent = "Saved";
      clearTimeout(_saveFeedbackTimer);
      _saveFeedbackTimer = setTimeout(() => {
        btn.classList.remove("is-saved");
        lbl.textContent = "Save";
      }, 2000);
    }
  }
}

function renderSoundIcon() {
  const iconName = game.soundEnabled ? "volume" : "mute";
  const el = document.getElementById("sound-icon");
  if (el) el.innerHTML = uiIcon(iconName);
  const menuIcon = document.getElementById("menu-sound-icon");
  if (menuIcon) menuIcon.innerHTML = uiIcon(iconName);
  const menuLabel = document.getElementById("menu-sound-label");
  if (menuLabel)
    menuLabel.textContent = game.soundEnabled
      ? "Mute sound"
      : "Enable sound";
  const btn = document.getElementById("btn-sound");
  if (btn) {
    btn.title = game.soundEnabled ? "Mute sound" : "Enable sound";
    btn.setAttribute(
      "aria-label",
      game.soundEnabled ? "Mute sound" : "Enable sound",
    );
    btn.setAttribute("aria-pressed", String(game.soundEnabled));
  }
}

let _draftSelection = { sea_lane: null, boon: null, module: null };

function pickDraft(kind, val) {
  _draftSelection[kind] = val;
  renderPhase();
  renderControls();
}

function confirmDraft(kind) {
  if (isMpActive() && PM.mpWaiting) return;
  if (kind === "sea_lane") {
    const lanes = game._laneChoices || SEA_LANES.slice(0, 3);
    const id =
      _draftSelection.sea_lane &&
      lanes.some((l) => l.id === _draftSelection.sea_lane)
        ? _draftSelection.sea_lane
        : lanes[0].id;
    selectSeaLane(id);
  } else if (kind === "boon") {
    const picks = game.currentBoonChoices || [];
    const id =
      _draftSelection.boon &&
      picks.some((b) => b.id === _draftSelection.boon)
        ? _draftSelection.boon
        : picks[0]?.id;
    if (id) selectBoonById(id);
  } else if (kind === "module") {
    const choices = game._draftChoices || [];
    const idx =
      typeof _draftSelection.module === "number" &&
      choices[_draftSelection.module]
        ? _draftSelection.module
        : 0;
    handleModuleSelect(idx);
  }
}

let _lastRenderedPhase;
function render() {
  try {
    const restartLbl = document.getElementById("menu-restart-label");
    if (restartLbl)
      restartLbl.textContent = isMpActive()
        ? "Leave match"
        : "Restart run";
    document.body.classList.toggle("is-authed", !!PM.authed);
    if (!PM.authed) {
      document.body.classList.remove("in-port", "is-mp", "is-run");
      const app = document.getElementById("app");
      if (app) app.dataset.mode = "solo";
      renderSoundIcon();
      renderHeaderStepper();
      renderTopbarHUD();
      renderStatus();
      renderControls();
      const p = document.getElementById("phase-panel");
      if (p) renderAuthScreen(p);
      return;
    }
    const solo = isSoloMode();
    const app = document.getElementById("app");
    if (app) app.dataset.mode = solo ? "solo" : "run";
    document.body.classList.toggle("is-run", !solo);
    document.body.classList.toggle("is-mp", isMpActive());
    document.body.classList.toggle("in-port", game.phase === 0);
    if (
      PM.mpWaiting &&
      isMpActive() &&
      !game.gameOver &&
      document.querySelector("#modal-root .modal-card")
    ) {
      closeModal();
    }

    if (game.phase !== _lastRenderedPhase) {
      if (game.phase === "sea_lane") {
        const lanes = game._laneChoices || SEA_LANES.slice(0, 3);
        _draftSelection.sea_lane = lanes.some((l) => l.id === "tradewind")
          ? "tradewind"
          : lanes[0]?.id;
      } else if (game.phase === 5) {
        _draftSelection.boon = game.currentBoonChoices?.[0]?.id || null;
      } else if (game.phase === "module_draft") {
        _draftSelection.module = 0;
      }
    }

    renderSoundIcon();
    renderHeaderStepper();
    renderTopbarHUD();
    renderStatus();
    renderPhase();
    renderControls();
    _lastRenderedPhase = game.phase;
    if (isMpActive()) pmScheduleSync();
  } catch (err) {
    console.error("Render Error:", err);
  }
}

function renderHeaderStepper() {
  const el = document.getElementById("header-stepper");
  if (!el) return;
  const cur = getStageIndex();
  if (cur < 0) {
    el.innerHTML = "";
    return;
  }
  const coursePips = Array.from({ length: game.maxRounds }, (_, idx) => {
    const v = idx + 1;
    return `<span class="course-pip ${v < game.currentRound ? "is-done" : v === game.currentRound ? "is-now" : ""}"></span>`;
  }).join("");
  el.innerHTML = `<span class="voyage-track" aria-label="Voyage ${game.currentRound} of ${game.maxRounds}"><span class="voyage-track-lbl">Voyage ${game.currentRound}/${game.maxRounds}</span><span class="course-pips" aria-hidden="true">${coursePips}</span></span>`;
}

function renderFolioRouteHTML() {
  const cur = getStageIndex();
  if (cur < 0) return "";
  const tasks = {
    sea_lane: "Sea lane",
    5: "Boon",
    1: "Market",
    worker_mgmt: "Artisans",
    event: "Encounter",
    2: "Orders",
    3: "Settlement",
    4: "Shipyard",
    module_draft: "Modules",
    module_swap: "Replace",
  };
  const steps = STAGES.map((s, i) => {
    const state = i < cur ? "done" : i === cur ? "current" : "todo";
    const dot = i < cur ? uiIcon("check") : String(i + 1);
    const sub =
      i === cur && tasks[game.phase] && tasks[game.phase] !== s.label
        ? `<small> · ${tasks[game.phase]}</small>`
        : "";
    const item = `<span class="stepper-item ${state}"${i === cur ? ' aria-current="step"' : ""}><span class="stepper-dot">${dot}</span><span class="stepper-label">${s.label}${sub}</span></span>`;
    return i < STAGES.length - 1
      ? `${item}<span class="stepper-sep${i < cur ? " is-done" : ""}" aria-hidden="true"></span>`
      : item;
  }).join("");
  let mpReadyHtml = "";
  if (isMpActive() && PM.match) {
    const total = Math.max(1, PM.match.active_count || 2);
    const ready = PM.match.ready_count || 0;
    const bars = Array.from(
      { length: total },
      (_, i) => `<i${i < ready ? ' class="is-filled"' : ""}></i>`,
    ).join("");
    mpReadyHtml = `<span class="ready-pips"><span class="ready-pips-bars" aria-hidden="true">${bars}</span><span>Ready ${ready}/${total}</span></span>`;
  }
  return `<div class="folio-route"><div class="stage-stepper" aria-label="Voyage steps">${steps}</div>${mpReadyHtml ? `<div class="folio-route-right">${mpReadyHtml}</div>` : ""}</div>`;
}

function renderTopbarHUD() {
  const el = document.getElementById("topbar-hud");
  const badge = document.getElementById("ship-cargo-badge");
  if (badge) badge.textContent = String(cargoCount());
  if (!el) return;
  if (isSoloMode()) {
    el.hidden = true;
    el.innerHTML = "";
    return;
  }
  const inYard = [4, "module_draft", "module_swap"].includes(game.phase);
  const pending = getPendingObligations();
  const safe = game.money >= pending.total;
  const diff = Math.abs(game.money - pending.total);
  const reserveTip = inYard
    ? safe
      ? "Gold left after setting aside estimated departure tax."
      : "Gold still needed for estimated departure tax."
    : safe
      ? "Gold left after setting aside upkeep."
      : "Gold still needed to cover upkeep.";
  el.hidden = false;
  el.innerHTML = `
    <span class="hud-metric is-gold" title="Gold pays for cargo, upgrades, and upkeep"><span class="hud-k">Gold</span><span class="hud-v">${game.money}g</span></span>
    <span class="hud-divider" aria-hidden="true"></span>
    <span class="hud-metric" title="Reputation is your score. Ship orders to raise it."><span class="hud-k">Rep</span><span class="hud-v">${game.score}</span></span>
    <span class="hud-divider" aria-hidden="true"></span>
    <span class="hud-metric ${safe ? "is-safe" : "is-short"}" title="${reserveTip}"><span class="hud-k">${safe ? "Safe" : "Short"}</span><span class="hud-v">${diff}g</span></span>
  `;
}

function buildCargoChip(r) {
  const qty = game.inventory[r] || 0;
  return `<div class="cargo-chip hold-slot${qty === 0 ? " is-zero" : ""}" data-good="${r}" title="${rawName(r)}: ${qty}. Crafted good for orders.">
    <span class="cargo-chip-left">${gameIcon(r, "art-xs")}<span>${rawName(r)}</span></span>
    <span class="tnum">${qty}</span>
  </div>`;
}

function buildGearStrip() {
  const all = [
    ...game.equippedModules.map((m) => ({
      id: m.id,
      name: m.name,
      kind: "Module",
      desc: m.desc,
      bane: false,
    })),
    ...game.relics.map((id) => ({
      id,
      name: RELICS[id].name,
      kind: "Relic",
      desc: RELICS[id].desc,
      bane: false,
    })),
    ...game.banes.map((id) => ({
      id,
      name: BANES[id].name,
      kind: "Bane",
      desc: BANES[id].desc,
      bane: true,
    })),
  ];
  if (!all.length)
    return `<button type="button" class="btn btn-ghost btn-sm" onclick="showUpgradesModal()">None installed yet</button>`;
  if (all.length <= 2) {
    return `<div class="gear-list">${all.map((x) => `<button type="button" class="gear-row${x.bane ? " is-bane" : ""}" onclick="showUpgradesModal()" title="${escapeHtml(x.name)}: ${escapeHtml(x.desc)}">${gameIcon(x.id, "art-xs")}<span class="gear-row-text"><strong>${escapeHtml(x.name)}</strong><span>${x.kind}</span></span></button>`).join("")}</div>`;
  }
  return `<div class="gear-strip">${all.map((x) => `<button type="button" class="gear-btn${x.bane ? " is-bane" : ""}" onclick="showUpgradesModal()" title="${escapeHtml(x.name)}: ${escapeHtml(x.desc)}">${gameIcon(x.id, "art-sm")}</button>`).join("")}</div>`;
}

function buildStatusHTML() {
  const cap = CAPTAINS.find((c) => c.id === game.captainId);
  const ship =
    SHIP_TYPES.find((s) => s.id === game.shipTypeId) || SHIP_TYPES[0];
  const inYard = [4, "module_draft", "module_swap"].includes(game.phase);
  const pending = getPendingObligations();
  const safe = game.money >= pending.total;
  const diff = Math.abs(game.money - pending.total);
  const stripTip = inYard
    ? "Estimated voyage income tax due when departing the Shipyard."
    : "Upkeep is artisan wages plus ship maintenance, paid at the Dock.";
  const reserveTip = inYard
    ? safe
      ? "Gold left after setting aside estimated departure tax."
      : "Gold still needed for estimated departure tax."
    : safe
      ? "Gold left after setting aside upkeep."
      : "Gold still needed to cover upkeep.";
  const maxSlots = getMaxModuleSlots();
  const freightOff =
    game.shipLevel * 5 +
    (game.shipTypeId === "swift_clipper" ? 3 : 0) +
    (game.modifierFlags.transport_flat_discount || 0);
  const freightLabel =
    freightOff > 0 ? `Freight off ${freightOff}g` : ship.effectLabel;
  const rawTiles = RESOURCES.map((r) => {
    const qty = game.inventory[r] || 0;
    return `<div class="cargo-raw-tile hold-slot${qty === 0 ? " is-zero" : ""}" data-good="${r}" title="${rawName(r)}: ${qty}. Raw good for orders and artisan recipes.">
      ${gameIcon(r, "art-sm")}
      <span class="cargo-raw-name">${rawName(r)}</span>
      <span class="cargo-raw-qty">${qty}</span>
    </div>`;
  }).join("");
  const craftedTiles = PRODUCTS.map(buildCargoChip).join("");
  const activeLane = game.selectedLane;
  const activeBoon = BOONS.find((b) => b.id === game.activeBoonId);
  const voyageContext =
    activeLane || activeBoon
      ? `<div class="voyage-tags-2">
        ${activeLane ? `<div class="gear-row" title="${escapeHtml(activeLane.name)}">${gameIcon(activeLane.id, "art-xs")}<span class="gear-row-text"><strong>${activeLane.name}</strong><span>Sea lane</span></span></div>` : ""}
        ${activeBoon ? `<div class="gear-row" title="${escapeHtml(activeBoon.name)}">${gameIcon(activeBoon.id, "art-xs")}<span class="gear-row-text"><strong>${activeBoon.name}</strong><span>Boon</span></span></div>` : ""}
      </div>`
      : "";
  const rank = getRankInfo().rank;
  return `
    <section class="rail-header">
      <div class="ship-id">
        ${captainMedallion(cap ? cap.id : "fleet_commander", { rank, size: "sm" })}
        <div class="ship-id-copy">
          <div class="ship-captain">${cap ? cap.name : "Captain"}</div>
          <div class="ship-meta-line">${gameIcon(ship.id, "art-xs")}<span>${ship.name} · Lv ${game.shipLevel}</span></div>
        </div>
      </div>
      <div class="rail-treasury">
        <div class="rail-stat is-gold" title="Gold pays for cargo, upgrades, and upkeep"><span class="rail-stat-label">Gold</span><span class="rail-stat-val">${game.money}g</span></div>
        <div class="rail-stat" title="Reputation is your score. Ship orders to raise it."><span class="rail-stat-label">Reputation</span><span class="rail-stat-val">${game.score}</span></div>
      </div>
      <div class="upkeep-strip ${safe ? "is-safe" : "is-short"}" title="${stripTip}">
        <span>${pending.tax || inYard ? "Tax estimate" : "Still due"} <strong>${pending.total}g</strong></span>
        <span title="${reserveTip}"><strong>${safe ? `Safe ${diff}g` : `Short ${diff}g`}</strong></span>
      </div>
      <div class="upkeep-detail">${game.phase === 3 ? `Wages paid ${game.workerWages}g · ${pending.maint ? `Due ${pending.maint}g` : "Paid"}` : inYard ? "Upkeep paid · Tax at departure" : `Wages ${pending.wages}g · Hull ${pending.maint}g`}</div>
    </section>
    <section class="rail-section">
      <div class="rail-heading"><h3>Cargo hold</h3><span title="${freightOff > 0 ? "Freight discount reduces the shipping fee on every order." : "Freight is the shipping fee charged on every order."}">${freightLabel}</span></div>
      <div class="cargo-raw-grid">${rawTiles}</div>
      <div class="cargo-crafted-grid">${craftedTiles}</div>
    </section>
    <section class="rail-section is-loadout">
      <div class="gear-list">
        <div class="rail-heading"><h3>Loadout</h3><span>${game.equippedModules.length}/${maxSlots} ${maxSlots === 1 ? "bay" : "bays"}</span></div>
        ${buildGearStrip()}
        ${!isMpActive() ? voyageContext : ""}
      </div>
      ${isMpActive() ? buildMpScoreboardHTML() : ""}
      <div class="rail-footer-btns">
        <button type="button" class="btn btn-secondary btn-sm" onclick="showUpgradesModal()">${uiIcon("shield")}<span>Details</span></button>
        <button type="button" class="btn btn-secondary btn-sm" onclick="showLogModal()">${uiIcon("log")}<span>Log (${logs.length})</span></button>
      </div>
    </section>
  `;
}

function renderStatus() {
  const rail = document.getElementById("captain-rail");
  const drawer = document.getElementById("mobile-status");
  if (!PM.authed || isSoloMode()) {
    if (rail) rail.innerHTML = "";
    return;
  }
  const html = buildStatusHTML();
  if (rail) rail.innerHTML = html;
  if (drawer) drawer.innerHTML = html;
}

let lastDrawerTrigger = null;
function isDrawerOpen() {
  const root = document.getElementById("drawer-root");
  return !!(root && root.innerHTML.trim());
}
function openShipDrawer() {
  const root = document.getElementById("drawer-root");
  if (!root || isSoloMode()) return;
  lastDrawerTrigger = document.activeElement;
  root.innerHTML = `
    <div class="drawer-backdrop" onclick="closeShipDrawer()"></div>
    <aside class="ship-drawer" role="dialog" aria-modal="true" aria-labelledby="ship-drawer-title">
      <div class="drawer-head">
        <h2 class="modal-title" id="ship-drawer-title">Ship and cargo</h2>
        <button type="button" class="icon-btn" onclick="closeShipDrawer()" aria-label="Close ship panel">${uiIcon("close")}</button>
      </div>
      <div class="drawer-body" id="mobile-status">${buildStatusHTML()}</div>
    </aside>
  `;
  const closeBtn = root.querySelector(".icon-btn");
  if (closeBtn) closeBtn.focus();
}
function closeShipDrawer() {
  const root = document.getElementById("drawer-root");
  if (root) root.innerHTML = "";
  if (
    lastDrawerTrigger &&
    document.contains(lastDrawerTrigger) &&
    typeof lastDrawerTrigger.focus === "function"
  ) {
    lastDrawerTrigger.focus();
  }
  lastDrawerTrigger = null;
}

function buildDockMpPipsHTML() {
  if (!isMpActive() || !PM.match) return "";
  return `<div class="dock-mp-pips" aria-label="Fleet status">${PM.match.players
    .map((pl) => {
      const dotCls =
        pl.status !== "active"
          ? "is-out"
          : !pl.connected
            ? "is-disc"
            : pl.ready
              ? "is-ready"
              : "";
      return `<span class="mp-pip${pl.ready && pl.status === "active" ? " is-ready" : ""}" title="${escapeHtml(pl.username)} · ${pl.score} Rep"><span class="mp-dot ${dotCls}"></span><span>${escapeHtml(pl.username.slice(0, 8))}</span></span>`;
    })
    .join("")}</div>`;
}

function renderControls() {
  const c = document.getElementById("control-panel");
  if (!c) return;
  const main = document.getElementById("phase-panel");
  if (isSoloMode()) {
    if (main) main.inert = false;
    c.innerHTML = "";
    c.classList.remove("is-danger");
    return;
  }
  const locked = isMpActive() && PM.mpWaiting && !game.gameOver;
  if (main) main.inert = locked;
  c.setAttribute("aria-live", "polite");
  const cap = CAPTAINS.find((x) => x.id === game.captainId);
  const ship =
    SHIP_TYPES.find((x) => x.id === game.shipTypeId) || SHIP_TYPES[0];
  const crestBtn = `<button type="button" class="dock-crest" onclick="openShipDrawer()" title="Open vessel details and voyage log">
    ${gameIcon(cap ? cap.id : ship.id, "art-sm")}
    <span class="dock-crest-copy"><strong>${escapeHtml(cap ? cap.name : ship.name)}</strong><span>${escapeHtml(ship.name)} · Lv ${game.shipLevel}</span></span>
  </button>`;

  let cfg = null;
  if (game.phase === "sea_lane") {
    const lanes = game._laneChoices || SEA_LANES.slice(0, 3);
    const sel =
      lanes.find((l) => l.id === _draftSelection.sea_lane) || lanes[0];
    cfg = {
      hint: `Selected course: <strong>${sel.name}</strong>`,
      label: `Chart ${sel.name}`,
      action: "confirmDraft('sea_lane')",
      tone: "primary",
    };
  } else if (game.phase === 5) {
    const picks = game.currentBoonChoices || [];
    const sel =
      picks.find((b) => b.id === _draftSelection.boon) || picks[0];
    if (sel)
      cfg = {
        hint: `Selected favor: <strong>${sel.name}</strong>`,
        label: `Take ${sel.name}`,
        action: "confirmDraft('boon')",
        tone: "primary",
      };
  } else if (game.phase === 1) {
    cfg = {
      hint: `${remainingGold(game.money - getPendingObligations().total)} after upkeep`,
      label: "Artisans",
      action: "nextPhase()",
      tone: "primary",
    };
  } else if (game.phase === "worker_mgmt") {
    const working = game.weavers
      .concat(game.masterWeavers, game.sachetMakers)
      .filter((w) => w.task).length;
    cfg = {
      hint:
        working === 1
          ? "1 artisan assigned for dock delivery"
          : `${working} artisans assigned for dock delivery`,
      label: "Port orders",
      action: "nextPhase()",
      tone: "primary",
    };
  } else if (game.phase === 2) {
    const { shortage, after } = dockProjection();
    const ready = game.customerCards.some(orderCanFulfill);
    cfg = {
      hint: shortage
        ? `<strong>${shortage}g short</strong> for dock upkeep`
        : `${after}g left after dock upkeep`,
      label: shortage
        ? "Review shortfall"
        : isMpActive()
          ? "Ready to dock"
          : "Sail to dock",
      action: "nextPhase()",
      tone: shortage ? "danger" : ready ? "secondary" : "primary",
    };
  } else if (game.phase === 3) {
    const cost = getPendingObligations().maint;
    const afford = !dockProjection().shortage;
    cfg = {
      hint: game.maintenancePaid
        ? "Harbor dues settled"
        : afford
          ? `${game.money - cost}g left after ship maintenance`
          : `${dockProjection().shortage}g short of maintenance`,
      label: afford
        ? game.maintenancePaid
          ? "Enter shipyard"
          : `Pay ${cost}g maintenance`
        : "Review shortfall",
      action: "nextPhase()",
      tone: afford ? "primary" : "danger",
    };
  } else if (game.phase === 4) {
    const last = game.currentRound >= game.maxRounds;
    const tax = getPendingObligations().tax;
    cfg = {
      hint: `Estimated tax ${tax}g · ${Math.max(0, game.money - tax)}g carried forward`,
      label: last
        ? "Close voyage ledger"
        : `Set sail · Voyage ${game.currentRound + 1}`,
      action: "nextPhase()",
      tone: "primary",
    };
  } else if (game.phase === "module_draft") {
    const choices = game._draftChoices || [];
    const sel = choices[_draftSelection.module] || choices[0];
    const isSwap = getMaxModuleSlots() - game.equippedModules.length <= 0;
    if (sel)
      cfg = {
        hint: `Selected refit: <strong>${sel.name}</strong>`,
        label: isSwap ? `Swap in ${sel.name}` : `Install ${sel.name}`,
        action: "confirmDraft('module')",
        tone: "upgrade",
      };
  } else if (game.phase === "module_swap") {
    cfg = {
      hint: "Choose an installed module above to replace",
      label: "",
      action: "",
      tone: "wait",
    };
  } else if (game.phase === "event") {
    cfg = {
      hint: "Select a course of action above",
      label: "",
      action: "",
      tone: "wait",
    };
  } else if (game.phase === "bankruptcy") {
    cfg = {
      hint: "Waiting for the remaining captains to finish",
      label: "",
      action: "",
      tone: "wait",
    };
  }

  c.classList.toggle("is-danger", !!cfg && cfg.tone === "danger");
  if (!cfg) {
    c.innerHTML = `<div class="dock-left-cluster">${crestBtn}</div>`;
    return;
  }
  const hintHtml = `<div class="action-hint">${uiIcon(cfg.tone === "danger" ? "alert" : "info")}<span>${cfg.hint}</span></div>`;
  if (locked) {
    c.classList.remove("is-danger");
    const m = PM.match;
    c.innerHTML = `<div class="dock-left-cluster">${crestBtn}${hintHtml}</div>
      <div class="dock-right-cluster">${buildDockMpPipsHTML()}<span class="waiting-pill" role="status">${uiIcon("check")}<span>Ready (${m.ready_count}/${m.active_count})</span></span></div>`;
    return;
  }
  if (cfg.tone === "wait") {
    c.innerHTML = `<div class="dock-left-cluster">${crestBtn}${hintHtml}</div>
      <div class="dock-right-cluster">${buildDockMpPipsHTML()}</div>`;
    return;
  }
  const btnCls =
    cfg.tone === "danger"
      ? "btn-danger"
      : cfg.tone === "upgrade"
        ? "btn-upgrade"
        : cfg.tone === "secondary"
          ? "btn-defer"
          : "btn-primary";
  const ctaText =
    isMpActive() && [1, "worker_mgmt", 2, 4].includes(game.phase)
      ? `Ready · ${cfg.label}`
      : cfg.label;
  c.innerHTML = `<div class="dock-left-cluster">${crestBtn}${hintHtml}</div>
    <div class="dock-right-cluster">
      ${buildDockMpPipsHTML()}
      <button type="button" data-focus-key="stage-continue" class="btn ${btnCls} btn-lg" onclick="${cfg.action}"><span>${ctaText}</span>${uiIcon("arrowRight")}</button>
    </div>`;
}
