"use strict";

function getVisibleMenuItems() {
  return [
    ...document.querySelectorAll('#overflow-menu [role="menuitem"]'),
  ].filter((el) => el.offsetParent !== null);
}

function isMenuOpen() {
  return document.getElementById("overflow-menu").classList.contains("is-open");
}

function toggleOverflowMenu() {
  if (isMenuOpen()) {
    closeOverflowMenu();
    return;
  }
  document.getElementById("overflow-menu").classList.add("is-open");
  document.getElementById("btn-more").setAttribute("aria-expanded", "true");
  getVisibleMenuItems()[0].focus({ preventScroll: true });
}

function closeOverflowMenu(returnFocus = false) {
  const btn = document.getElementById("btn-more");
  document.getElementById("overflow-menu").classList.remove("is-open");
  btn.setAttribute("aria-expanded", "false");
  if (returnFocus) btn.focus({ preventScroll: true });
}

function toggleSound() {
  game.soundEnabled = !game.soundEnabled;
  renderSoundIcon();
  showToast(
    t(game.soundEnabled ? "toast_sound_on" : "toast_sound_off"),
    "teal",
  );
  saveUiState();
}

let _audioCtx = null;

function playSound() {
  if (!game.soundEnabled || !window.AudioContext) return;
  _audioCtx ||= new AudioContext();
  _audioCtx.resume();
  const now = _audioCtx.currentTime;
  const osc = _audioCtx.createOscillator();
  const gain = _audioCtx.createGain();
  osc.connect(gain);
  gain.connect(_audioCtx.destination);
  osc.frequency.setValueAtTime(520, now);
  osc.frequency.exponentialRampToValueAtTime(880, now + 0.09);
  gain.gain.setValueAtTime(0.16, now);
  gain.gain.exponentialRampToValueAtTime(0.005, now + 0.25);
  osc.start();
  osc.stop(now + 0.25);
}

function renderSoundIcon() {
  document.getElementById("menu-sound-icon").innerHTML = uiIcon(
    game.soundEnabled ? "volume" : "mute",
  );
  document.getElementById("menu-sound-label").textContent = t(
    game.soundEnabled ? "sound_mute" : "sound_enable",
  );
}

const _draftSelection = { sea_lane: null, boon: null, module: null };

function draftOptions(kind) {
  if (kind === "sea_lane") return game._laneChoices;
  return kind === "boon" ? game.currentBoonChoices : game._draftChoices;
}

function draftPick(kind) {
  const options = draftOptions(kind);
  const id = (kind === "boon" && game.activeBoonId) || _draftSelection[kind];
  return (
    options.find((x) => x.id === id) ||
    options.find((x) => x.id === "tradewind") ||
    options[0]
  );
}

function pickDraft(kind, id) {
  const from = document
    .querySelector("#phase-panel .lane-seat .pawn")
    ?.getBoundingClientRect();
  _draftSelection[kind] = id;
  renderPhase();
  renderControls();
  placeSay();
  hopPawn(from);
  autoSaveSolo();
}

function confirmDraft(kind) {
  if (PM.mpWaiting) return;
  if (isMpActive() && !PM.sessionLive) {
    showToast(t("toast_mp_reconnecting"), "rose");
    return;
  }
  const pick = draftPick(kind);
  if (kind === "sea_lane") selectSeaLane(pick);
  else if (kind === "boon") selectBoon(pick);
  else chooseModule(pick);
}

function hopPawn(from) {
  const pawn = document.querySelector("#phase-panel .lane-seat .pawn");
  if (!from || !pawn) return;
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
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
  boon: "aqua",
  cargo: "butter",
  artisans: "butter",
  event: "rose",
  orders: "rose",
  maintenance: "dusk",
  shipyard: "dusk",
  module_draft: "dusk",
  module_swap: "dusk",
  bankruptcy: "sky",
  endgame: "butter",
};

function currentGround() {
  if (!PM.authed) return "aqua";
  if (PM.mpResult) return "mint";
  if (game.phase !== "hub") return PHASE_GROUND[game.phase];
  if (PM.hubTab === "multi") return "mint";
  if (PM.hubTab === "history") return "sky";
  return CAPTAIN_GROUND[getShownCaptain().id];
}

function applyGround() {
  const ground = currentGround();
  document.body.dataset.ground = ground;
  document.querySelector('meta[name="theme-color"]').content =
    GROUND_COLOR[ground];
}

function pawnHTML(cls = "") {
  return `<span class="pawn${cls ? ` ${cls}` : ""}" aria-hidden="true">${gameIcon(game.captainId, "art-fill")}</span>`;
}

function placeSay() {
  const say = document.querySelector("#phase-panel .say");
  if (!say) return;
  say.classList.remove("has-tail");
  say.style.marginLeft = "";
  if (!say.querySelector("p, .say-link")?.offsetParent) return;
  const pawn = document.querySelector("#header-stepper .pawn");
  if (!pawn?.offsetParent) return;
  const gap = parseFloat(getComputedStyle(say.parentElement).columnGap);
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
    .reduce((edge, r) => Math.min(edge, r.left - gap), head.right);
  const shift = Math.max(
    0,
    Math.floor(Math.min(x - box.width / 2 - box.left, limit - box.right)),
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
document.fonts.ready.then(queuePlaceSay);

new ResizeObserver(([entry]) =>
  document.documentElement.style.setProperty(
    "--tray-h",
    `${entry.target.offsetHeight}px`,
  ),
).observe(document.getElementById("control-panel"));

function render() {
  const { authed } = PM;
  const solo = isSoloMode();
  const body = document.body.classList;
  body.toggle("is-authed", authed);
  body.toggle("is-run", authed && !solo);
  body.toggle("is-mp", authed && isMpActive());
  body.toggle("in-port", authed && game.phase === "hub");
  document.getElementById("app").dataset.mode = solo ? "solo" : "run";
  document.getElementById("menu-leave-label").textContent = t(
    isMpActive() ? "menu_leave_match" : "menu_abandon",
  );
  document.getElementById("menu-guided-label").textContent = t(
    game.guidedMode ? "menu_guided_hide" : "menu_guided_show",
  );
  if (PM.mpWaiting && !game.gameOver && _activeModal?.kind in MODAL_PHASES)
    closeModal();
  applyGround();
  renderSoundIcon();
  renderHeaderStepper();
  renderTopbarHUD();
  renderStatus();
  renderPhase();
  renderControls();
  updateChatChrome();
  if (!authed) return;
  applyCoachSpotlight();
  placeSay();
  if (isMpActive()) pmScheduleSync();
  else autoSaveSolo();
}

function applyCoachSpotlight() {
  document.querySelector(".is-coach-focus")?.classList.remove("is-coach-focus");
  const key = getGuidedBrief()?.targetFocusKey;
  if (key)
    document
      .querySelector(`[data-focus-key="${key}"]:not([disabled])`)
      ?.classList.add("is-coach-focus");
}

function buildHubTabsHTML() {
  const tab = PM.hubTab;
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
  const active = document.activeElement;
  const focusKey = el.contains(active) ? active.dataset.focusKey : null;
  const cur = getStageIndex();
  if (PM.authed && isHubShown()) {
    el.innerHTML = buildHubTabsHTML();
    if (focusKey)
      el.querySelector(`[data-focus-key="${focusKey}"]`)?.focus({
        preventScroll: true,
      });
    return;
  }
  if (cur < 0) {
    el.innerHTML = "";
    return;
  }
  const pips = Array.from({ length: MAX_ROUNDS }, (_, idx) => {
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
  el.innerHTML = `<div class="round-box"><b><span class="wide-only">${t("round_of", { cur: game.currentRound, max: MAX_ROUNDS })}</span><span class="slim-only">${t("round_of_slim", { cur: game.currentRound, max: MAX_ROUNDS })}</span></b><span class="round-pips" aria-hidden="true">${pips}</span><span class="round-stage" aria-hidden="true">${t(STAGES[cur].labelKey)}</span></div><ol class="track">${stops}</ol>`;
}

function playerStateText(pl) {
  if (pl.status !== "active") return t(`mp_state_${pl.status}`);
  if (!pl.connected)
    return t("mp_state_rejoin", { sec: tSecShort(pl.reconnect_left) });
  return t(pl.ready ? "mp_state_ready" : "mp_state_deciding");
}

function buildCrewChipHTML(pl) {
  const active = pl.status === "active";
  const tip = escapeHtml(
    t("mp_player_tip", {
      name: pl.username,
      gold: tGold(pl.gold),
      rep: tRep(pl.score),
      lv: tHullLevel(pl.ship_level),
      state: playerStateText(pl),
    }),
  );
  const cls = [
    pl.user_id === PM.user.id ? " is-self" : "",
    active ? "" : " is-out",
    active && !pl.connected ? " is-lost" : "",
  ].join("");
  return `<button type="button" class="crew-chip${cls}" onclick="showMpStandingsModal()" title="${tip}" aria-label="${tip}">${captainMedallion(pl.captain_id, { size: "sm", ready: active && pl.ready })}<span class="crew-copy"><b>${escapeHtml(pl.username)}</b><span>${uiIcon("star")}${pl.score}</span></span></button>`;
}

function buildMpRouteRightHTML() {
  if (!isMpActive()) return "";
  return `<div class="crew-list" role="group" aria-label="${t("mp_fleet_standings")}">${getSortedMpPlayers().map(buildCrewChipHTML).join("")}</div>${buildDebtChipHTML()}`;
}

function crewStripWidth() {
  return PM.match.players.length + (getMyDebt() ? 1.6 : 0);
}

function renderTopbarHUD() {
  const el = document.getElementById("topbar-hud");
  if (!PM.authed) {
    const zh = isZh();
    el.innerHTML = `<div class="pill-tabs is-lang" role="group" aria-label="${t("auth_lang_aria")}">
      <button type="button" lang="en" class="pill-tab${zh ? "" : " is-active"}" aria-pressed="${!zh}" onclick="setLang('en')">English</button>
      <button type="button" lang="zh-CN" class="pill-tab${zh ? " is-active" : ""}" aria-pressed="${zh}" onclick="setLang('zh')">中文</button>
    </div>`;
    return;
  }
  if (isSoloMode()) {
    const info = getRankInfo();
    el.innerHTML = `<button type="button" class="who-btn" onclick="showAchievementsModal()" title="${t("ach_title")}"><b>${escapeHtml(PM.user.username)}</b><span>${t("ach_cap_rank", { rank: info.rank })}</span></button>`;
    return;
  }
  el.classList.toggle("is-long", `${game.money}${game.score}`.length > 6);
  el.innerHTML = `<button type="button" class="hud-num" onclick="showGlossaryModal('gold')" title="${t("rail_gold_tip")}" aria-label="${t("hud_gold")} ${game.money}">${uiIcon("coin")}<b>${game.money}</b></button><button type="button" class="hud-num" onclick="showGlossaryModal('reputation')" title="${t("rail_rep_tip")}" aria-label="${t("hud_rep")} ${game.score}">${uiIcon("star")}<b>${game.score}</b></button>`;
  const { cap, ship } = currentFleet();
  const shipBtn = document.getElementById("btn-ship-drawer");
  shipBtn.title = t("rail_ship_drawer_title");
  shipBtn.innerHTML = `${gameIcon(ship.id, "art-fill ship-id-art")}${pawnHTML("ship-id-pawn")}<span class="ship-id-copy"><b>${cap.name}</b><span>${ship.name}${sep()}${t("ship_level", { lv: game.shipLevel })}</span></span>`;
}

function currentFleet() {
  return {
    cap: tCaptain(CAPTAINS.find((c) => c.id === game.captainId)),
    ship: tShip(SHIP_TYPES.find((s) => s.id === game.shipTypeId)),
  };
}

function openStageManual() {
  if (game.phase === "artisans") showCodex("recipes");
  else if (game.phase === "boon" || game.phase === "event" || isShipyardOpen())
    showCodex("modifiers");
  else showCodex("flow");
}

function buildHoldHTML() {
  return `<div class="hold" role="list" aria-label="${t("rail_cargo_hold")}">${GOODS.map(
    (good) => {
      const qty = game.inventory[good];
      const tip = t(
        RESOURCES.includes(good) ? "good_tip_raw" : "good_tip_crafted",
        {
          good: tGood(good),
          n: qty,
        },
      );
      return `<div class="hold-slot${qty ? "" : " is-zero"}" role="listitem" data-good="${good}" title="${tip}" aria-label="${tip}"><span class="hold-top"><span class="hold-pad">${gameIcon(good, "art-fill")}</span><b>${qty}</b></span><span class="hold-name">${tGood(good)}</span></div>`;
    },
  ).join("")}</div>`;
}

function buildSafeHTML() {
  const inYard = isShipyardOpen();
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
  const row = (x, kind, cls = "") =>
    `<button type="button" class="gear-row${cls}" onclick="showUpgradesModal()">${gameIcon(x.id, "art-sm")}<span class="row-copy"><strong>${x.name}</strong><span>${t(kind)}</span></span></button>`;
  return (
    [
      ...game.equippedModules.map((m) => row(tModule(m), "kind_module")),
      ...game.relics.map((id) => row(tRelic(id), "kind_relic")),
      ...game.banes.map((id) => row(tBane(id), "kind_bane", " is-bane")),
    ].join("") || `<p class="quiet">${t("rail_none_installed")}</p>`
  );
}

function pendingCrafts() {
  const crafts = {};
  for (const w of allArtisans())
    if (w.task) crafts[w.task] = (crafts[w.task] || 0) + artisanOutput(w);
  return Object.entries(crafts);
}

function upkeepDetail() {
  if (isShipyardOpen()) return t("rail_yard_note");
  const { wages, maint } = getPendingObligations();
  if (game.phase !== "maintenance" || game.wagesOwed)
    return t("rail_wages_maint", { wages: tGold(wages), maint: tGold(maint) });
  return t("rail_wages_paid", {
    wages: tGold(game.workerWages),
    maint: maint
      ? t("rail_maint_tag", { maint: tGold(maint) })
      : t("rail_paid"),
  });
}

function buildStatusHTML() {
  const { cap, ship } = currentFleet();
  const maxSlots = getMaxModuleSlots();
  const freightOff = getBaseShippingDiscount();
  const fortune = BOONS.find((b) => b.id === game.activeBoonId);
  const crafts = pendingCrafts();
  const voyageRows = [
    game.selectedLane && [tLane(game.selectedLane), "kind_sea_lane"],
    fortune && [tBoon(fortune), "kind_boon"],
  ]
    .filter(Boolean)
    .map(
      ([x, kind]) =>
        `<div class="gear-row" title="${x.desc}">${gameIcon(x.id, "art-sm")}<span class="row-copy"><strong>${x.name}</strong><span>${t(kind)}</span></span></div>`,
    )
    .join("");
  return `
    <section class="ledger-head">
      ${gameIcon(cap.id, "art-lg")}
      <div class="row-copy"><strong>${cap.name}</strong><span>${ship.name}${sep()}${t("ship_level", { lv: game.shipLevel })}</span></div>
      ${gameIcon(ship.id, "art-md")}
    </section>
    <section class="ledger-section">
      ${buildSafeHTML()}
      <p class="quiet">${upkeepDetail()}</p>
    </section>
    <section class="ledger-section">
      <div class="ledger-title"><h3>${t("rail_cargo_hold")}</h3><button type="button" class="text-link" onclick="showGlossaryModal('freight')">${freightOff ? t("rail_freight_off", { gold: tGold(freightOff) }) : ship.effectLabel}</button></div>
      ${buildHoldHTML()}
      ${crafts.length ? `<p class="quiet">${t("rail_at_dock", { items: tJoin(crafts.map(([good, n]) => `${tGood(good)} ×${n}`)) })}</p>` : ""}
    </section>
    <section class="ledger-section">
      <div class="ledger-title"><h3>${t("rail_loadout")}</h3><span class="quiet">${t(maxSlots === 1 ? "rail_slots_one" : "rail_slots_many", { used: game.equippedModules.length, max: maxSlots })}</span></div>
      <div class="gear-list">${buildGearStrip()}${voyageRows}</div>
    </section>
    ${isMpActive() ? buildMpScoreboardHTML() : ""}
    <div class="ledger-actions">
      <button type="button" class="btn btn-soft" onclick="showUpgradesModal()">${uiIcon("shield")}<span>${t("btn_details")}</span></button>
      <button type="button" class="btn btn-soft" onclick="showLogModal()">${uiIcon("log")}<span>${t("btn_log", { n: logEntries.length })}</span></button>
    </div>
  `;
}

function renderStatus() {
  const drawer = document.getElementById("ship-drawer-body");
  if (drawer && !isSoloMode()) drawer.innerHTML = buildStatusHTML();
}

let _drawerTrigger = null;

function isDrawerOpen() {
  return !!document.querySelector("#drawer-root .ship-drawer");
}

function openShipDrawer() {
  closeChatDrawer(false);
  _drawerTrigger = document.activeElement;
  const root = document.getElementById("drawer-root");
  root.innerHTML = `
    <div class="drawer-backdrop" onclick="closeShipDrawer()"></div>
    <aside class="ship-drawer" role="dialog" aria-modal="true" aria-labelledby="ship-drawer-title">
      <div class="drawer-head">
        <h2 class="modal-title" id="ship-drawer-title">${t("rail_ship_drawer_title")}</h2>
        <button type="button" class="icon-btn" onclick="closeShipDrawer()" aria-label="${t("btn_close")}">${uiIcon("close")}</button>
      </div>
      <div class="drawer-body" id="ship-drawer-body">${buildStatusHTML()}</div>
    </aside>
  `;
  root.querySelector(".icon-btn").focus();
  saveUiState();
}

function closeShipDrawer() {
  if (!isDrawerOpen()) return;
  document.getElementById("drawer-root").innerHTML = "";
  saveUiState();
  _drawerTrigger?.focus();
  _drawerTrigger = null;
}

function buildHubTrayHTML() {
  if (!PM.authed || !isHubShown()) return "";
  const tab = PM.hubTab;
  if (tab === "multi") return PM.myRoom ? buildRoomTrayHTML(PM.myRoom) : "";
  if (tab !== "solo") return "";
  const cap = getShownCaptain();
  const open = isUnlocked(cap);
  const guided = shouldStartGuided();
  const saved = getSaveSummary();
  return `<div class="tray-in is-hub">
    <button type="button" class="switch${guided ? " is-on" : ""}" aria-pressed="${guided}" onclick="toggleHubGuided()"><span class="switch-pill" aria-hidden="true"><i></i></span><span>${t("solo_guide_toggle")}</span></button>
    <div class="tray-act">
      ${saved ? `<button type="button" class="btn btn-soft btn-lg" data-focus-key="hub-resume" onclick="loadGame()"><span>${t("solo_resume", { round: saved.round, gold: tGold(saved.money) })}</span></button>` : ""}
      ${
        open
          ? `<button type="button" class="btn btn-primary btn-lg" data-focus-key="hub-sail" onclick="${saved ? "confirmNewVoyage" : "launchSelectedRun"}()"><span>${t("solo_set_sail")}</span>${uiIcon("arrowRight")}</button>`
          : `<button type="button" class="btn btn-primary btn-lg" disabled>${uiIcon("lock")}<span>${t("solo_reach_rank", { rank: cap.unlockRank })}</span></button>`
      }
    </div>
  </div>`;
}

function setTray(html, danger = false) {
  const tray = document.getElementById("control-panel");
  const active = document.activeElement;
  const focusKey = tray.contains(active) ? active.dataset.focusKey : null;
  tray.innerHTML = html;
  tray.hidden = !html;
  tray.classList.toggle("is-danger", danger);
  if (focusKey)
    tray
      .querySelector(`[data-focus-key="${focusKey}"]:not([disabled])`)
      ?.focus({ preventScroll: true });
}

function getStageAction() {
  const next = (labelKey, params, danger = false) => ({
    label: t(labelKey, params),
    action: "nextPhase()",
    danger,
  });
  const draft = (kind, labelKey, translate) => ({
    label: t(labelKey, { name: translate(draftPick(kind)).name }),
    action: `confirmDraft('${kind}')`,
  });
  switch (game.phase) {
    case "sea_lane":
      return draft("sea_lane", "dock_chart_lane", tLane);
    case "boon":
      return draft("boon", "dock_take_boon", tBoon);
    case "cargo":
      return next("task_artisans");
    case "artisans":
      return next("task_orders");
    case "event":
      return game.eventOutcome
        ? next("dock_ev_continue")
        : { hint: t("dock_ev_pick") };
    case "orders":
      if (dockProjection().shortage) return next("dock_review_short", {}, true);
      return next(isMpActive() ? "dock_ready_dock" : "dock_sail_dock");
    case "maintenance":
      if (dockProjection().shortage) return next("dock_review_short", {}, true);
      return game.maintenancePaid
        ? next("dock_enter_yard")
        : next("dock_pay_maint", { gold: tGold(getEffectiveMaintCost()) });
    case "shipyard":
      return next(
        isFinalRound() ? "dock_close_ledger" : "dock_set_sail_next",
        { n: game.currentRound + 1 },
        !!finalLoanShortage(),
      );
    case "module_draft":
      return draft(
        "module",
        isModuleSwap() ? "dock_swap_in" : "dock_install",
        tModule,
      );
    case "module_swap":
      return { hint: t("dock_pick_replace") };
    case "bankruptcy":
      return { hint: t("dock_mp_bankrupt_wait") };
  }
}

function isModuleSwap() {
  return game.equippedModules.length >= getMaxModuleSlots();
}

function waitingText() {
  const { players, ready_count: ready, active_count: total } = PM.match;
  const others = players.filter(
    (p) => p.status === "active" && !p.ready && p.user_id !== PM.user.id,
  );
  if (others.length !== 1) return t("dock_waiting_pill", { ready, total });
  const [{ username, connected, reconnect_left }] = others;
  return t(connected ? "dock_waiting_for" : "dock_waiting_rejoin", {
    name: nameFitHTML(username),
    sec: tSecShort(reconnect_left),
  });
}

function renderControls() {
  const main = document.getElementById("phase-panel");
  if (isSoloMode() || !PM.authed) {
    setTray(buildHubTrayHTML());
    return;
  }
  const locked = PM.mpWaiting && !game.gameOver;
  const frozen = locked || isGoldSending();
  for (const el of main.querySelectorAll(".stage-body, .stage-tools"))
    el.inert = frozen;
  const act = getStageAction();
  let action;
  const offline = isMpActive() && !PM.sessionLive;
  if (offline || locked)
    action = `<span class="waiting" role="status"><span class="dots" aria-hidden="true"><i></i><i></i><i></i></span><span>${offline ? t("dock_reconnecting") : waitingText()}</span></span>`;
  else if (act.hint) action = `<p class="tray-hint">${act.hint}</p>`;
  else
    action = `<button type="button" data-focus-key="stage-continue" class="btn ${act.danger ? "btn-danger" : "btn-primary"} btn-lg" onclick="${act.action}">${act.danger ? uiIcon("alert") : ""}<span>${act.label}</span>${uiIcon("arrowRight")}</button>`;
  const money = game.gameOver ? "" : `${buildHoldHTML()}${buildSafeHTML()}`;
  setTray(
    `<div class="tray-in${game.gameOver ? " is-hub" : ""}">${money}<div class="tray-act">${buildDockAidHTML()}${action}</div></div>`,
    !!act.danger && !locked,
  );
}
