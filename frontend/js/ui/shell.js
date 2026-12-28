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
      lbl.textContent = t("saved_btn");
      clearTimeout(_saveFeedbackTimer);
      _saveFeedbackTimer = setTimeout(() => {
        btn.classList.remove("is-saved");
        lbl.textContent = t("save_btn");
      }, 2000);
    }
  }
}

function renderSoundIcon() {
  const iconName = game.soundEnabled ? "volume" : "mute";
  const lbl = t(game.soundEnabled ? "sound_mute" : "sound_enable");
  const el = document.getElementById("sound-icon");
  if (el) el.innerHTML = uiIcon(iconName);
  const menuIcon = document.getElementById("menu-sound-icon");
  if (menuIcon) menuIcon.innerHTML = uiIcon(iconName);
  const menuLabel = document.getElementById("menu-sound-label");
  if (menuLabel) menuLabel.textContent = lbl;
  const btn = document.getElementById("btn-sound");
  if (btn) {
    btn.title = lbl;
    btn.setAttribute("aria-label", lbl);
    btn.setAttribute("aria-pressed", String(game.soundEnabled));
  }
}

let _draftSelection = { sea_lane: null, boon: null, module: null };

function pickDraft(kind, val) {
  _draftSelection[kind] = val;
  renderPhase();
  renderControls();
  if (!isMpActive() && typeof autoSaveSolo === "function") autoSaveSolo(true);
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
      _draftSelection.boon && picks.some((b) => b.id === _draftSelection.boon)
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
      restartLbl.textContent = t(
        isMpActive() ? "menu_leave_match" : "menu_restart",
      );
    const guidedLbl = document.getElementById("menu-guided-label");
    if (guidedLbl)
      guidedLbl.textContent = t(
        game.guidedMode ? "menu_guided_hide" : "menu_guided_show",
      );
    document.body.classList.toggle("is-authed", !!PM.authed);
    if (!PM.authed) {
      document.body.classList.remove("in-port", "is-mp", "is-run");
      if (typeof resetPhaseAnnouncement === "function") {
        resetPhaseAnnouncement();
      }
      const app = document.getElementById("app");
      if (app) app.dataset.mode = "solo";
      if (PM.authErrorMsg) setAuthErrorMsg(PM.authErrorMsg);
      renderSoundIcon();
      renderHeaderStepper();
      renderTopbarHUD();
      renderStatus();
      renderControls();
      if (typeof updateChatChrome === "function") updateChatChrome();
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
        if (
          !_draftSelection.sea_lane ||
          !lanes.some((l) => l.id === _draftSelection.sea_lane)
        ) {
          _draftSelection.sea_lane = lanes.some((l) => l.id === "tradewind")
            ? "tradewind"
            : lanes[0]?.id;
        }
      } else if (game.phase === 5) {
        const boons = game.currentBoonChoices || [];
        if (
          !_draftSelection.boon ||
          !boons.some((b) => b.id === _draftSelection.boon)
        ) {
          _draftSelection.boon = boons[0]?.id || null;
        }
      } else if (game.phase === "module_draft") {
        const mods = game._draftChoices || [];
        if (
          typeof _draftSelection.module !== "number" ||
          !mods[_draftSelection.module]
        ) {
          _draftSelection.module = 0;
        }
      }
    }

    renderSoundIcon();
    renderHeaderStepper();
    renderTopbarHUD();
    renderStatus();
    renderPhase();
    renderControls();
    applyCoachSpotlight();
    if (typeof updateChatChrome === "function") updateChatChrome();
    _lastRenderedPhase = game.phase;
    if (isMpActive()) pmScheduleSync();
    else if (typeof autoSaveSolo === "function") autoSaveSolo(true);
  } catch (err) {
    console.error("Render Error:", err);
  }
}

function applyCoachSpotlight() {
  document.querySelectorAll(".is-coach-focus").forEach((el) => {
    el.classList.remove("is-coach-focus");
  });
  const brief = typeof getGuidedBrief === "function" ? getGuidedBrief() : null;
  if (!brief || !brief.targetFocusKey) return;
  const target = document.querySelector(
    `[data-focus-key="${CSS.escape(brief.targetFocusKey)}"]`,
  );
  if (target && !target.disabled) {
    target.classList.add("is-coach-focus");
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
  const trackText = t("voyage_track", {
    cur: game.currentRound,
    max: game.maxRounds,
  });
  el.innerHTML = `<span class="voyage-track" aria-label="${trackText}"><span class="voyage-track-lbl">${trackText}</span><span class="course-pips" aria-hidden="true">${coursePips}</span></span>`;
}

function buildMpRouteRightHTML() {
  if (!isMpActive() || !PM.match) return "";
  const total = Math.max(1, PM.match.active_count || 2);
  const ready = PM.match.ready_count || 0;
  const unread = PM.chatUnread || 0;
  const badgeTxt = unread > 99 ? "99+" : String(unread);
  const bars = Array.from(
    { length: total },
    (_, i) => `<i${i < ready ? ' class="is-filled"' : ""}></i>`,
  ).join("");
  return `<button type="button" class="mp-fleet-btn mp-chat-btn" onclick="toggleChatDrawer()" title="${t("chat_btn")}">${uiIcon("chat")}<span>${t("chat_btn")}</span><span class="chat-inline-badge"${unread > 0 ? "" : " hidden"}>${badgeTxt}</span></button><button type="button" class="mp-fleet-btn" onclick="showMpStandingsModal()" title="${t("mp_fleet_standings")}">${uiIcon("users")}<span>${t("mp_standings_btn")}</span></button><span class="ready-pips"><span class="ready-pips-bars" aria-hidden="true">${bars}</span><span>${t("mp_ready_pips", { ready, total })}</span></span>`;
}

function renderFolioRouteHTML() {
  const cur = getStageIndex();
  if (cur < 0) return "";
  const tasks = {
    sea_lane: t("task_sea_lane"),
    5: t("task_boon"),
    1: t("task_market"),
    worker_mgmt: t("task_artisans"),
    event: t(game.eventOutcome ? "task_outcome" : "task_encounter"),
    2: t("task_orders"),
    3: t("task_settlement"),
    4: t("task_shipyard"),
    module_draft: t("task_module_draft"),
    module_swap: t("task_module_swap"),
  };
  const steps = STAGES.map((s, i) => {
    const label = t(s.labelKey);
    const subTxt = t(s.subKey);
    const state = i < cur ? "done" : i === cur ? "current" : "todo";
    const dot = i < cur ? uiIcon("check") : String(i + 1);
    const sub =
      i === cur && tasks[game.phase]
        ? `<small> · ${tasks[game.phase]}</small>`
        : subTxt && i > cur
          ? `<small class="stepper-hint"> · ${subTxt}</small>`
          : "";
    const item = `<span class="stepper-item ${state}" title="${label}${isZh() ? "：" : ": "}${subTxt}"${i === cur ? ' aria-current="step"' : ""}><span class="stepper-dot">${dot}</span><span class="stepper-label">${label}${sub}</span></span>`;
    return i < STAGES.length - 1
      ? `${item}<span class="stepper-sep${i < cur ? " is-done" : ""}" aria-hidden="true"></span>`
      : item;
  }).join("");
  const mpReadyHtml = buildMpRouteRightHTML();
  return `<div class="folio-route"><div class="stage-stepper" aria-label="${t("menu_voyage")}">${steps}</div>${mpReadyHtml ? `<div class="folio-route-right">${mpReadyHtml}</div>` : ""}</div>`;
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
    ? t(safe ? "rail_safe_tax_tip" : "rail_short_tax_tip")
    : t(safe ? "rail_safe_upkeep_tip" : "rail_short_upkeep_tip");
  el.hidden = false;
  el.innerHTML = `
    <span class="hud-metric is-gold" title="${t("rail_gold_tip")}"><span class="hud-k">${t("hud_gold")}</span><span class="hud-v">${tGold(game.money)}</span></span>
    <span class="hud-divider" aria-hidden="true"></span>
    <span class="hud-metric" title="${t("rail_rep_tip")}"><span class="hud-k">${t("hud_rep")}</span><span class="hud-v">${game.score}</span></span>
    <span class="hud-divider" aria-hidden="true"></span>
    <span class="hud-metric ${safe ? "is-safe" : "is-short"}" title="${reserveTip}"><span class="hud-k">${t(safe ? "hud_safe" : "hud_short")}</span><span class="hud-v">${tGold(diff)}</span></span>
  `;
}

function buildCargoChip(r) {
  const qty = game.inventory[r] || 0;
  const shortName = tGoodShort(r);
  const tip = isZh()
    ? `${tGood(r)}：${qty}。用于交付港口订单的成品货物。`
    : `${tGood(r)}: ${qty}. Crafted good for orders.`;
  return `<div class="cargo-chip hold-slot${qty === 0 ? " is-zero" : ""}" data-good="${r}" title="${tip}">
    <span class="cargo-chip-left">${gameIcon(r, "art-xs")}<span>${shortName}</span></span>
    <span class="tnum">${qty}</span>
  </div>`;
}

function buildGearStrip() {
  const all = [
    ...game.equippedModules.map((m) => {
      const lm = tModule(m);
      return {
        id: m.id,
        name: lm.name,
        kind: t("kind_module"),
        desc: lm.desc,
        bane: false,
      };
    }),
    ...game.relics.map((id) => {
      const lr = tRelic(id);
      return {
        id,
        name: lr.name,
        kind: t("kind_relic"),
        desc: lr.desc,
        bane: false,
      };
    }),
    ...game.banes.map((id) => {
      const lb = tBane(id);
      return {
        id,
        name: lb.name,
        kind: t("kind_bane"),
        desc: lb.desc,
        bane: true,
      };
    }),
  ];
  if (!all.length)
    return `<button type="button" class="btn btn-ghost btn-sm" onclick="showUpgradesModal()">${t("rail_none_installed")}</button>`;
  const sep = isZh() ? "：" : ": ";
  if (all.length <= 2 && !isMpActive()) {
    return `<div class="gear-list">${all.map((x) => `<button type="button" class="gear-row${x.bane ? " is-bane" : ""}" onclick="showUpgradesModal()" title="${escapeHtml(x.name + sep + x.desc)}">${gameIcon(x.id, "art-xs")}<span class="gear-row-text"><strong>${escapeHtml(x.name)}</strong><span>${x.kind}</span></span></button>`).join("")}</div>`;
  }
  return `<div class="gear-strip">${all.map((x) => `<button type="button" class="gear-btn${x.bane ? " is-bane" : ""}" onclick="showUpgradesModal()" title="${escapeHtml(x.name + sep + x.desc)}">${gameIcon(x.id, "art-sm")}</button>`).join("")}</div>`;
}

function buildStatusHTML() {
  const cap = tCaptain(CAPTAINS.find((c) => c.id === game.captainId));
  const ship = tShip(
    SHIP_TYPES.find((s) => s.id === game.shipTypeId) || SHIP_TYPES[0],
  );
  const inYard = [4, "module_draft", "module_swap"].includes(game.phase);
  const pending = getPendingObligations();
  const safe = game.money >= pending.total;
  const diff = Math.abs(game.money - pending.total);
  const stripTip = t(inYard ? "rail_tax_tip" : "rail_upkeep_tip");
  const reserveTip = inYard
    ? t(safe ? "rail_safe_tax_tip" : "rail_short_tax_tip")
    : t(safe ? "rail_safe_upkeep_tip" : "rail_short_upkeep_tip");
  const maxSlots = getMaxModuleSlots();
  const freightOff = getBaseShippingDiscount();
  const freightLabel =
    freightOff > 0
      ? t("rail_freight_off", { gold: tGold(freightOff) })
      : ship.effectLabel;
  const rawTiles = RESOURCES.map((r) => {
    const qty = game.inventory[r] || 0;
    const tip = isZh()
      ? `${tGood(r)}：${qty}。用于港口订单与工坊配方的原料。`
      : `${tGood(r)}: ${qty}. Raw good for orders and artisan recipes.`;
    return `<div class="cargo-raw-tile hold-slot${qty === 0 ? " is-zero" : ""}" data-good="${r}" title="${tip}">
      ${gameIcon(r, "art-sm")}
      <span class="cargo-raw-name">${tGoodShort(r)}</span>
      <span class="cargo-raw-qty">${qty}</span>
    </div>`;
  }).join("");
  const craftedTiles = PRODUCTS.map(buildCargoChip).join("");
  const activeLane = game.selectedLane ? tLane(game.selectedLane) : null;
  const activeBoonRaw = BOONS.find((b) => b.id === game.activeBoonId);
  const activeBoon = activeBoonRaw ? tBoon(activeBoonRaw) : null;
  const pendingCraft = {};
  for (const w of [
    ...game.weavers,
    ...game.masterWeavers,
    ...game.sachetMakers,
  ]) {
    if (w.task)
      pendingCraft[w.task] = (pendingCraft[w.task] || 0) + artisanOutput(w);
  }
  const pendingEntries = Object.entries(pendingCraft);
  const pendingRow = pendingEntries.length
    ? `<div class="workshop-pending-row" title="${t("arrives_at_dock")}">${uiIcon("package")}<span>${t(
        "rail_at_dock",
        {
          items: tJoin(
            pendingEntries.map(([g, n]) => `${tGoodShort(g)} ×${n}`),
          ),
        },
      )}</span></div>`
    : "";
  const sep = isZh() ? "：" : ": ";
  const voyageContext =
    activeLane || activeBoon
      ? `<div class="voyage-tags-2">
        ${activeLane ? `<div class="gear-row" title="${escapeHtml(activeLane.name + sep + activeLane.desc)}">${gameIcon(activeLane.id, "art-xs")}<span class="gear-row-text"><strong>${activeLane.name}</strong><span>${t("kind_sea_lane")}</span></span></div>` : ""}
        ${activeBoon ? `<div class="gear-row" title="${escapeHtml(activeBoon.name + sep + activeBoon.desc)}">${gameIcon(activeBoon.id, "art-xs")}<span class="gear-row-text"><strong>${activeBoon.name}</strong><span>${t("kind_boon")}</span></span></div>` : ""}
      </div>`
      : "";
  const rank = getRankInfo().rank;
  const upkeepDetail =
    game.phase === 3 && !game.wagesOwed
      ? t("rail_wages_paid", {
          wages: tGold(game.workerWages),
          maint: pending.maint
            ? t("rail_maint_tag", { maint: tGold(pending.maint) })
            : t("rail_paid"),
        })
      : inYard
        ? t("rail_yard_note")
        : t("rail_wages_maint", {
            wages: tGold(pending.wages),
            maint: tGold(pending.maint),
          });
  const baysLbl = isZh()
    ? `${game.equippedModules.length}/${maxSlots}模块槽位`
    : `${game.equippedModules.length}/${maxSlots} ${maxSlots === 1 ? "slot" : "slots"}`;
  return `
    <section class="rail-header">
      <div class="ship-id">
        ${captainMedallion(cap.id || "player_avatar", { rank, size: "sm" })}
        <div class="ship-id-copy">
          <div class="ship-captain">${cap.name || t("solo_choose_cap")}</div>
          <div class="ship-meta-line">${gameIcon(ship.id, "art-xs")}<span>${ship.name} · ${tLevel(game.shipLevel)}</span></div>
        </div>
      </div>
      <div class="rail-treasury">
        <button type="button" class="rail-stat is-gold is-term" onclick="showGlossaryModal('gold')" title="${t("rail_gold_tip")}"><span class="rail-stat-label">${t("hud_gold")}</span><span class="rail-stat-val">${tGold(game.money)}</span></button>
        <button type="button" class="rail-stat is-term" onclick="showGlossaryModal('reputation')" title="${t("rail_rep_tip")}"><span class="rail-stat-label">${t("hud_reputation")}</span><span class="rail-stat-val">${game.score}</span></button>
      </div>
      <button type="button" class="upkeep-strip is-term ${safe ? "is-safe" : "is-short"}" onclick="showGlossaryModal('${inYard ? "tax" : "upkeep"}')" title="${stripTip}">
        <span>${t(pending.tax || inYard ? "rail_income_tax" : "rail_upkeep_due")} <strong>${tGold(pending.total)}</strong></span>
        <span title="${reserveTip}"><strong>${t(safe ? "hud_safe" : "hud_short")} ${tGold(diff)}</strong></span>
      </button>
      <div class="upkeep-detail">${upkeepDetail}</div>
    </section>
    <section class="rail-section">
      <div class="rail-heading"><h3>${t("rail_cargo_hold")}</h3><button type="button" class="rail-term-btn" onclick="showGlossaryModal('freight')">${freightLabel}</button></div>
      <div class="cargo-raw-grid">${rawTiles}</div>
      <div class="cargo-crafted-grid">${craftedTiles}</div>
      ${pendingRow}
    </section>
    <section class="rail-section is-loadout">
      <div class="gear-list">
        <div class="rail-heading"><h3>${t("rail_loadout")}</h3><span>${baysLbl}</span></div>
        ${buildGearStrip()}
        ${!isMpActive() ? voyageContext : ""}
      </div>
      ${isMpActive() ? buildMpScoreboardHTML() : ""}
      <div class="rail-footer-btns">
        <button type="button" class="btn btn-secondary btn-sm" onclick="showUpgradesModal()">${uiIcon("shield")}<span>${t("btn_details")}</span></button>
        <button type="button" class="btn btn-secondary btn-sm" onclick="showLogModal()">${uiIcon("log")}<span>${t("btn_log", { n: logs.length })}</span></button>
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
  if (typeof isChatOpen === "function" && isChatOpen()) closeChatDrawer(false);
  lastDrawerTrigger = document.activeElement;
  root.innerHTML = `
    <div class="drawer-backdrop" onclick="closeShipDrawer()"></div>
    <aside class="ship-drawer" role="dialog" aria-modal="true" aria-labelledby="ship-drawer-title">
      <div class="drawer-head">
        <h2 class="modal-title" id="ship-drawer-title">${t("rail_ship_drawer_title")}</h2>
        <button type="button" class="icon-btn" onclick="closeShipDrawer()" aria-label="${t("btn_close")}">${uiIcon("close")}</button>
      </div>
      <div class="drawer-body" id="mobile-status">${buildStatusHTML()}</div>
    </aside>
  `;
  const closeBtn = root.querySelector(".icon-btn");
  if (closeBtn) closeBtn.focus();
  if (typeof saveUiState === "function") saveUiState();
}
function closeShipDrawer() {
  const root = document.getElementById("drawer-root");
  const wasOpen = !!(root && root.innerHTML.trim());
  if (root) root.innerHTML = "";
  if (wasOpen && typeof saveUiState === "function") saveUiState();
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
  const ordered =
    typeof getSortedMpPlayers === "function"
      ? getSortedMpPlayers()
      : PM.match.players;
  let visible = ordered;
  let hiddenCount = 0;
  if (ordered.length > 3) {
    const picked = ordered.slice(0, 3);
    const selfPl = ordered.find((p) => p.user_id === PM.user?.id);
    if (selfPl && !picked.includes(selfPl)) picked[2] = selfPl;
    visible = picked;
    hiddenCount = ordered.length - visible.length;
  }
  const pills = visible
    .map((pl) => {
      const isSelf = pl.user_id === PM.user?.id;
      const dotCls =
        pl.status !== "active"
          ? "is-out"
          : !pl.connected
            ? "is-disc"
            : pl.ready
              ? "is-ready"
              : "";
      const goldVal = Number.isFinite(pl.gold) ? pl.gold : 0;
      const repVal = Number.isFinite(pl.score) ? pl.score : 0;
      const tip = isZh()
        ? `${pl.username}：${tGold(goldVal)}、${tRep(repVal)}（点击查看完整排行）`
        : `${pl.username}: ${tGold(goldVal)}, ${repVal} Renown (click for full standings)`;
      return `<button type="button" class="mp-pip${isSelf ? " is-self" : ""}${pl.ready && pl.status === "active" ? " is-ready" : ""}${pl.status !== "active" ? " is-out" : ""}" onclick="showMpStandingsModal()" title="${escapeHtml(tip)}"><span class="mp-dot ${dotCls}"></span><span class="mp-pip-name">${escapeHtml(pl.username.slice(0, 8))}</span><span class="mp-pip-gold">${tGold(goldVal)}</span><span class="mp-pip-rep">${tRep(repVal)}</span></button>`;
    })
    .join("");
  const moreBtn =
    hiddenCount > 0
      ? `<button type="button" class="mp-pip" onclick="showMpStandingsModal()" title="${t("mp_fleet_standings")}">${t("mp_plus_more", { n: hiddenCount })}</button>`
      : "";
  return `<div class="dock-mp-pips" aria-label="${t("mp_fleet_standings")}">${pills}${moreBtn}</div>`;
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
  const cap = tCaptain(CAPTAINS.find((x) => x.id === game.captainId));
  const ship = tShip(
    SHIP_TYPES.find((x) => x.id === game.shipTypeId) || SHIP_TYPES[0],
  );
  const crestBtn = `<button type="button" class="dock-crest" onclick="openShipDrawer()" title="${t("rail_ship_drawer_title")}">
    ${gameIcon(cap.id || ship.id, "art-sm")}
    <span class="dock-crest-copy"><strong>${escapeHtml(cap.name || ship.name)}</strong><span>${escapeHtml(ship.name)} · ${tLevel(game.shipLevel)}</span></span>
  </button>`;

  let cfg = null;
  if (game.phase === "sea_lane") {
    const lanes = game._laneChoices || SEA_LANES.slice(0, 3);
    const sel = tLane(
      lanes.find((l) => l.id === _draftSelection.sea_lane) || lanes[0],
    );
    cfg = {
      hint: t("dock_sel_lane", { name: sel.name }),
      label: t("dock_chart_lane", { name: sel.name }),
      action: "confirmDraft('sea_lane')",
      tone: "primary",
    };
  } else if (game.phase === 5) {
    const picks = game.currentBoonChoices || [];
    const selRaw = picks.find((b) => b.id === _draftSelection.boon) || picks[0];
    if (selRaw) {
      const sel = tBoon(selRaw);
      cfg = {
        hint: t("dock_sel_boon", { name: sel.name }),
        label: t("dock_take_boon", { name: sel.name }),
        action: "confirmDraft('boon')",
        tone: "primary",
      };
    }
  } else if (game.phase === 1) {
    cfg = {
      hint: t("dock_after_upkeep", {
        left: remainingGold(game.money - getPendingObligations().total),
      }),
      label: t("task_artisans"),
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
          ? t("dock_artisans_one")
          : t("dock_artisans_many", { n: working }),
      label: t("task_orders"),
      action: "nextPhase()",
      tone: "primary",
    };
  } else if (game.phase === 2) {
    const { shortage, after } = dockProjection();
    const ready = game.customerCards.some(orderCanFulfill);
    cfg = {
      hint: shortage
        ? t("dock_short_upkeep", { gold: tGold(shortage) })
        : t("dock_left_upkeep", { gold: tGold(after) }),
      label: shortage
        ? t("dock_review_short")
        : isMpActive()
          ? t("dock_ready_dock")
          : t("dock_sail_dock"),
      action: "nextPhase()",
      tone: shortage ? "danger" : ready ? "secondary" : "primary",
    };
  } else if (game.phase === 3) {
    const cost = getPendingObligations().maint;
    const afford = !dockProjection().shortage;
    cfg = {
      hint: game.maintenancePaid
        ? t("dock_upkeep_settled")
        : afford
          ? t("dock_left_maint", { gold: tGold(game.money - cost) })
          : t("dock_short_maint", { gold: tGold(dockProjection().shortage) }),
      label: afford
        ? game.maintenancePaid
          ? t("dock_enter_yard")
          : t("dock_pay_maint", { gold: tGold(cost) })
        : t("dock_review_short"),
      action: "nextPhase()",
      tone: afford ? "primary" : "danger",
    };
  } else if (game.phase === 4) {
    const last = game.currentRound >= game.maxRounds;
    const tax = getPendingObligations().tax;
    const debt = isFinalYard() ? getMyDebt() : 0;
    cfg = {
      hint: debt
        ? t("dock_loans_due", { debt: tGold(debt), tax: tGold(tax) })
        : t("dock_est_tax", {
            tax: tGold(tax),
            carry: tGold(Math.max(0, game.money - tax)),
          }),
      label: last
        ? t("dock_close_ledger")
        : t("dock_set_sail_next", { n: game.currentRound + 1 }),
      action: "nextPhase()",
      tone: finalLoanShortage() ? "danger" : "primary",
    };
  } else if (game.phase === "module_draft") {
    const choices = game._draftChoices || [];
    const selRaw = choices[_draftSelection.module] || choices[0];
    const isSwap = getMaxModuleSlots() - game.equippedModules.length <= 0;
    if (selRaw) {
      const sel = tModule(selRaw);
      cfg = {
        hint: t("dock_sel_mod", { name: sel.name }),
        label: t(isSwap ? "dock_swap_in" : "dock_install", { name: sel.name }),
        action: "confirmDraft('module')",
        tone: "upgrade",
      };
    }
  } else if (game.phase === "module_swap") {
    cfg = {
      hint: t("dock_pick_replace"),
      label: "",
      action: "",
      tone: "wait",
    };
  } else if (game.phase === "event") {
    if (game.eventOutcome) {
      cfg = {
        hint: t("dock_ev_resolved"),
        label: t("dock_ev_continue"),
        action: "finishEventOutcome()",
        tone: "primary",
      };
    } else {
      cfg = {
        hint: t("dock_ev_pick"),
        label: "",
        action: "",
        tone: "wait",
      };
    }
  } else if (game.phase === "bankruptcy") {
    cfg = {
      hint: t("dock_mp_bankrupt_wait"),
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
      <div class="dock-right-cluster">${buildDockMpPipsHTML()}${buildDockAidHTML()}<span class="waiting-pill" role="status">${uiIcon("check")}<span>${t("dock_waiting_pill", { ready: m.ready_count, total: m.active_count })}</span></span></div>`;
    return;
  }
  if (cfg.tone === "wait") {
    c.innerHTML = `<div class="dock-left-cluster">${crestBtn}${hintHtml}</div>
      <div class="dock-right-cluster">${game.gameOver ? "" : buildDockMpPipsHTML()}${buildDockAidHTML()}</div>`;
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
  const showReadyPrefix =
    isMpActive() && [1, "worker_mgmt", 4].includes(game.phase);
  const ctaText = showReadyPrefix
    ? t("dock_ready_prefix", { label: cfg.label })
    : cfg.label;
  c.innerHTML = `<div class="dock-left-cluster">${crestBtn}${hintHtml}</div>
    <div class="dock-right-cluster">
      ${buildDockMpPipsHTML()}
      ${buildDockAidHTML()}
      <button type="button" data-focus-key="stage-continue" class="btn ${btnCls} btn-lg" onclick="${cfg.action}"><span>${ctaText}</span>${uiIcon("arrowRight")}</button>
    </div>`;
}
