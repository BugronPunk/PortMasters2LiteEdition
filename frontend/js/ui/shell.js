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

function handleSaveClick() {
  saveGame();
}

function renderSoundIcon() {
  const iconName = game.soundEnabled ? "volume" : "mute";
  const lbl = t(game.soundEnabled ? "sound_mute" : "sound_enable");
  const menuIcon = document.getElementById("menu-sound-icon");
  if (menuIcon) menuIcon.innerHTML = uiIcon(iconName);
  const menuLabel = document.getElementById("menu-sound-label");
  if (menuLabel) menuLabel.textContent = lbl;
}

let _draftSelection = { sea_lane: null, boon: null, module: null };

function pickDraft(kind, val) {
  const from = document
    .querySelector("#phase-panel .lane-seat .pawn")
    ?.getBoundingClientRect();
  _draftSelection[kind] = val;
  renderPhase();
  renderControls();
  placeSay();
  hopPawn(from);
  if (!isMpActive() && typeof autoSaveSolo === "function") autoSaveSolo(true);
}

function hopPawn(from) {
  const pawn = document.querySelector("#phase-panel .lane-seat .pawn");
  if (!from || !pawn || !pawn.animate) return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const to = pawn.getBoundingClientRect();
  const dx = from.left - to.left;
  const dy = from.top - to.top;
  if (!dx && !dy) return;
  pawn.animate(
    [
      { transform: `translate(${dx}px, ${dy}px)` },
      { transform: `translate(${dx / 2}px, ${dy / 2 - 14}px)`, offset: 0.55 },
      { transform: "none" },
    ],
    { duration: 380, easing: "cubic-bezier(.3,1.2,.5,1)" },
  );
}

const CAPTAIN_GROUND = {
  fleet_commander: "peach",
  silk_guildmaster: "pink",
  shadow_corsair: "dusk",
  harbor_oracle: "mint",
  imperial_envoy: "butter",
  grand_navigator: "sky",
};
const GROUND_COLOR = {
  aqua: "#93dadb",
  butter: "#ffd776",
  rose: "#ffbfb2",
  dusk: "#c4bcf2",
  mint: "#a6e0bf",
  peach: "#ffcb9a",
  pink: "#ffc1c9",
  sky: "#a9dcf2",
};
const PHASE_GROUND = {
  sea_lane: "aqua",
  5: "aqua",
  1: "butter",
  worker_mgmt: "butter",
  event: "rose",
  2: "rose",
  3: "dusk",
  4: "dusk",
  module_draft: "dusk",
  module_swap: "dusk",
  bankruptcy: "sky",
  endgame: "butter",
};

function currentGround() {
  if (!PM.authed) return "aqua";
  if (PM.mpResult) return "mint";
  if (game.phase === 0) {
    if (PM.hubTab === "multi") return "mint";
    if (PM.hubTab === "history") return "sky";
    return CAPTAIN_GROUND[getShownCaptain().id] || "peach";
  }
  return PHASE_GROUND[game.phase] || "aqua";
}

function applyGround() {
  const ground = currentGround();
  document.body.dataset.ground = ground;
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.content = GROUND_COLOR[ground];
}

function pawnHTML(cls = "") {
  return `<span class="pawn${cls ? ` ${cls}` : ""}" aria-hidden="true">${gameIcon(game.captainId || "player_avatar", "art-fill")}</span>`;
}

function placeSay() {
  const say = document.querySelector("#phase-panel .say");
  if (!say) return;
  say.classList.remove("has-tail");
  say.style.marginLeft = "";
  const pawn = document.querySelector("#header-stepper .pawn");
  if (!pawn || !pawn.offsetParent) return;
  const head = say.parentElement.getBoundingClientRect();
  const box = say.getBoundingClientRect();
  const title = say.parentElement
    .querySelector(".stage-title")
    .getBoundingClientRect();
  if (box.left < title.right) return;
  const p = pawn.getBoundingClientRect();
  const x = p.left + p.width / 2;
  const limit = [
    ...say.parentElement.querySelectorAll(".stage-tools, .crew-strip"),
  ]
    .map((el) => el.getBoundingClientRect())
    .filter((r) => r.width && r.top < box.bottom && r.left >= box.right)
    .reduce((edge, r) => Math.min(edge, r.left - 16), head.right);
  const shift = Math.max(
    0,
    Math.min(x - box.width / 2 - box.left, limit - box.right),
  );
  if (shift > 0) say.style.marginLeft = `${shift}px`;
  const left = box.left + shift;
  const at = x - left;
  if (at > 34 && at < box.width - 34) {
    say.style.setProperty("--tail", `${at}px`);
    say.classList.add("has-tail");
  }
}

let _placeSayFrame = 0;
function queuePlaceSay() {
  cancelAnimationFrame(_placeSayFrame);
  _placeSayFrame = requestAnimationFrame(placeSay);
}
window.addEventListener("resize", queuePlaceSay);
if (document.fonts && document.fonts.ready) {
  document.fonts.ready.then(queuePlaceSay);
}

const _trayBox = document.getElementById("control-panel");
if (_trayBox && window.ResizeObserver) {
  new ResizeObserver(() =>
    document.documentElement.style.setProperty(
      "--tray-h",
      `${_trayBox.offsetHeight}px`,
    ),
  ).observe(_trayBox);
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
      applyGround();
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

    applyGround();
    renderSoundIcon();
    renderHeaderStepper();
    renderTopbarHUD();
    renderStatus();
    renderPhase();
    renderControls();
    applyCoachSpotlight();
    placeSay();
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

function buildHubTabsHTML() {
  const tab = PM.hubTab || "solo";
  const tabs = [
    ["solo", "hub_tab_solo"],
    ["multi", "hub_tab_multi"],
    ["history", "hub_tab_record"],
  ];
  return `<div class="pill-tabs" role="tablist" aria-label="${t("aria_game_mode")}">${tabs
    .map(
      ([id, key]) =>
        `<button type="button" class="pill-tab${tab === id ? " is-active" : ""}" role="tab" aria-selected="${tab === id}" data-focus-key="hub-tab-${id}" onclick="setHubTab('${id}')" aria-label="${t(key)}"><span class="wide-only">${t(key)}</span><span class="slim-only">${t(`${key}_slim`)}</span></button>`,
    )
    .join("")}</div>`;
}

function renderHeaderStepper() {
  const el = document.getElementById("header-stepper");
  if (!el) return;
  const active = document.activeElement;
  const focusKey = el.contains(active) ? active.dataset.focusKey : null;
  const cur = getStageIndex();
  if (PM.authed && game.phase === 0 && !PM.mpResult) {
    el.innerHTML = buildHubTabsHTML();
    if (focusKey) {
      el.querySelector(`[data-focus-key="${CSS.escape(focusKey)}"]`)?.focus({
        preventScroll: true,
      });
    }
    return;
  }
  if (cur < 0) {
    el.innerHTML = "";
    return;
  }
  const pips = Array.from({ length: game.maxRounds }, (_, idx) => {
    const v = idx + 1;
    return `<i${v < game.currentRound ? ' class="is-done"' : v === game.currentRound ? ' class="is-now"' : ""}></i>`;
  }).join("");
  const stops = STAGES.map((stage, i) => {
    const label = t(stage.labelKey);
    const tip = `${label}${isZh() ? "：" : ": "}${t(stage.subKey)}`;
    if (i === cur)
      return `<li class="track-stop is-now" aria-current="step" title="${tip}">${pawnHTML()}<span>${label}</span></li>`;
    return `<li class="track-stop${i < cur ? " is-done" : ""}" title="${tip}">${i < cur ? uiIcon("check") : ""}<span>${label}</span></li>`;
  }).join("");
  el.innerHTML = `<div class="round-box"><b><span class="wide-only">${t("round_of", { cur: game.currentRound, max: game.maxRounds })}</span><span class="slim-only">${t("round_of_slim", { cur: game.currentRound, max: game.maxRounds })}</span></b><span class="round-pips" aria-hidden="true">${pips}</span><span class="round-stage" aria-hidden="true">${t(STAGES[cur].labelKey)}</span></div><ol class="track">${stops}</ol>`;
}

function buildCrewChipHTML(pl) {
  const out = pl.status !== "active";
  const goldVal = Number.isFinite(pl.gold) ? pl.gold : 0;
  const repVal = Number.isFinite(pl.score) ? pl.score : 0;
  const state =
    pl.status === "left"
      ? t("mp_state_left")
      : pl.status === "bankrupt"
        ? t("mp_state_bankrupt")
        : !pl.connected
          ? t("mp_state_rejoin", {
              sec: tSecShort(Math.max(0, pl.reconnect_left || 0)),
            })
          : pl.ready
            ? t("mp_state_ready")
            : t("mp_state_deciding");
  const tip = t("mp_player_tip", {
    name: pl.username,
    gold: tGold(goldVal),
    rep: tRep(repVal),
    lv: tLevel(pl.ship_level || 0),
    state,
  });
  const cls = [
    pl.user_id === PM.user?.id ? " is-self" : "",
    out ? " is-out" : "",
    !out && !pl.connected ? " is-lost" : "",
  ].join("");
  return `<button type="button" class="crew-chip${cls}" onclick="showMpStandingsModal()" title="${escapeHtml(tip)}" aria-label="${escapeHtml(tip)}">${captainMedallion(pl.captain_id || "player_avatar", { size: "sm", ready: !out && pl.ready })}<span class="crew-copy"><b>${escapeHtml(pl.username)}</b><span>${uiIcon("star")}${repVal}</span></span></button>`;
}

function buildMpRouteRightHTML() {
  if (!isMpActive() || !PM.match) return "";
  return `<div class="crew-list" role="group" aria-label="${t("mp_fleet_standings")}">${getSortedMpPlayers().map(buildCrewChipHTML).join("")}</div>${buildDebtChipHTML()}`;
}

function renderTopbarHUD() {
  const el = document.getElementById("topbar-hud");
  const shipBtn = document.getElementById("btn-ship-drawer");
  if (!el) return;
  el.hidden = false;
  if (!PM.authed) {
    const zh = isZh();
    el.innerHTML = `<div class="pill-tabs is-lang" role="group" aria-label="${t("auth_lang_aria")}">
      <button type="button" lang="en" class="pill-tab${zh ? "" : " is-active"}" aria-pressed="${!zh}" onclick="setLang('en', true)">English</button>
      <button type="button" lang="zh-CN" class="pill-tab${zh ? " is-active" : ""}" aria-pressed="${zh}" onclick="setLang('zh', true)">中文</button>
    </div>`;
    return;
  }
  if (isSoloMode()) {
    const info = getRankInfo();
    el.innerHTML = `<button type="button" class="who-btn" onclick="showAchievementsModal()" title="${t("ach_title")}"><b>${escapeHtml(PM.user?.username || t("captain_fallback"))}</b><span>${t("ach_cap_rank", { rank: info.rank })}</span></button>`;
    return;
  }
  el.classList.toggle("is-long", `${game.money}${game.score}`.length > 6);
  el.innerHTML = `<button type="button" class="hud-num" onclick="showGlossaryModal('gold')" title="${t("rail_gold_tip")}" aria-label="${t("hud_gold")} ${game.money}">${uiIcon("coin")}<b>${game.money}</b></button><button type="button" class="hud-num" onclick="showGlossaryModal('reputation')" title="${t("rail_rep_tip")}" aria-label="${t("hud_rep")} ${game.score}">${uiIcon("star")}<b>${game.score}</b></button>`;
  if (shipBtn) {
    const cap = tCaptain(CAPTAINS.find((c) => c.id === game.captainId));
    const ship = tShip(
      SHIP_TYPES.find((x) => x.id === game.shipTypeId) || SHIP_TYPES[0],
    );
    shipBtn.title = t("rail_ship_drawer_title");
    shipBtn.innerHTML = `${gameIcon(ship.id, "art-fill ship-id-art")}${pawnHTML("ship-id-pawn")}<span class="ship-id-copy"><b>${escapeHtml(cap?.name || ship.name)}</b><span>${escapeHtml(ship.name)}${isZh() ? "，" : ", "}${t("ship_level", { lv: game.shipLevel })}</span></span>`;
  }
}

function openStageManual() {
  const tab = [5, 4, "module_draft", "module_swap", "event"].includes(
    game.phase,
  )
    ? "modifiers"
    : game.phase === "worker_mgmt"
      ? "recipes"
      : "flow";
  showCodex(tab);
}

function goodTip(good) {
  const qty = game.inventory[good] || 0;
  if (RESOURCES.includes(good))
    return isZh()
      ? `${tGood(good)}：${qty}。用于港口订单与工坊配方的原料。`
      : `${tGood(good)}: ${qty}. Raw good for orders and artisan recipes.`;
  return isZh()
    ? `${tGood(good)}：${qty}。用于交付港口订单的成品货物。`
    : `${tGood(good)}: ${qty}. Crafted good for orders.`;
}

function buildHoldHTML() {
  return `<div class="hold" role="list" aria-label="${t("rail_cargo_hold")}">${[
    ...RESOURCES,
    ...PRODUCTS,
  ]
    .map((good) => {
      const qty = game.inventory[good] || 0;
      return `<div class="hold-slot${qty === 0 ? " is-zero" : ""}" role="listitem" data-good="${good}" title="${goodTip(good)}" aria-label="${qty} ${tGood(good)}"><span class="hold-top"><span class="hold-pad">${gameIcon(good, "art-fill")}</span><b>${qty}</b></span><span class="hold-name">${tGoodShort(good)}</span></div>`;
    })
    .join("")}</div>`;
}

function buildSafeHTML() {
  const inYard = [4, "module_draft", "module_swap"].includes(game.phase);
  const pending = getPendingObligations();
  const debt = isFinalYard() ? getMyDebt() : 0;
  const held = pending.total + debt;
  const left = game.money - held;
  const safe = left >= 0;
  const note = debt
    ? t("dock_loans_due", { debt: tGold(debt), tax: tGold(pending.tax) })
    : held
      ? t(
          inYard
            ? "safe_note_tax"
            : pending.wages
              ? "safe_note_both"
              : "safe_note_ship",
          { n: held },
        )
      : t("safe_note_paid");
  const slimNote = debt
    ? note
    : held
      ? t(inYard ? "safe_slim_tax" : "safe_slim_upkeep", { n: held })
      : t("safe_slim_paid");
  const fill = safe
    ? Math.round((left / Math.max(1, game.money)) * 100)
    : Math.round((game.money / Math.max(1, held)) * 100);
  return `<button type="button" class="safe${safe ? "" : " is-short"}" onclick="showGlossaryModal('${inYard ? "tax" : "upkeep"}')" title="${t(inYard ? "rail_tax_tip" : "rail_upkeep_tip")}"><span class="safe-top"><span><span class="wide-only">${t(safe ? "safe_label" : "safe_label_short")}</span><span class="slim-only">${t(safe ? "safe_slim" : "safe_slim_short")}</span></span><b>${Math.abs(left)}</b></span><span class="safe-bar" aria-hidden="true"><i style="width:${fill}%"></i></span><span class="safe-note"><span class="wide-only">${note}</span><span class="slim-only">${slimNote}</span></span></button>`;
}

function buildGearStrip() {
  const all = [
    ...game.equippedModules.map((m) => ({
      ...tModule(m),
      kind: t("kind_module"),
    })),
    ...game.relics.map((id) => ({ ...tRelic(id), id, kind: t("kind_relic") })),
    ...game.banes.map((id) => ({
      ...tBane(id),
      id,
      kind: t("kind_bane"),
      bane: true,
    })),
  ];
  if (!all.length) return `<p class="quiet">${t("rail_none_installed")}</p>`;
  return all
    .map(
      (x) =>
        `<button type="button" class="gear-row${x.bane ? " is-bane" : ""}" onclick="showUpgradesModal()">${gameIcon(x.id, "art-sm")}<span class="row-copy"><strong>${escapeHtml(x.name)}</strong><span>${x.kind}</span></span></button>`,
    )
    .join("");
}

function buildStatusHTML() {
  const cap = tCaptain(CAPTAINS.find((c) => c.id === game.captainId));
  const ship = tShip(
    SHIP_TYPES.find((x) => x.id === game.shipTypeId) || SHIP_TYPES[0],
  );
  const inYard = [4, "module_draft", "module_swap"].includes(game.phase);
  const pending = getPendingObligations();
  const maxSlots = getMaxModuleSlots();
  const freightOff = getBaseShippingDiscount();
  const freightLabel =
    freightOff > 0
      ? t("rail_freight_off", { gold: tGold(freightOff) })
      : ship.effectLabel;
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
  const slotsLbl = isZh()
    ? `${game.equippedModules.length}/${maxSlots}模块槽位`
    : `${game.equippedModules.length}/${maxSlots} ${maxSlots === 1 ? "slot" : "slots"}`;
  const voyageRows = [
    activeLane ? [activeLane, t("kind_sea_lane")] : null,
    activeBoon ? [activeBoon, t("kind_boon")] : null,
  ]
    .filter(Boolean)
    .map(
      ([x, kind]) =>
        `<div class="gear-row" title="${escapeHtml(x.desc)}">${gameIcon(x.id, "art-sm")}<span class="row-copy"><strong>${escapeHtml(x.name)}</strong><span>${kind}</span></span></div>`,
    )
    .join("");
  return `
    <section class="ledger-head">
      ${gameIcon(cap.id || "player_avatar", "art-lg")}
      <div class="row-copy"><strong>${escapeHtml(cap.name || ship.name)}</strong><span>${escapeHtml(ship.name)}${isZh() ? "，" : ", "}${t("ship_level", { lv: game.shipLevel })}</span></div>
      ${gameIcon(ship.id, "art-md")}
    </section>
    <section class="ledger-section">
      ${buildSafeHTML()}
      <p class="quiet">${upkeepDetail}</p>
    </section>
    <section class="ledger-section">
      <div class="ledger-title"><h3>${t("rail_cargo_hold")}</h3><button type="button" class="text-link" onclick="showGlossaryModal('freight')">${freightLabel}</button></div>
      ${buildHoldHTML()}
      ${
        pendingEntries.length
          ? `<p class="quiet">${t("rail_at_dock", {
              items: tJoin(
                pendingEntries.map(([g, n]) => `${tGoodShort(g)} ×${n}`),
              ),
            })}</p>`
          : ""
      }
    </section>
    <section class="ledger-section">
      <div class="ledger-title"><h3>${t("rail_loadout")}</h3><span class="quiet">${slotsLbl}</span></div>
      <div class="gear-list">${buildGearStrip()}${voyageRows}</div>
    </section>
    ${isMpActive() ? buildMpScoreboardHTML() : ""}
    <div class="ledger-actions">
      <button type="button" class="btn btn-soft" onclick="showUpgradesModal()">${uiIcon("shield")}<span>${t("btn_details")}</span></button>
      <button type="button" class="btn btn-soft" onclick="showLogModal()">${uiIcon("log")}<span>${t("btn_log", { n: logs.length })}</span></button>
    </div>
  `;
}

function renderStatus() {
  if (!PM.authed || isSoloMode()) return;
  const drawer = document.getElementById("mobile-status");
  if (drawer) drawer.innerHTML = buildStatusHTML();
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

function buildHubTrayHTML() {
  if (!PM.authed || game.phase !== 0 || PM.mpResult) return "";
  const tab = PM.hubTab || "solo";
  if (tab === "multi") return PM.myRoom ? buildRoomTrayHTML(PM.myRoom) : "";
  if (tab !== "solo") return "";
  const cap = getShownCaptain();
  const open = isCaptainUnlocked(cap);
  const guided = shouldStartGuided();
  const saved = getSaveSummary();
  return `<div class="tray-in is-hub">
    <button type="button" class="switch${guided ? " is-on" : ""}" aria-pressed="${guided}" onclick="toggleHubGuided()"><span class="switch-pill" aria-hidden="true"><i></i></span><span>${t("solo_guide_toggle")}</span></button>
    <div class="tray-act">
      ${saved ? `<button type="button" class="btn btn-soft btn-lg" data-focus-key="hub-resume" onclick="loadGame()"><span>${t("solo_resume", { round: saved.round, gold: tGold(saved.money) })}</span></button>` : ""}
      ${
        open
          ? `<button type="button" class="btn btn-primary btn-lg" data-focus-key="hub-sail" onclick="launchSelectedRun()"><span>${t("solo_set_sail")}</span>${uiIcon("arrowRight")}</button>`
          : `<button type="button" class="btn btn-primary btn-lg" disabled>${uiIcon("lock")}<span>${t("solo_reach_rank", { rank: cap.unlockRank })}</span></button>`
      }
    </div>
  </div>`;
}

function setTray(html, danger = false) {
  const c = document.getElementById("control-panel");
  if (!c) return;
  const active = document.activeElement;
  const focusKey = c.contains(active) ? active.dataset.focusKey : null;
  c.innerHTML = html;
  c.hidden = !html;
  c.classList.toggle("is-danger", danger);
  if (focusKey) {
    const next = c.querySelector(`[data-focus-key="${CSS.escape(focusKey)}"]`);
    if (next && !next.disabled) next.focus({ preventScroll: true });
  }
}

function getStageAction() {
  if (game.phase === "sea_lane") {
    const lanes = game._laneChoices || SEA_LANES.slice(0, 3);
    const sel = tLane(
      lanes.find((l) => l.id === _draftSelection.sea_lane) || lanes[0],
    );
    return {
      label: t("dock_chart_lane", { name: sel.name }),
      action: "confirmDraft('sea_lane')",
    };
  }
  if (game.phase === 5) {
    const picks = game.currentBoonChoices || [];
    const raw = picks.find((b) => b.id === _draftSelection.boon) || picks[0];
    return raw
      ? {
          label: t("dock_take_boon", { name: tBoon(raw).name }),
          action: "confirmDraft('boon')",
        }
      : null;
  }
  if (game.phase === 1)
    return { label: t("task_artisans"), action: "nextPhase()" };
  if (game.phase === "worker_mgmt")
    return { label: t("task_orders"), action: "nextPhase()" };
  if (game.phase === 2) {
    const { shortage } = dockProjection();
    return {
      label: shortage
        ? t("dock_review_short")
        : isMpActive()
          ? t("dock_ready_dock")
          : t("dock_sail_dock"),
      action: "nextPhase()",
      danger: !!shortage,
    };
  }
  if (game.phase === 3) {
    const cost = getPendingObligations().maint;
    const afford = !dockProjection().shortage;
    return {
      label: afford
        ? game.maintenancePaid
          ? t("dock_enter_yard")
          : t("dock_pay_maint", { gold: tGold(cost) })
        : t("dock_review_short"),
      action: "nextPhase()",
      danger: !afford,
    };
  }
  if (game.phase === 4)
    return {
      label:
        game.currentRound >= game.maxRounds
          ? t("dock_close_ledger")
          : t("dock_set_sail_next", { n: game.currentRound + 1 }),
      action: "nextPhase()",
      danger: !!finalLoanShortage(),
    };
  if (game.phase === "module_draft") {
    const choices = game._draftChoices || [];
    const raw = choices[_draftSelection.module] || choices[0];
    const isSwap = getMaxModuleSlots() - game.equippedModules.length <= 0;
    return raw
      ? {
          label: t(isSwap ? "dock_swap_in" : "dock_install", {
            name: tModule(raw).name,
          }),
          action: "confirmDraft('module')",
        }
      : null;
  }
  if (game.phase === "module_swap") return { hint: t("dock_pick_replace") };
  if (game.phase === "event")
    return game.eventOutcome
      ? { label: t("dock_ev_continue"), action: "finishEventOutcome()" }
      : { hint: t("dock_ev_pick") };
  if (game.phase === "bankruptcy") return { hint: t("dock_mp_bankrupt_wait") };
  return null;
}

function renderControls() {
  const c = document.getElementById("control-panel");
  if (!c) return;
  const main = document.getElementById("phase-panel");
  if (isSoloMode() || !PM.authed) {
    if (main) main.inert = false;
    setTray(buildHubTrayHTML());
    return;
  }
  const locked = isMpActive() && PM.mpWaiting && !game.gameOver;
  if (main) main.inert = locked;
  const act = getStageAction();
  let actionHtml = "";
  if (locked) {
    const m = PM.match;
    actionHtml = `<span class="waiting" role="status"><span class="dots" aria-hidden="true"><i></i><i></i><i></i></span><span>${t("dock_waiting_pill", { ready: m.ready_count, total: m.active_count })}</span></span>`;
  } else if (act && act.hint) {
    actionHtml = `<p class="tray-hint">${act.hint}</p>`;
  } else if (act) {
    actionHtml = `<button type="button" data-focus-key="stage-continue" class="btn ${act.danger ? "btn-danger" : "btn-primary"} btn-lg tray-main" onclick="${act.action}">${act.danger ? uiIcon("alert") : ""}<span>${act.label}</span>${uiIcon("arrowRight")}</button>`;
  }
  const money = game.gameOver ? "" : `${buildHoldHTML()}${buildSafeHTML()}`;
  setTray(
    `<div class="tray-in${game.gameOver ? " is-hub" : ""}">${money}<div class="tray-act">${buildDockAidHTML()}${actionHtml}</div></div>`,
    !!(act && act.danger && !locked),
  );
}
