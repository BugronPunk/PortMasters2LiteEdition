"use strict";

function getStageGuide() {
  switch (game.phase) {
    case "sea_lane":
      return t("guide_sea_lane");
    case 5: {
      const lane = game.selectedLane
        ? tLane(game.selectedLane).name
        : isZh()
          ? "所选航道"
          : "your Sea Lane";
      return t("guide_boon", { lane });
    }
    case 1:
      return t("guide_market");
    case "worker_mgmt":
      return t("guide_artisans");
    case "event":
      return t(game.eventOutcome ? "guide_event_out" : "guide_event_choose");
    case 2:
      return t("guide_orders");
    case 3:
      return t(game.maintenancePaid ? "guide_maint_paid" : "guide_maint_due");
    case 4:
      return t(
        game.currentRound >= game.maxRounds ? "guide_yard_final" : "guide_yard",
      );
    case "module_draft":
      return t("guide_mod_draft");
    case "module_swap":
      return t("guide_mod_swap");
    default:
      return "";
  }
}

function getStageEmblemKey() {
  switch (game.phase) {
    case "sea_lane":
      return "stage_sea_lane";
    case 5:
      return "stage_boon";
    case 1:
      return "stage_market";
    case "worker_mgmt":
      return "stage_workshop";
    case "event":
      return "stage_event";
    case 2:
      return "stage_orders";
    case 3:
      return "stage_dock";
    case 4:
      return "stage_shipyard";
    case "module_draft":
      return "stage_module_draft";
    case "module_swap":
      return "stage_module_swap";
    default:
      return "fallback";
  }
}

function stageHeader(title, rightHtml = "") {
  const idx = getStageIndex();
  const stageName =
    idx >= 0 ? t(STAGES[idx].labelKey) : t("stage_voyage_fallback");
  const overline = t("voyage_overline", {
    cur: game.currentRound,
    max: game.maxRounds,
    step: Math.max(1, idx + 1),
    total: STAGES.length,
    stage: stageName,
  });
  const codexTab = [5, 4, "module_draft", "module_swap", "event"].includes(
    game.phase,
  )
    ? "modifiers"
    : game.phase === "worker_mgmt"
      ? "recipes"
      : "flow";
  return `
    ${renderFolioRouteHTML()}
    <header class="stage-head">
      <div class="stage-head-left">
        <div class="stage-emblem">${gameIcon(getStageEmblemKey(), "art-md")}</div>
        <div class="stage-head-copy">
          <span class="stage-overline">${overline}</span>
          <div class="stage-title-row">
            <h1 class="stage-title">${title}</h1>
            <p class="stage-sub">${getStageGuide()}</p>
          </div>
        </div>
      </div>
      <div class="stage-head-right">
        ${rightHtml}
        <button type="button" class="tip-btn" onclick="showCodex('${codexTab}')" title="${t("btn_manual_tip")}" aria-label="${t("menu_manual")}">${uiIcon("book")}<span>${t("btn_manual")}</span></button>
        <button type="button" class="tip-btn" onclick="showTipModal()" title="${t("btn_tips_tip")}" aria-label="${t("tips_eyebrow")}">${uiIcon("lightbulb")}<span>${t("btn_tips")}</span></button>
      </div>
    </header>
    ${renderCoachStripHTML()}
  `;
}

function portTitle(iconName, label) {
  return `<div class="port-title"><span class="port-seal">${uiIcon(iconName)}</span><span class="port-name">${label}</span></div>`;
}

function orderCanFulfill(o) {
  return (
    !!o &&
    !game.completedOrders.has(o.id) &&
    o.resources.every((r) => (game.inventory[r.type] || 0) >= r.required)
  );
}

let _phaseMotionKey = "";
let _phaseMotionTimer = null;
let _phaseStatusLang = null;
let _phaseAnnounceTimer = null;
function phaseAnnouncement() {
  const zh = isZh();
  const lead = zh
    ? `第${game.currentRound}回合（共${game.maxRounds}回合）。`
    : `Round ${game.currentRound} of ${game.maxRounds}.`;
  if (PM.mpResult)
    return zh
      ? "对局已结束，请查看最终排行。"
      : "Match complete. Review the standings.";
  if (game.phase === 0) {
    if (PM.hubTab === "multi")
      return zh ? "港口大厅，多人联机。" : "Harbor Hub. Co-op.";
    if (PM.hubTab === "history")
      return zh ? "港口大厅，战绩档案。" : "Harbor Hub. Match record.";
    return zh ? "港口大厅，单人启航准备。" : "Harbor Hub. Solo setup.";
  }
  if (game.phase === "sea_lane")
    return zh
      ? `${lead}第1步，航线。请选择航道。`
      : `${lead} Step 1 of 4, Route. Choose a Sea Lane.`;
  if (game.phase === 5)
    return zh
      ? `${lead}第1步，航线。请选择福缘。`
      : `${lead} Step 1 of 4, Route. Pick a Fortune.`;
  if (game.phase === 1)
    return zh
      ? `${lead}第2步，备货。在货物市场采买货物。`
      : `${lead} Step 2 of 4, Cargo. Buy goods in the Cargo Market.`;
  if (game.phase === "worker_mgmt")
    return zh
      ? `${lead}第2步，备货。指派工匠制作成品。`
      : `${lead} Step 2 of 4, Cargo. Assign Artisans to craft goods.`;
  if (game.phase === "event")
    return zh
      ? `${lead}第3步，订单。海上奇遇。`
      : `${lead} Step 3 of 4, Orders. Maritime Encounter.`;
  if (game.phase === 2)
    return zh
      ? `${lead}第3步，订单。交付港口订单。`
      : `${lead} Step 3 of 4, Orders. Ship Port Orders.`;
  if (game.phase === 3)
    return zh
      ? `${lead}第4步，进港。进港结算维护开支。`
      : `${lead} Step 4 of 4, Dock. Settle Upkeep.`;
  if (game.phase === 4)
    return zh
      ? `${lead}第4步，进港。进入船坞整备升级。`
      : `${lead} Step 4 of 4, Dock. Upgrade your Flagship at the Shipyard.`;
  if (game.phase === "module_draft")
    return zh
      ? `${lead}第4步，进港。免费抽取船舶模块。`
      : `${lead} Step 4 of 4, Dock. Draft a free Ship Module.`;
  if (game.phase === "module_swap")
    return zh
      ? `${lead}第4步，进港。选择要替换的船舶模块。`
      : `${lead} Step 4 of 4, Dock. Choose a Ship Module to replace.`;
  if (game.phase === "bankruptcy")
    return zh ? "船队宣告破产。" : "Fleet bankrupt.";
  if (game.phase === "endgame")
    return zh ? "八海凯旋，全部回合已完成。" : "Grand voyage complete.";
  return "";
}
function announcePhase() {
  const el = document.getElementById("phase-status");
  if (!el) return;
  _phaseStatusLang = getLang();
  clearTimeout(_phaseAnnounceTimer);
  const text = phaseAnnouncement();
  el.textContent = "";
  if (!text) return;
  _phaseAnnounceTimer = setTimeout(() => {
    if (document.body.contains(el)) el.textContent = text;
  }, 60);
}
function resetPhaseAnnouncement() {
  const el = document.getElementById("phase-status");
  clearTimeout(_phaseAnnounceTimer);
  if (el) el.textContent = "";
  _phaseMotionKey = "";
  _phaseStatusLang = null;
}
function renderPhase() {
  const p = document.getElementById("phase-panel");
  if (!p) return;
  p.dataset.phase = game.phase;
  const prevFocus = document.activeElement;
  const focusKey =
    prevFocus && prevFocus.dataset ? prevFocus.dataset.focusKey : null;
  const hubKey = game.phase === 0 && !PM.mpResult ? PM.hubTab || "solo" : "";
  const motionKey = [
    game.phase,
    game.currentRound,
    isMpActive() ? "mp" : "sp",
    PM.mpResult ? "res" : "",
    hubKey,
  ].join("|");
  const motionChanged = motionKey !== _phaseMotionKey;
  if (!motionChanged) {
    p.classList.remove("phase-enter");
    clearTimeout(_phaseMotionTimer);
  }
  if (game.phase === 0) renderWelcome(p);
  else if (game.phase === "sea_lane") renderSeaLaneChoice(p);
  else if (game.phase === 5) renderBoonDraft(p);
  else if (game.phase === 1) renderPurchase(p);
  else if (game.phase === "worker_mgmt") renderWorkerMgmt(p);
  else if (game.phase === "event") renderEvent(p);
  else if (game.phase === 2) renderOrders(p);
  else if (game.phase === 3) renderMaintenance(p);
  else if (game.phase === 4) renderShipyard(p);
  else if (game.phase === "module_draft") renderModuleDraft(p);
  else if (game.phase === "module_swap") renderModuleSwap(p);
  else if (game.phase === "bankruptcy") renderBankruptcy(p);
  else if (game.phase === "endgame") renderEndgame(p);
  if (motionChanged) {
    _phaseMotionKey = motionKey;
    p.scrollTop = 0;
    p.classList.remove("phase-enter");
    void p.offsetWidth;
    p.classList.add("phase-enter");
    clearTimeout(_phaseMotionTimer);
    _phaseMotionTimer = setTimeout(
      () => p.classList.remove("phase-enter"),
      320,
    );
    announcePhase();
  } else if (_phaseStatusLang !== getLang()) {
    announcePhase();
  }
  if (
    focusKey &&
    document.activeElement === document.body &&
    !document.querySelector(".modal-card, .ship-drawer")
  ) {
    const candidates = [...p.querySelectorAll("[data-focus-key]")].filter(
      (el) => !el.disabled && el.offsetParent !== null,
    );
    const exact = candidates.find((el) => el.dataset.focusKey === focusKey);
    const prefix = focusKey.split("-")[0] + "-";
    const nextEl =
      exact ||
      candidates.find((el) => el.dataset.focusKey.startsWith(prefix)) ||
      candidates[0];
    if (nextEl) nextEl.focus({ preventScroll: true });
  }
}

function renderWelcome(p) {
  if (PM.mpResult) {
    renderMpResult(p);
    return;
  }
  const rankInfo = getRankInfo();
  const next = getNextUnlock(rankInfo.rank);
  const tab = PM.hubTab || "solo";
  let paneHtml = "";
  if (tab === "solo") paneHtml = buildSoloBuilderHTML();
  else if (tab === "multi") paneHtml = buildMultiLobbyHTML();
  else paneHtml = buildHistoryPaneHTML();

  p.innerHTML = `
    <div class="hub-wrap">
      <section class="hub-shell" aria-label="${t("aria_harbor_hub")}">
        <header class="hub-bar card">
          <div class="hub-identity">
            ${captainMedallion("player_avatar", { rank: rankInfo.rank, size: "md" })}
            <div class="hub-identity-copy">
              <div class="hub-name-line">
                <strong>${escapeHtml(PM.user?.username || t("captain_fallback"))}</strong>
                <span>${tRank(rankInfo.rank)} · ${t("hub_best", { score: PM.user?.best_score || 0 })}</span>
              </div>
              <div class="hub-xp-line">
                <div class="progress-track"><div class="progress-fill" style="width:${rankInfo.pct}%"></div></div>
                <small>${next ? t("hub_next_rank", { rank: next.rank }) : t("hub_all_unlocked")}</small>
              </div>
            </div>
          </div>
          <div class="seg-tabs" role="tablist" aria-label="${t("aria_game_mode")}">
            <button type="button" class="seg-tab${tab === "solo" ? " is-active" : ""}" role="tab" aria-selected="${tab === "solo"}" data-focus-key="hub-tab-solo" onclick="setHubTab('solo')">${uiIcon("ship")}<span>${t("hub_tab_solo")}</span></button>
            <button type="button" class="seg-tab${tab === "multi" ? " is-active" : ""}" role="tab" aria-selected="${tab === "multi"}" data-focus-key="hub-tab-multi" onclick="setHubTab('multi')">${uiIcon("users")}<span>${t("hub_tab_multi")}</span></button>
            <button type="button" class="seg-tab${tab === "history" ? " is-active" : ""}" role="tab" aria-selected="${tab === "history"}" data-focus-key="hub-tab-history" onclick="setHubTab('history')">${uiIcon("history")}<span>${t("hub_tab_record")}</span></button>
          </div>
          <div class="hub-bar-actions">
            <button type="button" class="btn-lacquer-ghost" onclick="showCodex('flow')">${uiIcon("book")}<span>${t("hub_manual")}</span></button>
            <button type="button" class="btn-lacquer-ghost" onclick="showTutorial(0)">${uiIcon("map")}<span>${t("hub_tour")}</span></button>
            <button type="button" class="btn-lacquer-ghost" onclick="showAchievementsModal()">${uiIcon("trophy")}<span>${t("hub_trophies")}</span></button>
            <button type="button" class="btn-lacquer-ghost" onclick="pmLogout()">${uiIcon("logout")}<span>${t("hub_sign_out")}</span></button>
          </div>
        </header>
        <div class="hub-pane" id="hub-right-pane" role="tabpanel">${paneHtml}</div>
      </section>
    </div>
  `;
}

function renderSeaLaneChoice(p) {
  const lanes = game._laneChoices || SEA_LANES.slice(0, 3);
  const selId =
    _draftSelection.sea_lane &&
    lanes.some((l) => l.id === _draftSelection.sea_lane)
      ? _draftSelection.sea_lane
      : lanes[0].id;
  const romans = isZh() ? ["一", "二", "三"] : ["I", "II", "III"];
  const surgeChip = game.surgePort
    ? `<button type="button" class="chip chip-gilt chip-btn" onclick="showGlossaryModal('surge')" title="${t("surge_tip")}">${uiIcon("sparkle")} ${tPortShort(game.surgePort)} · ${tGoodShort(game.surgeItem)} +25%</button>`
    : "";
  p.innerHTML = `
    ${stageHeader(t("h_sea_lane"), surgeChip)}
    <div class="stage-body">
      <div class="draft-grid" role="radiogroup" aria-label="${t("aria_sea_lanes")}">
        ${lanes
          .map((raw, idx) => {
            const l = tLane(raw);
            const active = l.id === selId;
            const rec = l.id === "tradewind" && game.currentRound === 1;
            const fx = [
              ...(l.pros || []).map((txt) => ({ txt, con: false })),
              ...(l.cons || []).map((txt) => ({ txt, con: true })),
            ];
            return `<button type="button" class="draft-card${active ? " is-selected" : ""}" role="radio" aria-checked="${active}" data-focus-key="draft-lane-${l.id}" onclick="pickDraft('sea_lane','${l.id}')">
            <div class="draft-head">
              <span class="draft-num">${romans[idx] || idx + 1}</span>
              ${rec ? `<span class="chip chip-jade">${t("best_v1")}</span>` : `<span class="chip">${l.tag}</span>`}
              <span class="draft-radio">${uiIcon("check")}</span>
            </div>
            <div class="draft-art-plate">${gameIcon(l.id, "art-xl")}</div>
            <div class="draft-title-block">
              <span class="draft-title">${l.name}</span>
              <span class="fit-pill is-${l.modifiers.event_chance <= 0.55 ? "jade" : "warn"}">${t("one_voyage_risk", { risk: l.riskLabel })}</span>
            </div>
            <div class="draft-body-wrap">
              <ul class="effect-list">${fx.map((x) => `<li class="effect-item${x.con ? " is-con" : ""}"><span class="effect-dot"></span><span>${x.txt}</span></li>`).join("")}</ul>
            </div>
            <div class="draft-state-bar">${active ? t("lane_selected") : t("lane_select")}</div>
          </button>`;
          })
          .join("")}
      </div>
    </div>
  `;
}

function renderBoonDraft(p) {
  const picks = game.currentBoonChoices || [];
  const selId =
    _draftSelection.boon && picks.some((b) => b.id === _draftSelection.boon)
      ? _draftSelection.boon
      : picks[0]?.id;
  const romans = isZh() ? ["一", "二", "三"] : ["I", "II", "III"];
  const freeSpin = hasRelic("lucky_dice") && !game.boonRerollUsed;
  const rerollBtn = `<button type="button" class="btn btn-brass btn-sm" onclick="rerollBoons()">${uiIcon("refresh")}<span>${freeSpin ? t("reroll_free") : t("reroll_cost", { gold: tGold(5) })}</span></button>`;
  p.innerHTML = `
    ${stageHeader(t("h_boon"), rerollBtn)}
    <div class="stage-body">
      <div class="draft-grid" role="radiogroup" aria-label="${t("aria_voyage_boons")}">
        ${picks
          .map((raw, idx) => {
            const b = tBoon(raw);
            const active = b.id === selId;
            const fit = getBoonFit(raw);
            return `<button type="button" class="draft-card${active ? " is-selected" : ""}" role="radio" aria-checked="${active}" data-focus-key="draft-boon-${b.id}" onclick="pickDraft('boon','${b.id}')">
            <div class="draft-head">
              <span class="draft-num">${romans[idx] || idx + 1}</span>
              <span class="chip chip-jade">${t("one_voyage_free")}</span>
              <span class="draft-radio">${uiIcon("check")}</span>
            </div>
            <div class="draft-art-plate">${gameIcon(b.id, "art-xl")}</div>
            <div class="draft-title-block">
              <span class="draft-title">${b.name}</span>
              <span class="fit-pill is-${fit.tone}">${fit.label}</span>
            </div>
            <div class="draft-body-wrap">
              <ul class="effect-list">
                <li class="effect-item"><span class="effect-dot"></span><span>${b.gain || b.desc}</span></li>
                <li class="effect-item is-note"><span class="effect-dot"></span><span>${t("no_downside_dock")}</span></li>
              </ul>
            </div>
            <div class="draft-state-bar">${active ? t("boon_selected") : t("boon_select")}</div>
          </button>`;
          })
          .join("")}
      </div>
    </div>
  `;
}

function renderPurchase(p) {
  const freeRefresh = hasRelic("lucky_dice") && !game.marketRerollUsed;
  const pending = getPendingObligations();
  const rumorCost = getEffectiveIntelCost();
  const surgeChip = game.surgePort
    ? `<button type="button" class="chip chip-gilt chip-btn" onclick="showGlossaryModal('surge')" title="${t("surge_tip")}">${uiIcon("sparkle")} ${tPortShort(game.surgePort)} · ${tGoodShort(game.surgeItem)} +25%</button>`
    : "";
  const activeLane = game.selectedLane ? tLane(game.selectedLane) : null;
  const activeBoonRaw = BOONS.find((b) => b.id === game.activeBoonId);
  const activeBoon = activeBoonRaw ? tBoon(activeBoonRaw) : null;

  const offerCards = game.resourceCards.slice(0, 5).map((c) => {
    const finalCost = getCardFinalCost(c);
    const purchased = game.purchasedCards.has(c.id);
    const canAfford = game.money >= finalCost && !purchased;
    const isLocked = game.lockedCard && game.lockedCard.uid === c.uid;
    const dips = canAfford && game.money - finalCost < pending.total;
    const discount = finalCost < c.totalCost;
    const goodsList = c.resources.map((r) => r.type).join(",");
    const demand = game.revealedIntel.filter((clue) =>
      c.resources.some((r) => r.type === clue.item),
    );
    const left = game.money - finalCost - pending.total;

    const manifestInner =
      c.resources.length === 1
        ? (() => {
            const r = c.resources[0];
            const have = game.inventory[r.type] || 0;
            return `<div class="manifest-single">
            <div class="manifest-badge">${gameIcon(r.type, "art-lg")}</div>
            <div class="manifest-single-info">
              <div class="manifest-single-top">
                <span class="manifest-name">${tGoodShort(r.type)}</span>
                <span class="qty-pill">×${r.quantity}</span>
              </div>
              <span class="manifest-sub">${t("price_each_held", { price: tGold(r.price), have })}</span>
            </div>
          </div>`;
          })()
        : `<div class="line-list">${c.resources
            .map((r) => {
              const have = game.inventory[r.type] || 0;
              return `<div class="line-row${purchased ? " is-met" : ""}">
            <span class="line-left">${gameIcon(r.type, "art-sm")}<span>${tGoodShort(r.type)} <span class="line-qty">×${r.quantity}</span></span></span>
            <span class="line-right">${t("price_short_held", { price: tGold(r.price), have })}</span>
          </div>`;
            })
            .join("")}</div>`;

    const stamped =
      window._lastStamp &&
      window._lastStamp.kind === "offer" &&
      window._lastStamp.id === c.id &&
      Date.now() - window._lastStamp.at < 450;
    const btnCls = !canAfford
      ? "btn-secondary"
      : dips
        ? "btn-risk-outline"
        : "btn-brass";
    return `<article class="slot-card offer-card${purchased ? " is-done" : ""}${stamped ? " is-stamped" : ""}" data-goods="${goodsList}">
      <div class="slot-head">
        ${portTitle("mapPin", tPortShort(c.port))}
        <div class="slot-tools">
          <span class="chip${c.isProductCard ? " chip-jade" : ""}">${c.isProductCard ? t("chip_crafted") : t("chip_raw")}</span>
          ${!purchased ? `<button type="button" class="keep-btn${isLocked ? " is-active" : ""}" data-focus-key="keep-${c.id}" onclick="toggleLockMarketCard(${c.id})" aria-pressed="${!!isLocked}">${uiIcon("bookmark")}<span>${isLocked ? t("btn_kept") : t("btn_keep")}</span></button>` : ""}
        </div>
      </div>
      <div class="manifest-body">
        ${manifestInner}
        ${demand.length ? `<p class="demand-match">${uiIcon("sparkle")} ${demand.map((i) => t("port_wants_good", { port: tPortShort(i.port), good: tGoodShort(i.item) })).join(" · ")}</p>` : ""}
      </div>
      <div class="slot-foot-bar">
        <div class="slot-price-col">
          <span class="slot-total tnum${discount ? " is-pos" : ""}">${tGold(finalCost)}${discount ? `<span class="slot-old">${tGold(c.totalCost)}</span>` : ""}</span>
          ${!purchased ? `<span class="price-forecast${dips ? " is-neg" : ""}">${!canAfford ? t("need_gold", { gold: tGold(finalCost - game.money) }) : remainingGold(left)}</span>` : ""}
        </div>
        ${
          purchased
            ? `<span class="btn btn-done btn-sm">${uiIcon("check")}<span>${t("btn_in_hold")}</span></span>`
            : `<button type="button" class="btn ${btnCls} btn-sm" data-focus-key="buy-${c.id}" onclick="purchaseCard(game.resourceCards[${c.id}])" ${!canAfford && !isMpActive() ? "disabled" : ""}>${canAfford ? (dips ? t("btn_buy_risk") : t("btn_buy_lot")) : t("btn_low_gold")}</button>`
        }
      </div>
    </article>`;
  });

  const deskCard = `<aside class="desk-slot slate-card" aria-label="${t("aria_harbor_desk")}">
    <div class="desk-slot-head">
      <h3>${t("harbor_desk")}</h3>
      <span class="chip chip-dark is-gold">${t("voyage_n", { n: game.currentRound })}</span>
    </div>
    <div class="desk-body">
      ${activeLane ? `<div class="desk-row">${gameIcon(activeLane.id, "art-xs")}<span><strong>${activeLane.name}</strong> · ${t("kind_sea_lane")}</span></div>` : ""}
      ${activeBoon ? `<div class="desk-row">${gameIcon(activeBoon.id, "art-xs")}<span><strong>${activeBoon.name}</strong> · ${t("kind_boon")}</span></div>` : ""}
      ${game.lockedCard && !game.resourceCards.some((c) => c.uid === game.lockedCard.uid) ? `<div class="desk-row">${uiIcon("bookmark")}<span>${t("kept_next_voyage", { port: `<strong>${tPortShort(game.lockedCard.port)}</strong>` })}</span></div>` : ""}
      ${
        game.revealedIntel.length
          ? `<div class="desk-rumors">${game.revealedIntel.map((i) => `<span class="rumor-tag">${tPortShort(i.port)} · ${tGoodShort(i.item)}</span>`).join("")}</div>`
          : `<p class="modal-footnote">${t("rumor_desk_hint")}</p>`
      }
    </div>
    <div class="desk-actions">
      <button type="button" class="btn btn-secondary btn-sm" data-focus-key="market-reroll" onclick="refreshMarket()">${uiIcon("refresh")}<span>${freeRefresh ? t("btn_free") : t("reroll_cost", { gold: tGold(6) })}</span></button>
      <button type="button" class="btn btn-brass btn-sm" data-focus-key="market-rumors" onclick="showRumorBoard()" ${game.phase2DemandTags.length === 0 ? "disabled" : ""}>${uiIcon("sparkle")}<span>${game.phase2DemandTags.length ? t("btn_rumor_cost", { gold: tGold(rumorCost) }) : t("btn_all_known")}</span></button>
    </div>
  </aside>`;

  p.innerHTML = `
    ${stageHeader(t("h_market"), surgeChip)}
    <div class="stage-body">
      <div class="board-3x2">${offerCards.join("")}${deskCard}</div>
    </div>
  `;
}

function renderWorkerMgmt(p) {
  const ob = getPendingObligations();
  const crew = [...game.weavers, ...game.masterWeavers, ...game.sachetMakers];
  const assigned = crew.filter((w) => w.task);
  const projected = {};
  for (const w of assigned)
    projected[w.task] = (projected[w.task] || 0) + artisanOutput(w);
  const projChips = Object.entries(projected)
    .map(
      ([k, n]) =>
        `<span class="chip chip-jade">${t("at_dock_chip", { good: tGoodShort(k), n })}</span>`,
    )
    .join("");
  const rightHtml = `${projChips}<span class="chip">${t("arrives_at_dock")}</span><span class="chip chip-gilt tnum">${t("wages_chip", { gold: tGold(ob.wages) })}</span>`;

  const guilds = [
    {
      icon: "crew_weaver",
      title: t("guild_weaver"),
      type: "weaver",
      hire: t("hire_weaver"),
      list: game.weavers,
      tasks: WORKER_TASKS.weaver,
    },
    {
      icon: "crew_master",
      title: t("guild_master"),
      type: "master",
      hire: t("hire_master"),
      list: game.masterWeavers,
      tasks: WORKER_TASKS.master,
    },
    {
      icon: "crew_sachet",
      title: t("guild_sachet"),
      type: "sachet_maker",
      hire: t("hire_sachet"),
      list: game.sachetMakers,
      tasks: WORKER_TASKS.sachet_maker,
    },
  ];
  const zh = isZh();
  const colsHtml = guilds
    .map((g) => {
      const wage = getWorkerWage(g.type);
      const nextIdle = g.list.find((w) => !w.task);
      const hasIdle = !!nextIdle;
      const yieldAmt = artisanOutput(nextIdle || { isSkilled: false });
      const afterHire = game.money - ob.total - wage;
      return `<article class="guild-col card">
      <div class="guild-head">
        ${gameIcon(g.icon, "art-lg")}
        <div class="guild-head-copy">
          <h3>${g.title}</h3>
          <span>${t("wage_at_dock", { gold: tGold(wage) })}</span>
        </div>
        <span class="chip">${t("hired_count", { n: g.list.length })}</span>
      </div>
      <div class="guild-tasks">
        ${g.tasks
          .map((taskKey) => {
            const mats = Object.entries(RECIPES[taskKey].materials);
            const canCraft =
              hasIdle && mats.every(([m, n]) => (game.inventory[m] || 0) >= n);
            return `<button type="button" class="task-btn" data-focus-key="assign-${g.type}-${taskKey}" onclick="assignTask('${g.type}','${taskKey}')" ${canCraft ? "" : "disabled"}>
            <strong>${t("craft_good", { good: tGoodShort(taskKey) })} <span class="task-yield">${t("craft_yield", { n: yieldAmt })}</span></strong>
            <small>${mats.map(([m, n]) => `${tGoodShort(m)} ${game.inventory[m] || 0}/${n}`).join(" · ")}</small>
          </button>`;
          })
          .join("")}
      </div>
      <div class="guild-roster">
        ${
          g.list.length
            ? g.list
                .map(
                  (w, i) => `<div class="worker-row">
              <strong>${zh ? `${i + 1}号` : `#${i + 1}`}</strong>
              ${w.isSkilled ? uiIcon("star", "") : ""}
              <span class="worker-status${w.task ? "" : " is-idle"}">${w.task ? tGoodShort(w.task) : t("worker_idle")}</span>
              ${!w.task ? `<button type="button" class="btn btn-ghost btn-sm worker-fire-btn" onclick="fireWorker('${g.type}',${i})">${t("btn_release")}</button>` : ""}
            </div>`,
                )
                .join("")
            : `<p class="roster-empty">${t("no_artisans_yet", { guild: zh ? g.title : g.title.toLowerCase() })}</p>`
        }
      </div>
      <div class="guild-foot">
        <button type="button" class="btn btn-brass btn-sm btn-block" data-focus-key="hire-${g.type}" onclick="hireWorker('${g.type}')">${g.hire} · ${tGold(wage)}</button>
        <span class="hire-reserve${afterHire < 0 ? " is-neg" : ""}">${t("after_hire", { left: remainingGold(afterHire) })}</span>
      </div>
    </article>`;
    })
    .join("");

  p.innerHTML = `
    ${stageHeader(t("h_artisans"), rightHtml)}
    <div class="stage-body">
      <div class="workshop-3x1">${colsHtml}</div>
    </div>
  `;
}

function renderEvent(p) {
  const out = game.eventOutcome;
  const rawEv =
    game.currentEvent ||
    (out ? EVENTS.find((e) => e.id === out.eventId) : null);
  if (!rawEv && !out) return;
  const ev = rawEv ? tEvent(rawEv) : null;
  const storyId = out ? out.eventId : ev.id;
  const storyTitle = ev ? ev.title : out.title;
  const outMsg = out ? tEventOutcomeText(out.outcomeMeta || out.outcome) : "";
  const storyText = ev ? ev.text : outMsg;
  const choiceLabel =
    out && ev && typeof out.choiceIdx === "number" && ev.choices[out.choiceIdx]
      ? ev.choices[out.choiceIdx].label
      : out
        ? out.choiceLabel
        : "";
  const laneName = game.selectedLane
    ? tLane(game.selectedLane).name
    : t("open_water");
  const rightPane = out
    ? `<article class="event-outcome-card card" aria-live="polite">
        <div class="event-outcome-top">
          <span class="chip chip-jade">${uiIcon("check")} ${t("outcome_resolved")}</span>
          <h2>${escapeHtml(choiceLabel)}</h2>
          <p class="event-outcome-msg">${escapeHtml(outMsg)}</p>
        </div>
        <div class="event-outcome-deltas">
          <span class="section-label">${t("changes_fleet")}</span>
          <div class="event-tag-row">
            ${out.deltas.map((d) => `<span class="event-tag is-${d.tone}">${d.icon ? gameIcon(d.icon, "art-xs") : ""}<span>${escapeHtml(tEventDeltaText(d))}</span></span>`).join("")}
          </div>
        </div>
        <div class="event-outcome-foot">
          <span class="event-next-hint">${uiIcon("arrowRight")}<span>${t("next_up_orders")}</span></span>
        </div>
      </article>`
    : `<div class="event-choices" role="group" aria-label="${t("aria_encounter_choices")}">
        ${ev.choices
          .map((ch, i) => {
            const ok = !ch.condition || ch.condition();
            const tagsHtml = (ch.tags || []).length
              ? `<div class="event-tag-row">${ch.tags.map((tg) => `<span class="event-tag is-${tg.tone}">${escapeHtml(tg.text)}</span>`).join("")}</div>`
              : "";
            return `<button type="button" class="event-opt" data-focus-key="event-opt-${i}" onclick="resolveEventChoice(${i})" ${!ok ? "disabled" : ""}>
            <span class="event-opt-main">
              <span class="event-opt-label">${ch.label}</span>
              ${tagsHtml}
              <span class="event-opt-detail">${ch.detail}</span>
            </span>
            <span class="event-opt-cta">${ok ? t("btn_choose") : t("btn_locked")}</span>
          </button>`;
          })
          .join("")}
      </div>`;

  p.innerHTML = `
    ${stageHeader(t(out ? "h_event_out" : "h_event"))}
    <div class="stage-body">
      <div class="event-rect">
        <article class="event-story slate-card">
          <span class="chip chip-dark is-gold">${laneName}</span>
          <div class="event-story-center">
            <div class="event-art-frame">${gameIcon(storyId, "art-xl")}</div>
            <h2 class="event-title">${storyTitle}</h2>
            <p class="event-text">${storyText}</p>
          </div>
          <div class="event-status-bar">
            <span>${t("hud_gold")} <b>${tGold(game.money)}</b></span>
            <span>${t("stat_cargo")} <b>${cargoCount()}</b></span>
            <span>${t("stat_hull")} <b>${tLevel(game.shipLevel)}</b></span>
          </div>
        </article>
        ${rightPane}
      </div>
    </div>
  `;
}

function renderOrders(p) {
  const sorted = [...game.customerCards].sort((a, b) => {
    const rank = (o) =>
      game.completedOrders.has(o.id) ? 2 : orderCanFulfill(o) ? 0 : 1;
    return rank(a) - rank(b);
  });
  const readyOrders = sorted.filter((o) => orderCanFulfill(o));
  let readyProfit = 0;
  let bestMask = 0;
  const readyPool = readyOrders.slice(0, 5);
  for (let mask = 1; mask < 1 << readyPool.length; mask++) {
    const need = {};
    let total = 0;
    let feasible = true;
    for (let i = 0; i < readyPool.length; i++) {
      if (!(mask & (1 << i))) continue;
      const order = readyPool[i];
      const profit = getOrderPreview(order).netProfit;
      if (profit <= 0) {
        feasible = false;
        break;
      }
      total += profit;
      for (const r of order.resources) {
        need[r.type] = (need[r.type] || 0) + r.required;
        if ((game.inventory[r.type] || 0) < need[r.type]) {
          feasible = false;
          break;
        }
      }
      if (!feasible) break;
    }
    if (feasible && total > readyProfit) {
      readyProfit = total;
      bestMask = mask;
    }
  }
  const plan = readyPool.filter((o, i) => bestMask & (1 << i));
  const dock = dockProjection();
  const reserved = new Set(plan.flatMap((o) => o.resources.map((r) => r.type)));

  const orderCards = sorted.slice(0, 5).map((o) => {
    const completed = game.completedOrders.has(o.id);
    const canComplete = orderCanFulfill(o);
    const prev = getOrderPreview(o);
    const preferred = plan.includes(o);
    const conflict =
      canComplete &&
      !preferred &&
      prev.netProfit > 0 &&
      o.resources.some((r) => reserved.has(r.type));
    const goodsList = o.resources.map((r) => r.type).join(",");

    const manifestInner =
      o.resources.length === 1
        ? (() => {
            const r = o.resources[0];
            const have = game.inventory[r.type] || 0;
            const met = have >= r.required;
            const pct = Math.min(
              100,
              Math.round((have / Math.max(1, r.required)) * 100),
            );
            return `<div class="manifest-single">
            <div class="manifest-badge">${gameIcon(r.type, "art-lg")}</div>
            <div class="manifest-single-info">
              <div class="manifest-single-top">
                <span class="manifest-name">${tGoodShort(r.type)}</span>
                <span class="qty-pill">×${r.required}</span>
              </div>
              <span class="manifest-sub ${met ? "is-met" : "is-missing"}">${met ? t("in_hold_ready", { have }) : t("need_more", { n: r.required - have })}</span>
              <div class="fill-track"><div class="fill-bar${met ? " is-met" : ""}" style="width:${pct}%"></div></div>
            </div>
          </div>`;
          })()
        : `<div class="line-list">${o.resources
            .map((r) => {
              const have = game.inventory[r.type] || 0;
              const met = have >= r.required;
              return `<div class="line-row ${met ? "is-met" : "is-missing"}">
            <span class="line-left">${gameIcon(r.type, "art-sm")}<span>${tGoodShort(r.type)} <span class="line-qty">×${r.required}</span></span></span>
            <span class="line-right">${met ? `${uiIcon("check")}${have}` : t("need_short", { n: r.required - have })}</span>
          </div>`;
            })
            .join("")}</div>`;

    const stateTag = completed
      ? ""
      : preferred
        ? `<span class="order-state-tag">${uiIcon("check")} ${t("tag_best_payout")}</span>`
        : conflict
          ? `<span class="order-state-tag">${t("tag_shares_cargo")}</span>`
          : "";

    const stamped =
      window._lastStamp &&
      window._lastStamp.kind === "order" &&
      window._lastStamp.id === o.id &&
      Date.now() - window._lastStamp.at < 450;
    return `<article data-order-id="${o.id}" data-goods="${goodsList}" class="slot-card order-card${preferred ? " is-recommended" : ""}${completed ? " is-done" : canComplete ? " is-ready" : ""}${o.isElite ? " is-elite" : ""}${stamped ? " is-stamped" : ""}">
      <div class="slot-head">
        ${portTitle("mapPin", tPortShort(o.demandPort))}
        <div class="slot-tools">
          ${o.isElite ? `<span class="chip chip-gilt">${uiIcon("trophy")} ${t("chip_elite")}</span>` : ""}
          ${o.isSurge ? `<span class="chip chip-danger">+25%</span>` : ""}
          ${o.isIntel ? `<span class="chip chip-jade">${uiIcon("sparkle")} ${t("chip_rumor")}</span>` : ""}
        </div>
      </div>
      <div class="manifest-body">
        ${manifestInner}
        <div class="order-meta-line">
          <span>${t("lbl_reward")} <b>${tGold(prev.reward)}</b></span>
          <span>${t("lbl_freight")} <b class="${prev.transport > 0 ? "is-neg" : ""}">${prev.transport > 0 ? `-${tGold(prev.transport)}` : tGold(0)}</b></span>
          ${prev.totalVat > 0 ? `<span>${t("lbl_vat")} <b class="is-neg">-${tGold(prev.totalVat)}</b></span>` : ""}
          ${stateTag}
        </div>
      </div>
      <div class="slot-foot-bar">
        <div class="slot-price-col">
          <div class="order-payout-row">
            <span class="slot-total tnum ${netGoldTone(prev.netProfit)}">${tSignedGold(prev.netProfit)}</span>
            <span class="order-rep-pill tnum" title="${t("rep_pill_tip")}">+${tRep(prev.repGain)}${prev.grantsRelic ? t("order_relic_suffix") : ""}</span>
          </div>
          <button type="button" class="text-link" data-focus-key="order-breakdown-${o.id}" onclick="showOrderDetailModal(${o.id})">${uiIcon("info")}<span>${t("btn_breakdown")}</span></button>
        </div>
        ${
          completed
            ? `<span class="btn btn-done btn-sm">${uiIcon("check")}<span>${t("btn_shipped")}</span></span>`
            : `<button type="button" class="btn ${preferred ? "btn-primary" : "btn-secondary"} btn-sm" data-focus-key="order-complete-${o.id}" onclick="completeOrder(game.customerCards[${o.id}])" ${!canComplete ? "disabled" : ""}>${canComplete ? (o.isElite ? t("btn_claim_elite") : t("btn_ship_order")) : t("btn_missing")}</button>`
        }
      </div>
    </article>`;
  });

  const summaryTile = `<aside class="desk-slot slate-card" aria-label="${t("aria_manifest_summary")}">
    <div class="desk-slot-head">
      <h3>${t("manifest_summary")}</h3>
      <span class="chip chip-dark is-jade">${t("shipped_count", { n: game.orderCount })}</span>
    </div>
    <div class="desk-body">
      <div class="desk-kpi-stack">
        <div class="desk-kpi"><span>${t("kpi_best_set")}</span><strong class="${readyProfit > 0 ? "is-pos" : ""}">${plan.length ? `${plan.length} · ${tSignedGold(readyProfit)}` : t("kpi_none_ready")}</strong></div>
        <div class="desk-kpi"><span>${t("kpi_at_dock")}</span><strong class="${dock.shortage ? "is-neg" : ""}">${dock.shortage ? t("kpi_short", { gold: tGold(dock.shortage) }) : t("kpi_left", { gold: tGold(dock.after) })}</strong></div>
        <div class="desk-kpi"><span>${t("kpi_after_ship")}</span><strong class="is-gilt">${remainingGold(dock.after + readyProfit)}</strong></div>
      </div>
    </div>
    <p class="desk-note">${t("orders_foot_note", { wages: tGold(dock.wages), maint: tGold(dock.maint), n: readyOrders.length })}</p>
  </aside>`;

  p.innerHTML = `
    ${stageHeader(t("h_orders"))}
    <div class="stage-body">
      <div class="board-3x2">${orderCards.join("")}${summaryTile}</div>
    </div>
  `;
}

function renderMaintenance(p) {
  const { wages, maint, after, shortage } = dockProjection();
  const upkeepShown = game.maintenancePaid ? getEffectiveMaintCost() : maint;
  const tax = calcIncomeTax(game.roundRevenue - game.roundCosts - maint);
  const ship = tShip(
    SHIP_TYPES.find((s) => s.id === game.shipTypeId) || SHIP_TYPES[0],
  );
  const receipt = Object.entries(game.dockDelivery || {})
    .map(
      ([type, qty]) =>
        `<span class="delivery-chip">${gameIcon(type, "art-xs")} ${tGoodShort(type)} ×${qty}</span>`,
    )
    .join("");
  p.innerHTML = `
    ${stageHeader(t("h_maint"))}
    <div class="stage-body">
      <div class="dock-rect">
        <section class="dock-left-plate slate-card">
          <div class="dock-left-hero">
            <div class="ship-hero-medallion">${gameIcon(ship.id, "art-xl")}</div>
            <div>
              <span class="chip chip-dark is-gold">${t("voyage_n", { n: game.currentRound })} · ${ship.name}</span>
              <h2>${shortage ? t("dock_short_title") : game.maintenancePaid ? t("dock_settled_title") : t("dock_arrived_title")}</h2>
            </div>
          </div>
          <div class="dock-delivery-block">
            <span class="section-label">${t("dock_deliveries")}</span>
            <div class="dock-deliveries">${receipt || `<span class="modal-footnote">${t("dock_no_deliveries")}</span>`}</div>
          </div>
          <div class="dock-voyage-stats">
            <div><span>${t("dock_orders_shipped")}</span><strong>${game.orderCount}</strong></div>
            <div><span>${t("dock_revenue")}</span><strong class="is-pos">${tGold(game.roundRevenue)}</strong></div>
            <div><span>${t("dock_costs")}</span><strong>${tGold(game.roundCosts)}</strong></div>
          </div>
        </section>
        <section class="dock-right-ledger card" aria-label="${t("aria_dock_upkeep")}">
          <div>
            <h3>${t("dock_receipt")}</h3>
            <dl class="account-lines" style="margin-top:10px">
              <div><dt>${t(wages ? "dock_wages_due" : "dock_wages_paid")}</dt><dd>${wages ? `-${tGold(wages)}` : tGold(game.workerWages)}</dd></div>
              <div><dt>${t("dock_gold_hand")}</dt><dd>${tGold(game.money)}</dd></div>
              <div><dt>${game.maintenancePaid ? t("dock_maint_paid") : t("dock_maint_due")}</dt><dd>${upkeepShown ? `-${tGold(upkeepShown)}` : tGold(0)}</dd></div>
              <div class="balance-line${shortage ? " is-neg" : ""}"><dt>${shortage ? t("dock_shortfall") : t("dock_left_yard")}</dt><dd>${tGold(Math.abs(after))}</dd></div>
            </dl>
          </div>
          <p class="dock-note">${shortage ? t(isMpActive() ? "dock_short_note_mp" : "dock_short_note") : t("dock_tax_note", { tax: tGold(tax) })}</p>
        </section>
      </div>
    </div>
  `;
}

function renderShipyard(p) {
  const canUpgrade = game.shipLevel < 3;
  const upgCost = canUpgrade
    ? game.shipUpgradeCost[game.shipLevel] + game.shipUpgradePenalty
    : 0;
  const affordable = canUpgrade && game.money >= upgCost;
  const maxSlots = getMaxModuleSlots();
  const slotsFull = maxSlots > 0 && game.equippedModules.length >= maxSlots;
  const canDraft = maxSlots > 0;
  const ship = tShip(
    SHIP_TYPES.find((s) => s.id === game.shipTypeId) || SHIP_TYPES[0],
  );
  const estTax = getPendingObligations().tax;
  const postUpgTax = affordable
    ? calcIncomeTax(game.roundRevenue - game.roundCosts - upgCost)
    : 0;
  const extraSlots = game.shipTypeId === "treasure_carrack" ? 1 : 0;
  const totalBays = Math.max(3, maxSlots);
  const bayRows = [];
  for (let i = 0; i < totalBays; i++) {
    const m = game.equippedModules[i];
    const num = `0${i + 1}`;
    if (m) {
      const lm = tModule(m);
      bayRows.push(
        `<div class="installed-row"><span class="bay-idx">${num}</span>${gameIcon(m.id, "art-md")}<div class="installed-copy"><strong>${lm.name}</strong><span>${lm.desc}</span></div></div>`,
      );
    } else if (i < maxSlots) {
      bayRows.push(
        `<div class="installed-row is-empty"><span class="bay-idx">${num}</span><div class="installed-copy"><strong>${t("open_bay")}</strong><span>${t("open_bay_sub")}</span></div></div>`,
      );
    } else {
      const needLv = Math.max(1, Math.min(3, i + 1 - extraSlots));
      bayRows.push(
        `<div class="installed-row is-locked-bay"><span class="bay-idx">${num}</span><div class="installed-copy"><strong>${t("locked_bay")}</strong><span>${t("locked_bay_sub", { lv: needLv })}</span></div></div>`,
      );
    }
  }
  const baneStrip = game.banes.length
    ? `<div class="bane-strip"><span>${t(game.banes.length === 1 ? "active_bane_one" : "active_bane_many", { cost: tGold(BANE_CLEANSE_COST) })}</span><div class="bane-actions">${game.banes
        .map((id) => {
          const lb = tBane(id);
          return `<button type="button" class="btn btn-risk-outline btn-sm" onclick="cleanseBane('${id}')">${gameIcon(id, "art-xs")}<span>${t("btn_cleanse", { name: lb.name })}</span></button>`;
        })
        .join("")}</div></div>`
    : "";

  p.innerHTML = `
    ${stageHeader(t("h_shipyard"), `<button type="button" class="chip chip-gilt chip-btn tnum" onclick="showGlossaryModal('tax')" title="${t("tax_tip")}">${t("est_income_tax", { tax: tGold(estTax) })}</button>`)}
    <div class="stage-body">
      ${baneStrip}
      <div class="shipyard-rect">
        <div class="yard-left">
          <section class="ship-hero slate-card">
            <div class="ship-hero-left">
              <div class="ship-hero-medallion">${gameIcon(ship.id, "art-xl")}</div>
              <div>
                <div class="ship-hero-name">${ship.name}</div>
                <div class="ship-hero-meta">${t("hull_of_3", { lv: game.shipLevel, effect: ship.effectLabel })}</div>
                <div class="level-pips" aria-label="${tHullLevel(game.shipLevel)}">${[0, 1, 2].map((i) => `<span class="level-pip${i < game.shipLevel ? " is-on" : ""}"></span>`).join("")}</div>
              </div>
            </div>
            <span class="chip chip-dark ${maxSlots > 0 ? "is-jade" : ""}">${maxSlots > 0 ? t("bays_fitted", { used: game.equippedModules.length, max: maxSlots }) : t("bays_locked")}</span>
          </section>
          <article class="yard-installed card">
            <div class="installed-head">
              <h3>${t("module_bays")}</h3>
              <span>${t(maxSlots === 1 ? "bays_in_use_one" : "bays_in_use_many", { used: game.equippedModules.length, max: maxSlots })}</span>
            </div>
            <div class="installed-grid" style="--bays:${totalBays}">${bayRows.join("")}</div>
          </article>
        </div>
        <div class="yard-right">
          <article class="yard-action-card card">
            <div>
              <span class="section-label">${t("yard_upgrade_lbl")}</span>
              <h3>${canUpgrade ? t("yard_upgrade_h", { lv: game.shipLevel + 1 }) : t("yard_upgrade_max_h")}</h3>
              <p>${canUpgrade ? t("yard_upgrade_p") : t("yard_upgrade_max_p")}</p>
            </div>
            <div>
              <div class="yard-forecast">
                <span>${t("yard_carry", { gold: tGold(Math.max(0, game.money - estTax)) })}</span>
                ${affordable ? `<span>${t("yard_after_upg", { gold: tGold(Math.max(0, game.money - upgCost - postUpgTax)) })}</span>` : ""}
              </div>
              ${
                canUpgrade
                  ? `<button type="button" class="btn ${affordable ? "btn-upgrade" : "btn-secondary"} btn-block" data-focus-key="ship-upgrade" onclick="upgradeShip()" ${!affordable && !isMpActive() ? "disabled" : ""}>${affordable ? t("btn_upgrade_ship", { gold: tGold(upgCost) }) : t("need_gold", { gold: tGold(upgCost) })}</button>`
                  : `<span class="btn btn-done btn-block">${uiIcon("check")}<span>${t("btn_max_hull")}</span></span>`
              }
            </div>
          </article>
          <article class="yard-action-card card">
            <div>
              <div class="yard-label-row">
                <span class="section-label">${t("yard_mod_lbl")}</span>
                ${canDraft ? `<span class="chip chip-jade">${t("chip_free_0g")}</span>` : ""}
              </div>
              <h3>${slotsFull ? t("yard_mod_swap_h") : canDraft ? t("yard_mod_free_h") : t("bays_locked")}</h3>
              <p>${slotsFull ? t("yard_mod_swap_p") : canDraft ? t("yard_mod_free_p") : t("yard_mod_lock_p")}</p>
            </div>
            <button type="button" class="btn btn-upgrade btn-block" data-focus-key="ship-draft" onclick="startModuleDrafting()" ${!canDraft ? "disabled" : ""}>${!canDraft ? t("btn_upgrade_first") : slotsFull ? t("btn_draft_swap") : t("btn_draft_free")}</button>
          </article>
        </div>
      </div>
    </div>
  `;
}

function renderModuleDraft(p) {
  const choices = game._draftChoices || [];
  const selIdx =
    typeof _draftSelection.module === "number" &&
    choices[_draftSelection.module]
      ? _draftSelection.module
      : 0;
  const canChange = !game.moduleRerollUsed;
  const isSwap = getMaxModuleSlots() - game.equippedModules.length <= 0;
  const romans = isZh() ? ["一", "二", "三"] : ["I", "II", "III"];
  const right = `<button type="button" class="btn btn-ghost btn-sm" data-focus-key="module-back" onclick="game.phase=4;render()">${uiIcon("arrowLeft")}<span>${t("btn_back")}</span></button><button type="button" class="btn btn-brass btn-sm" data-focus-key="module-reroll" onclick="changeModuleBatch()" ${!canChange ? "disabled" : ""}>${uiIcon("refresh")}<span>${canChange ? t("reroll_free") : t("reroll_used")}</span></button>`;
  p.innerHTML = `
    ${stageHeader(isSwap ? t("h_mod_swap_draft") : t("h_mod_draft"), right)}
    <div class="stage-body">
      <div class="draft-grid" role="radiogroup" aria-label="${t("aria_ship_modules")}">
        ${choices
          .map((raw, i) => {
            const m = tModule(raw);
            const active = i === selIdx;
            const fit = getModuleFit(raw);
            return `<button type="button" class="draft-card${active ? " is-selected" : ""}" role="radio" aria-checked="${active}" data-focus-key="draft-module-${i}" onclick="pickDraft('module',${i})">
            <div class="draft-head">
              <span class="draft-num">${romans[i] || i + 1}</span>
              <span class="chip">${isSwap ? t("chip_perm_swap") : t("chip_perm_bay")}</span>
              <span class="draft-radio">${uiIcon("check")}</span>
            </div>
            <div class="draft-art-plate">${gameIcon(m.id, "art-xl")}</div>
            <div class="draft-title-block">
              <span class="draft-title">${m.name}</span>
              <span class="fit-pill is-${fit.tone}">${fit.label}</span>
            </div>
            <div class="draft-body-wrap">
              <ul class="effect-list">
                <li class="effect-item"><span class="effect-dot"></span><span><strong>${t("lbl_gain")}</strong> ${m.gain || m.desc}</span></li>
                ${
                  m.tradeoff
                    ? `<li class="effect-item is-con"><span class="effect-dot"></span><span><strong>${t("lbl_tradeoff")}</strong> ${m.tradeoff}</span></li>`
                    : `<li class="effect-item is-note"><span class="effect-dot"></span><span>${t("mod_no_downside")}</span></li>`
                }
              </ul>
            </div>
            <div class="draft-state-bar">${active ? t("mod_selected") : t("mod_select")}</div>
          </button>`;
          })
          .join("")}
      </div>
    </div>
  `;
}

function renderModuleSwap(p) {
  const rawNew = game._newModule;
  if (!rawNew) {
    renderModuleDraft(p);
    return;
  }
  const newMod = tModule(rawNew);
  p.innerHTML = `
    ${stageHeader(t("h_mod_swap", { name: newMod.name }), `<button type="button" class="btn btn-ghost btn-sm" onclick="game.phase='module_draft';render()">${uiIcon("arrowLeft")}<span>${t("btn_back")}</span></button>`)}
    <div class="stage-body">
      <div class="swap-incoming slate-card">
        ${gameIcon(newMod.id, "art-md")}
        <div>
          <span class="section-label">${t("swap_incoming")}</span>
          <strong>${newMod.name}</strong>
          <p class="item-desc">${newMod.desc}</p>
        </div>
      </div>
      <p class="swap-alert">${t("swap_alert")}</p>
      <div class="swap-grid">
        ${game.equippedModules
          .map((raw, i) => {
            const m = tModule(raw);
            return `<article class="swap-card card">
          ${gameIcon(m.id, "art-xl")}
          <div class="swap-card-title">${t("swap_remove", { name: m.name })}</div>
          <p class="draft-desc">${m.desc}</p>
          <button type="button" class="btn btn-danger btn-sm btn-block" aria-label="${t("replace_mod_aria", { old: m.name, next: newMod.name })}" onclick="confirmModuleSwap(${i})">${t("btn_replace")}</button>
        </article>`;
          })
          .join("")}
      </div>
    </div>
  `;
}

function renderWatchBoard(p) {
  const m = PM.match;
  const stageKeys = {
    sea_lane: "task_sea_lane",
    boon: "task_boon",
    cargo: "task_market",
    artisans: "task_artisans",
    orders: "task_orders",
    maintenance: "task_settlement",
    shipyard: "task_shipyard",
  };
  p.innerHTML = `
    <div class="watch-wrap">
      <section class="watch-card card">
        <header class="watch-head">
          <div>
            <p class="stage-eyebrow">${t("watch_eyebrow", { cur: m.round, max: m.max_rounds, stage: t(stageKeys[m.phase]) })}</p>
            <h1 class="stage-title">${t("watch_title")}</h1>
          </div>
          <button type="button" class="btn btn-secondary" data-focus-key="watch-leave" onclick="pmLeaveMatch()">${t("menu_leave_match")}</button>
        </header>
        <div class="watch-body">
          <div data-mp-live="rows" class="mp-live-list">${buildMpStandingsRowsHTML()}</div>
          <div data-mp-live="loans">${buildLoansHTML()}</div>
        </div>
      </section>
    </div>
  `;
}

function watchMatch() {
  PM.watching = true;
  render();
}

function renderBankruptcy(p) {
  const info = getRankInfo();
  const mp = isMpActive();
  if (mp && PM.watching) {
    renderWatchBoard(p);
    return;
  }
  const roundsCleared = Math.max(0, game.currentRound - 1);
  const lossText = tLossReason(game.lossReasonMeta || game.lossReason);
  const actions = mp
    ? `<button type="button" class="btn btn-primary btn-lg" onclick="watchMatch()"><span>${t("btn_watch_match")}</span>${uiIcon("arrowRight")}</button>
       <button type="button" class="btn btn-secondary btn-lg" onclick="pmLeaveMatch()">${t("menu_leave_match")}</button>`
    : `<button type="button" class="btn btn-primary btn-lg" onclick="restartGameNow()"><span>${t("btn_start_new_run")}</span>${uiIcon("arrowRight")}</button>
       <button type="button" class="btn btn-secondary btn-lg" onclick="showTips()">${t("btn_strategy_tips")}</button>`;
  p.innerHTML = `
    <div class="result-wrap">
      <section class="result-card card">
        ${gameIcon("bankrupt", "art-2xl")}
        <span class="chip chip-danger">${mp ? t("bankrupt_chip_mp") : t("bankrupt_chip_sp")}</span>
        <h1 class="stage-title">${t("res_title_bankrupt")}</h1>
        <p class="event-text">${mp ? t("bankrupt_mp_p") : t("bankrupt_sp_p")}</p>
        ${lossText ? `<p class="loss-reason">${escapeHtml(lossText)}</p>` : ""}
        <div class="result-stats">
          <div class="result-stat"><span>${t("stat_voyages")}</span><strong>${roundsCleared}/${game.maxRounds}</strong></div>
          <div class="result-stat"><span>${t("hud_reputation")}</span><strong>${game.score}</strong></div>
          <div class="result-stat"><span>${t("stat_relics")}</span><strong>${game.relics.length}</strong></div>
          ${mp ? "" : `<div class="result-stat"><span>${t("stat_rank")}</span><strong>${info.rank}</strong></div>`}
        </div>
        ${
          mp
            ? ""
            : `<div class="result-rank">
          <div class="rank-row"><span>${t("rank_progress", { rank: info.rank })}</span><span>${t("xp_of", { cur: info.totalXp, next: info.nextFloor })}</span></div>
          <div class="progress-track"><div class="progress-fill" style="width:${info.pct}%"></div></div>
        </div>`
        }
        <div class="result-actions">${actions}</div>
      </section>
    </div>
  `;
}

function renderEndgame(p) {
  let rating = t("rating_novice");
  if (game.score >= 350) rating = t("rating_sovereign");
  else if (game.score >= 220) rating = t("rating_tycoon");
  else if (game.score >= 120) rating = t("rating_accomplished");
  const info = getRankInfo();
  p.innerHTML = `
    <div class="result-wrap">
      <section class="result-card card">
        ${gameIcon("first_win", "art-2xl")}
        <span class="chip chip-gilt">${rating}</span>
        <h1 class="stage-title">${t("endgame_title")}</h1>
        <p class="event-text">${t("endgame_p", { max: game.maxRounds })}</p>
        ${voyageReceipt()}
        <div class="result-stats">
          <div class="result-stat"><span>${t("hud_reputation")}</span><strong>${game.score}</strong></div>
          <div class="result-stat"><span>${t("hud_gold")}</span><strong>${tGold(game.money)}</strong></div>
          <div class="result-stat"><span>${t("stat_relics")}</span><strong>${game.relics.length}</strong></div>
          <div class="result-stat"><span>${t("stat_rank")}</span><strong>${info.rank}</strong></div>
        </div>
        <div class="result-rank">
          <div class="rank-row"><span>${t("rank_progress", { rank: info.rank })}</span><span>${t("xp_of", { cur: info.totalXp, next: info.nextFloor })}</span></div>
          <div class="progress-track"><div class="progress-fill" style="width:${info.pct}%"></div></div>
        </div>
        <div class="result-actions">
          <button type="button" class="btn btn-primary btn-lg" onclick="restartGameNow()"><span>${t("endgame_sail_again")}</span>${uiIcon("arrowRight")}</button>
          <button type="button" class="btn btn-secondary btn-lg" onclick="showAchievementsModal()">${t("hub_trophies")}</button>
        </div>
      </section>
    </div>
  `;
}
