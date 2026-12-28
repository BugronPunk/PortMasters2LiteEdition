"use strict";

function getStageGuide() {
  switch (game.phase) {
    case "sea_lane": return "Sets the winds, fees, and risks for this leg.";
    case 5: return `Pairs with ${game.selectedLane?.name || "your route"} until you reach port.`;
    case 1: return "Stock your hold before the fleet sails for market.";
    case "worker_mgmt": return "Materials leave the hold now; crafted goods arrive at dock.";
    case "event": return "One choice on the open water. Choose your course.";
    case 2: return "Deliver ready orders before the tide turns for dock.";
    case 3: return game.maintenancePaid ? "Harbor dues are settled." : "Review this voyage’s harbor dues before paying.";
    case 4: return game.currentRound >= game.maxRounds
      ? "Final refit before closing the ledger and tallying tax."
      : "Invest in the vessel or carry gold into the next voyage.";
    case "module_draft": return "Every module brings a lasting strength or tradeoff.";
    case "module_swap": return "Choose which installed module to replace.";
    default: return "";
  }
}

function getStageEmblemKey() {
  switch (game.phase) {
    case "sea_lane": return game.selectedLane?.id || "tradewind";
    case 5: return game.currentBoonChoices?.[0]?.id || "golden_manifest";
    case 1: return game.surgeItem || "Silk";
    case "worker_mgmt": return "crew_master";
    case "event": return game.currentEvent?.id || "floating_wreck";
    case 2: return "golden_manifest";
    case 3: return game.shipTypeId || "merchant_junk";
    case 4: return game.shipTypeId || "merchant_junk";
    case "module_draft": return "artisans_workshop";
    case "module_swap": return game._newModule?.id || "artisans_workshop";
    default: return "fleet_commander";
  }
}

function stageHeader(title, rightHtml = "") {
  const idx = getStageIndex();
  const stageName = idx >= 0 ? STAGES[idx].label : "Voyage";
  const overline = `Voyage ${game.currentRound} of ${game.maxRounds} · Step ${Math.max(1, idx + 1)} of ${STAGES.length} · ${stageName}`;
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
        <button type="button" class="tip-btn" onclick="showTipModal()" title="First Mate notes" aria-label="First Mate notes">${uiIcon("lightbulb")}<span>Guide</span></button>
      </div>
    </header>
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
function phaseAnnouncement() {
  const lead = `Voyage ${game.currentRound} of ${game.maxRounds}.`;
  if (PM.mpResult) return "Match complete. Review the standings.";
  if (game.phase === 0) {
    if (PM.hubTab === "multi") return "Chart Room. Multiplayer.";
    if (PM.hubTab === "history") return "Chart Room. Match archive.";
    return "Chart Room. Solo setup.";
  }
  if (game.phase === "sea_lane")
    return `${lead} Step 1 of 4, Route. Choose a sea lane.`;
  if (game.phase === 5)
    return `${lead} Step 1 of 4, Route. Pick a voyage boon.`;
  if (game.phase === 1)
    return `${lead} Step 2 of 4, Cargo. Stock your cargo hold.`;
  if (game.phase === "worker_mgmt")
    return `${lead} Step 2 of 4, Cargo. Craft goods with artisans.`;
  if (game.phase === "event")
    return `${lead} Step 3 of 4, Orders. Maritime encounter.`;
  if (game.phase === 2)
    return `${lead} Step 3 of 4, Orders. Fill port orders.`;
  if (game.phase === 3)
    return `${lead} Step 4 of 4, Dock. Settle voyage costs.`;
  if (game.phase === 4)
    return `${lead} Step 4 of 4, Dock. Prepare your ship.`;
  if (game.phase === "module_draft")
    return `${lead} Step 4 of 4, Dock. Draft a ship module.`;
  if (game.phase === "module_swap")
    return `${lead} Step 4 of 4, Dock. Choose a module to replace.`;
  if (game.phase === "bankruptcy") return "Fleet bankrupt.";
  if (game.phase === "endgame") return "Grand voyage complete.";
  return "";
}
function announcePhase() {
  const el = document.getElementById("phase-status");
  if (!el) return;
  const text = phaseAnnouncement();
  el.textContent = "";
  if (!text) return;
  setTimeout(() => {
    if (document.body.contains(el)) el.textContent = text;
  }, 60);
}
function renderPhase() {
  const p = document.getElementById("phase-panel");
  if (!p) return;
  p.dataset.phase = game.phase;
  const prevFocus = document.activeElement;
  const focusKey =
    prevFocus && prevFocus.dataset ? prevFocus.dataset.focusKey : null;
  const hubKey =
    game.phase === 0 && !PM.mpResult ? PM.hubTab || "solo" : "";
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
  }
  if (
    focusKey &&
    document.activeElement === document.body &&
    !document.querySelector(".modal-card, .ship-drawer")
  ) {
    const candidates = [...p.querySelectorAll("[data-focus-key]")].filter(
      (el) => !el.disabled && el.offsetParent !== null,
    );
    const exact = candidates.find(
      (el) => el.dataset.focusKey === focusKey,
    );
    const prefix = focusKey.split("-")[0] + "-";
    const nextEl =
      exact ||
      candidates.find((el) => el.dataset.focusKey.startsWith(prefix)) ||
      candidates[0];
    if (nextEl) nextEl.focus({ preventScroll: true });
  }
}

function renderWelcome(p) {
  if (PM.mpResult) { renderMpResult(p); return; }
  const rankInfo = getRankInfo();
  const next = getNextUnlock(rankInfo.rank);
  const tab = PM.hubTab || "solo";
  let paneHtml = "";
  if (tab === "solo") paneHtml = buildSoloBuilderHTML();
  else if (tab === "multi") paneHtml = buildMultiLobbyHTML();
  else paneHtml = buildHistoryPaneHTML();

  p.innerHTML = `
    <div class="hub-wrap">
      <section class="hub-shell" aria-label="Harbor Hub">
        <header class="hub-bar card">
          <div class="hub-identity">
            ${captainMedallion(game.selectedCaptainId || "fleet_commander", { rank: rankInfo.rank, size: "md" })}
            <div class="hub-identity-copy">
              <div class="hub-name-line">
                <strong>${escapeHtml(PM.user?.username || "Captain")}</strong>
                <span>Rank ${rankInfo.rank} · ${PM.user?.best_score || 0} best</span>
              </div>
              <div class="hub-xp-line">
                <div class="progress-track"><div class="progress-fill" style="width:${rankInfo.pct}%"></div></div>
                <small>${next ? `Next R${next.rank}` : "All unlocked"}</small>
              </div>
            </div>
          </div>
          <div class="seg-tabs" role="tablist" aria-label="Game mode">
            <button type="button" class="seg-tab${tab === "solo" ? " is-active" : ""}" role="tab" aria-selected="${tab === "solo"}" data-focus-key="hub-tab-solo" onclick="setHubTab('solo')">${uiIcon("ship")}<span>Solo</span></button>
            <button type="button" class="seg-tab${tab === "multi" ? " is-active" : ""}" role="tab" aria-selected="${tab === "multi"}" data-focus-key="hub-tab-multi" onclick="setHubTab('multi')">${uiIcon("users")}<span>Multiplayer</span></button>
            <button type="button" class="seg-tab${tab === "history" ? " is-active" : ""}" role="tab" aria-selected="${tab === "history"}" data-focus-key="hub-tab-history" onclick="setHubTab('history')">${uiIcon("history")}<span>Archive</span></button>
          </div>
          <div class="hub-bar-actions">
            <button type="button" class="btn-lacquer-ghost" onclick="showInstructions()">${uiIcon("book")}<span>Guide</span></button>
            <button type="button" class="btn-lacquer-ghost" onclick="showTutorial(0)">${uiIcon("map")}<span>Tour</span></button>
            <button type="button" class="btn-lacquer-ghost" onclick="showAchievementsModal()">${uiIcon("trophy")}<span>Trophies</span></button>
            <button type="button" class="btn-lacquer-ghost" onclick="pmLogout()">${uiIcon("logout")}<span>Sign out</span></button>
          </div>
        </header>
        <div class="hub-pane" id="hub-right-pane" role="tabpanel">${paneHtml}</div>
      </section>
    </div>
  `;
}

function renderSeaLaneChoice(p) {
  const lanes = game._laneChoices || SEA_LANES.slice(0, 3);
  const selId = _draftSelection.sea_lane && lanes.some((l) => l.id === _draftSelection.sea_lane)
    ? _draftSelection.sea_lane : lanes[0].id;
  const romans = ["I", "II", "III"];
  const fxMap = {
    tradewind: [
      { t: "Standard market prices and order payouts", con: false },
      { t: "Calmer channel with fewer encounters", con: false },
    ],
    monsoon: [
      { t: "Freight fees cut in half on every order", con: false },
      { t: "+5% bonus gold on completed orders", con: false },
      { t: "Rougher seas with frequent encounters", con: true },
    ],
    imperial: [
      { t: "+20% Reputation earned on orders", con: false },
      { t: "+3g imperial tariff on market lots", con: true },
      { t: "Patrolled waters with more encounters", con: true },
    ],
    black_tide: [
      { t: "+20% order gold across all ports", con: false },
      { t: "Crafted goods stock more frequently", con: false },
      { t: "Treacherous waters along the strait", con: true },
    ],
  };
  const surgeChip = game.surgePort
    ? `<span class="chip chip-gilt">${uiIcon("sparkle")} ${game.surgePort.replace(" Port", "")} · ${rawName(game.surgeItem)} +25%</span>`
    : "";
  p.innerHTML = `
    ${stageHeader("Choose a sea lane", surgeChip)}
    <div class="stage-body">
      <div class="draft-grid" role="radiogroup" aria-label="Sea lanes">
        ${lanes.map((l, idx) => {
          const active = l.id === selId;
          const rec = l.id === "tradewind" && game.currentRound === 1;
          const fx = fxMap[l.id] || [];
          return `<button type="button" class="draft-card${active ? " is-selected" : ""}" role="radio" aria-checked="${active}" data-focus-key="draft-lane-${l.id}" onclick="pickDraft('sea_lane','${l.id}')">
            <div class="draft-head">
              <span class="draft-num">${romans[idx] || idx + 1}</span>
              ${rec ? `<span class="chip chip-jade">Suggested</span>` : `<span class="chip">${l.tag}</span>`}
              <span class="draft-radio">${uiIcon("check")}</span>
            </div>
            <div class="draft-art-plate">${gameIcon(l.id, "art-xl")}</div>
            <span class="draft-title">${l.name}</span>
            <div class="draft-body-wrap">
              <ul class="effect-list">${fx.map((x) => `<li class="effect-item${x.con ? " is-con" : ""}"><span class="effect-dot"></span><span>${x.t}</span></li>`).join("")}</ul>
            </div>
            <div class="draft-state-bar">${active ? "Selected course" : "Select this lane"}</div>
          </button>`;
        }).join("")}
      </div>
    </div>
  `;
}

function renderBoonDraft(p) {
  const picks = game.currentBoonChoices || [];
  const selId = _draftSelection.boon && picks.some((b) => b.id === _draftSelection.boon)
    ? _draftSelection.boon : picks[0]?.id;
  const romans = ["I", "II", "III"];
  const freeSpin = hasRelic("lucky_dice") && !game.boonRerollUsed;
  const rerollBtn = `<button type="button" class="btn btn-brass btn-sm" onclick="rerollBoons()">${uiIcon("refresh")}<span>${freeSpin ? "Free reroll" : "Reroll · 5g"}</span></button>`;
  p.innerHTML = `
    ${stageHeader("Pick a voyage boon", rerollBtn)}
    <div class="stage-body">
      <div class="draft-grid" role="radiogroup" aria-label="Voyage boons">
        ${picks.map((b, idx) => {
          const active = b.id === selId;
          return `<button type="button" class="draft-card${active ? " is-selected" : ""}" role="radio" aria-checked="${active}" data-focus-key="draft-boon-${b.id}" onclick="pickDraft('boon','${b.id}')">
            <div class="draft-head">
              <span class="draft-num">${romans[idx] || idx + 1}</span>
              <span class="chip chip-jade">One voyage</span>
              <span class="draft-radio">${uiIcon("check")}</span>
            </div>
            <div class="draft-art-plate">${gameIcon(b.id, "art-xl")}</div>
            <span class="draft-title">${b.name}</span>
            <div class="draft-body-wrap">
              <p class="draft-desc">${b.desc}</p>
            </div>
            <div class="draft-state-bar">${active ? "Chosen favor" : "Select this boon"}</div>
          </button>`;
        }).join("")}
      </div>
    </div>
  `;
}

function renderPurchase(p) {
  const freeRefresh = hasRelic("lucky_dice") && !game.marketRerollUsed;
  const pending = getPendingObligations();
  const rumorCost = getEffectiveIntelCost();
  const surgeChip = game.surgePort
    ? `<span class="chip chip-gilt">${uiIcon("sparkle")} ${game.surgePort.replace(" Port", "")} · ${rawName(game.surgeItem)} +25%</span>`
    : "";
  const activeLane = game.selectedLane;
  const activeBoon = BOONS.find((b) => b.id === game.activeBoonId);

  const offerCards = game.resourceCards.slice(0, 5).map((c) => {
    const finalCost = getCardFinalCost(c);
    const purchased = game.purchasedCards.has(c.id);
    const canAfford = game.money >= finalCost && !purchased;
    const isLocked = game.lockedCard && game.lockedCard.uid === c.uid;
    const dips = canAfford && game.money - finalCost < pending.total;
    const discount = finalCost < c.totalCost;
    const goodsList = c.resources.map((r) => r.type).join(",");
    const demand = game.revealedIntel.filter((clue) => c.resources.some((r) => r.type === clue.item));
    const left = game.money - finalCost - pending.total;

    const manifestInner = c.resources.length === 1
      ? (() => {
          const r = c.resources[0];
          const have = game.inventory[r.type] || 0;
          return `<div class="manifest-single">
            <div class="manifest-badge">${gameIcon(r.type, "art-lg")}</div>
            <div class="manifest-single-info">
              <div class="manifest-single-top">
                <span class="manifest-name">${rawName(r.type)}</span>
                <span class="qty-pill">×${r.quantity}</span>
              </div>
              <span class="manifest-sub">${r.price}g each · ${have} in hold</span>
            </div>
          </div>`;
        })()
      : `<div class="line-list">${c.resources.map((r) => {
          const have = game.inventory[r.type] || 0;
          return `<div class="line-row${purchased ? " is-met" : ""}">
            <span class="line-left">${gameIcon(r.type, "art-sm")}<span>${rawName(r.type)} <span class="line-qty">×${r.quantity}</span></span></span>
            <span class="line-right">${r.price}g · ${have} held</span>
          </div>`;
        }).join("")}</div>`;

    const stamped = window._lastStamp && window._lastStamp.kind === "offer" && window._lastStamp.id === c.id && Date.now() - window._lastStamp.at < 450;
    const btnCls = !canAfford ? "btn-secondary" : dips ? "btn-risk-outline" : "btn-brass";
    return `<article class="slot-card offer-card${purchased ? " is-done" : ""}${stamped ? " is-stamped" : ""}" data-goods="${goodsList}">
      <div class="slot-head">
        ${portTitle("mapPin", c.port.replace(" Port", ""))}
        <div class="slot-tools">
          <span class="chip${c.isProductCard ? " chip-jade" : ""}">${c.isProductCard ? "Crafted" : "Raw"}</span>
          ${!purchased ? `<button type="button" class="keep-btn${isLocked ? " is-active" : ""}" data-focus-key="keep-${c.id}" onclick="toggleLockMarketCard(${c.id})" aria-pressed="${!!isLocked}">${uiIcon("bookmark")}<span>${isLocked ? "Kept" : "Keep"}</span></button>` : ""}
        </div>
      </div>
      <div class="manifest-body">
        ${manifestInner}
        ${demand.length ? `<p class="demand-match">${uiIcon("sparkle")} ${demand.map((i) => `${i.port.replace(" Port", "")} wants ${rawName(i.item)}`).join(" · ")}</p>` : ""}
      </div>
      <div class="slot-foot-bar">
        <div class="slot-price-col">
          <span class="slot-total tnum${discount ? " is-pos" : ""}">${finalCost}g${discount ? `<span class="slot-old">${c.totalCost}g</span>` : ""}</span>
          ${!purchased ? `<span class="price-forecast${dips ? " is-neg" : ""}">${!canAfford ? `Need ${finalCost - game.money}g` : `${remainingGold(left)}`}</span>` : ""}
        </div>
        ${purchased
          ? `<span class="btn btn-done btn-sm">${uiIcon("check")}<span>In hold</span></span>`
          : `<button type="button" class="btn ${btnCls} btn-sm" data-focus-key="buy-${c.id}" onclick="purchaseCard(game.resourceCards[${c.id}])" ${!canAfford ? "disabled" : ""}>${canAfford ? (dips ? "Buy at risk" : "Buy lot") : "Low gold"}</button>`}
      </div>
    </article>`;
  });

  const deskCard = `<aside class="desk-slot slate-card" aria-label="Harbor Desk">
    <div class="desk-slot-head">
      <h3>Harbor desk</h3>
      <span class="chip chip-dark is-gold">Voyage ${game.currentRound}</span>
    </div>
    <div class="desk-body">
      ${activeLane ? `<div class="desk-row">${gameIcon(activeLane.id, "art-xs")}<span><strong>${activeLane.name}</strong> · Sea lane</span></div>` : ""}
      ${activeBoon ? `<div class="desk-row">${gameIcon(activeBoon.id, "art-xs")}<span><strong>${activeBoon.name}</strong> · Boon</span></div>` : ""}
      ${game.lockedCard && !game.resourceCards.some((c) => c.uid === game.lockedCard.uid) ? `<div class="desk-row">${uiIcon("bookmark")}<span>Kept for next voyage: <strong>${game.lockedCard.port.replace(" Port", "")}</strong></span></div>` : ""}
      ${game.revealedIntel.length
        ? `<div class="desk-rumors">${game.revealedIntel.map((i) => `<span class="rumor-tag">${i.port.replace(" Port", "")} · ${rawName(i.item)}</span>`).join("")}</div>`
        : `<p class="modal-footnote">Buy a broker rumor to peek at port demand before stocking up.</p>`}
    </div>
    <div class="desk-actions">
      <button type="button" class="btn btn-secondary btn-sm" data-focus-key="market-reroll" onclick="refreshMarket()">${uiIcon("refresh")}<span>${freeRefresh ? "Free" : "Reroll · 6g"}</span></button>
      <button type="button" class="btn btn-brass btn-sm" data-focus-key="market-rumors" onclick="showRumorBoard()" ${game.phase2DemandTags.length === 0 ? "disabled" : ""}>${uiIcon("sparkle")}<span>${game.phase2DemandTags.length ? `Rumor · ${rumorCost}g` : "All known"}</span></button>
    </div>
  </aside>`;

  p.innerHTML = `
    ${stageHeader("Cargo market", surgeChip)}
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
  for (const w of assigned) projected[w.task] = (projected[w.task] || 0) + artisanOutput(w);
  const projChips = Object.entries(projected).map(([t, n]) => `<span class="chip chip-jade">${rawName(t)} ×${n}</span>`).join("");
  const rightHtml = `${projChips}<span class="chip chip-gilt tnum">Wages ${ob.wages}g</span>`;

  const guilds = [
    { icon: "crew_weaver", title: "Weavers", type: "weaver", hire: "Hire weaver", list: game.weavers, tasks: WORKER_TASKS.weaver },
    { icon: "crew_master", title: "Master artisans", type: "master", hire: "Hire master", list: game.masterWeavers, tasks: WORKER_TASKS.master },
    { icon: "crew_sachet", title: "Sachet makers", type: "sachet_maker", hire: "Hire maker", list: game.sachetMakers, tasks: WORKER_TASKS.sachet_maker },
  ];
  const colsHtml = guilds.map((g) => {
    const wage = getWorkerWage(g.type);
    const hasIdle = g.list.some((w) => !w.task);
    const afterHire = game.money - ob.total - wage;
    return `<article class="guild-col card">
      <div class="guild-head">
        ${gameIcon(g.icon, "art-lg")}
        <div class="guild-head-copy">
          <h3>${g.title}</h3>
          <span>${wage}g wage per voyage</span>
        </div>
        <span class="chip">${g.list.length} hired</span>
      </div>
      <div class="guild-tasks">
        ${g.tasks.map((t) => {
          const mats = Object.entries(RECIPES[t].materials);
          const canCraft = hasIdle && mats.every(([m, n]) => (game.inventory[m] || 0) >= n);
          return `<button type="button" class="task-btn" data-focus-key="assign-${g.type}-${t}" onclick="assignTask('${g.type}','${t}')" ${canCraft ? "" : "disabled"}>
            <strong>Craft ${rawName(t)}</strong>
            <small>${mats.map(([m, n]) => `${rawName(m)} ${game.inventory[m] || 0}/${n}`).join(" · ")}</small>
          </button>`;
        }).join("")}
      </div>
      <div class="guild-roster">
        ${g.list.length
          ? g.list.map((w, i) => `<div class="worker-row">
              <strong>#${i + 1}</strong>
              ${w.isSkilled ? uiIcon("star", "") : ""}
              <span class="worker-status${w.task ? "" : " is-idle"}">${w.task ? rawName(w.task) : "Idle"}</span>
              ${!w.task ? `<button type="button" class="btn btn-ghost btn-sm worker-fire-btn" onclick="fireWorker('${g.type}',${i})">Release</button>` : ""}
            </div>`).join("")
          : `<p class="roster-empty">No ${g.title.toLowerCase()} aboard yet.</p>`}
      </div>
      <div class="guild-foot">
        <button type="button" class="btn btn-brass btn-sm btn-block" data-focus-key="hire-${g.type}" onclick="hireWorker('${g.type}')">${g.hire} · ${wage}g</button>
        <span class="hire-reserve${afterHire < 0 ? " is-neg" : ""}">After hire: ${remainingGold(afterHire)}</span>
      </div>
    </article>`;
  }).join("");

  p.innerHTML = `
    ${stageHeader("Workshop crew", rightHtml)}
    <div class="stage-body">
      <div class="workshop-3x1">${colsHtml}</div>
    </div>
  `;
}

function renderEvent(p) {
  const ev = game.currentEvent;
  if (!ev) return;
  p.innerHTML = `
    ${stageHeader("At sea")}
    <div class="stage-body">
      <div class="event-rect">
        <article class="event-story slate-card">
          <span class="chip chip-dark is-gold">${game.selectedLane?.name || "Open water"}</span>
          <div class="event-story-center">
            <div class="event-art-frame">${gameIcon(ev.id, "art-xl")}</div>
            <h2 class="event-title">${ev.title}</h2>
            <p class="event-text">${ev.text}</p>
          </div>
          <div class="event-status-bar">
            <span>Treasury <b>${game.money}g</b></span>
            <span>Cargo <b>${cargoCount()}</b></span>
            <span>Hull <b>Lv ${game.shipLevel}</b></span>
          </div>
        </article>
        <div class="event-choices" role="group" aria-label="Encounter choices">
          ${ev.choices.map((ch, i) => {
            const ok = !ch.condition || ch.condition();
            return `<button type="button" class="event-opt" data-focus-key="event-opt-${i}" onclick="resolveEventChoice(${i})" ${!ok ? "disabled" : ""}>
              <span class="event-opt-main">
                <span class="event-opt-label">${ch.label}</span>
                <span class="event-opt-detail">${ch.detail}</span>
              </span>
              <span class="event-opt-cta">${ok ? "Choose" : "Locked"}</span>
            </button>`;
          }).join("")}
        </div>
      </div>
    </div>
  `;
}

function renderOrders(p) {
  const sorted = [...game.customerCards].sort((a, b) => {
    const rank = (o) => (game.completedOrders.has(o.id) ? 2 : orderCanFulfill(o) ? 0 : 1);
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
      if (profit <= 0) { feasible = false; break; }
      total += profit;
      for (const r of order.resources) {
        need[r.type] = (need[r.type] || 0) + r.required;
        if ((game.inventory[r.type] || 0) < need[r.type]) { feasible = false; break; }
      }
      if (!feasible) break;
    }
    if (feasible && total > readyProfit) { readyProfit = total; bestMask = mask; }
  }
  const plan = readyPool.filter((o, i) => bestMask & (1 << i));
  const dock = dockProjection();
  const reserved = new Set(plan.flatMap((o) => o.resources.map((r) => r.type)));

  const orderCards = sorted.slice(0, 5).map((o) => {
    const completed = game.completedOrders.has(o.id);
    const canComplete = orderCanFulfill(o);
    const prev = getOrderPreview(o);
    const preferred = plan.includes(o);
    const conflict = canComplete && !preferred && prev.netProfit > 0 && o.resources.some((r) => reserved.has(r.type));
    const goodsList = o.resources.map((r) => r.type).join(",");

    const manifestInner = o.resources.length === 1
      ? (() => {
          const r = o.resources[0];
          const have = game.inventory[r.type] || 0;
          const met = have >= r.required;
          const pct = Math.min(100, Math.round((have / Math.max(1, r.required)) * 100));
          return `<div class="manifest-single">
            <div class="manifest-badge">${gameIcon(r.type, "art-lg")}</div>
            <div class="manifest-single-info">
              <div class="manifest-single-top">
                <span class="manifest-name">${rawName(r.type)}</span>
                <span class="qty-pill">×${r.required}</span>
              </div>
              <span class="manifest-sub ${met ? "is-met" : "is-missing"}">${met ? `${have} in hold · ready` : `Need ${r.required - have} more`}</span>
              <div class="fill-track"><div class="fill-bar${met ? " is-met" : ""}" style="width:${pct}%"></div></div>
            </div>
          </div>`;
        })()
      : `<div class="line-list">${o.resources.map((r) => {
          const have = game.inventory[r.type] || 0;
          const met = have >= r.required;
          return `<div class="line-row ${met ? "is-met" : "is-missing"}">
            <span class="line-left">${gameIcon(r.type, "art-sm")}<span>${rawName(r.type)} <span class="line-qty">×${r.required}</span></span></span>
            <span class="line-right">${met ? `${uiIcon("check")}${have}` : `Need ${r.required - have}`}</span>
          </div>`;
        }).join("")}</div>`;

    const stateTag = completed ? "" : preferred
      ? `<span class="order-state-tag">${uiIcon("check")} Best payout</span>`
      : conflict ? `<span class="order-state-tag">Shares cargo</span>` : "";

    const stamped = window._lastStamp && window._lastStamp.kind === "order" && window._lastStamp.id === o.id && Date.now() - window._lastStamp.at < 450;
    return `<article data-order-id="${o.id}" data-goods="${goodsList}" class="slot-card order-card${preferred ? " is-recommended" : ""}${completed ? " is-done" : canComplete ? " is-ready" : ""}${o.isElite ? " is-elite" : ""}${stamped ? " is-stamped" : ""}">
      <div class="slot-head">
        ${portTitle("mapPin", o.demandPort.replace(" Port", ""))}
        <div class="slot-tools">
          ${o.isElite ? `<span class="chip chip-gilt">${uiIcon("trophy")} Elite</span>` : ""}
          ${o.isSurge ? `<span class="chip chip-danger">+25%</span>` : ""}
          ${o.isIntel ? `<span class="chip chip-jade">${uiIcon("sparkle")} Rumor</span>` : ""}
        </div>
      </div>
      <div class="manifest-body">
        ${manifestInner}
        <div class="order-meta-line">
          <span>Pay <b>${prev.reward}g</b></span>
          <span>Fee <b class="${prev.transport > 0 ? "is-neg" : ""}">${prev.transport > 0 ? `-${prev.transport}g` : "0g"}</b></span>
          ${prev.totalVat > 0 ? `<span>VAT <b class="is-neg">-${prev.totalVat}g</b></span>` : ""}
          ${stateTag}
        </div>
      </div>
      <div class="slot-foot-bar">
        <div class="slot-price-col">
          <span class="slot-total tnum ${netGoldTone(prev.netProfit)}">${formatSignedGold(prev.netProfit)}</span>
          <button type="button" class="text-link" data-focus-key="order-breakdown-${o.id}" onclick="showOrderDetailModal(${o.id})">${uiIcon("info")}<span>Breakdown</span></button>
        </div>
        ${completed
          ? `<span class="btn btn-done btn-sm">${uiIcon("check")}<span>Shipped</span></span>`
          : `<button type="button" class="btn ${preferred ? "btn-primary" : "btn-secondary"} btn-sm" data-focus-key="order-complete-${o.id}" onclick="completeOrder(game.customerCards[${o.id}])" ${!canComplete ? "disabled" : ""}>${canComplete ? (o.isElite ? "Claim elite" : "Ship order") : "Missing"}</button>`}
      </div>
    </article>`;
  });

  const summaryTile = `<aside class="desk-slot slate-card" aria-label="Manifest Summary">
    <div class="desk-slot-head">
      <h3>Manifest summary</h3>
      <span class="chip chip-dark is-jade">${game.orderCount} shipped</span>
    </div>
    <div class="desk-body">
      <div class="desk-kpi-stack">
        <div class="desk-kpi"><span>Best ready set</span><strong class="${readyProfit > 0 ? "is-pos" : ""}">${plan.length ? `${plan.length} · ${formatSignedGold(readyProfit)}` : "None ready"}</strong></div>
        <div class="desk-kpi"><span>At dock today</span><strong class="${dock.shortage ? "is-neg" : ""}">${dock.shortage ? `Short ${dock.shortage}g` : `${dock.after}g left`}</strong></div>
        <div class="desk-kpi"><span>After shipping</span><strong class="is-gilt">${remainingGold(dock.after + readyProfit)}</strong></div>
      </div>
    </div>
    <p class="desk-note">${dock.wages}g wages · ${dock.maint}g maintenance · ${readyOrders.length} ready now</p>
  </aside>`;

  p.innerHTML = `
    ${stageHeader("Port orders")}
    <div class="stage-body">
      <div class="board-3x2">${orderCards.join("")}${summaryTile}</div>
    </div>
  `;
}

function renderMaintenance(p) {
  const { maint, after, shortage } = dockProjection();
  const tax = calcIncomeTax(game.roundRevenue - game.roundCosts - maint);
  const ship = SHIP_TYPES.find((s) => s.id === game.shipTypeId) || SHIP_TYPES[0];
  const receipt = Object.entries(game.dockDelivery || {})
    .map(([type, qty]) => `<span class="delivery-chip">${gameIcon(type, "art-xs")} ${rawName(type)} ×${qty}</span>`)
    .join("");
  p.innerHTML = `
    ${stageHeader("Dock settlement")}
    <div class="stage-body">
      <div class="dock-rect">
        <section class="dock-left-plate slate-card">
          <div class="dock-left-hero">
            <div class="ship-hero-medallion">${gameIcon(ship.id, "art-xl")}</div>
            <div>
              <span class="chip chip-dark is-gold">Voyage ${game.currentRound} · ${ship.name}</span>
              <h2>${shortage ? "Short of harbor dues" : game.maintenancePaid ? "Harbor dues settled" : "Artisans have docked"}</h2>
            </div>
          </div>
          <div class="dock-delivery-block">
            <span class="section-label">Workshop deliveries</span>
            <div class="dock-deliveries">${receipt || `<span class="modal-footnote">No crafted goods delivered into the hold this voyage.</span>`}</div>
          </div>
          <div class="dock-voyage-stats">
            <div><span>Orders shipped</span><strong>${game.orderCount}</strong></div>
            <div><span>Voyage revenue</span><strong class="is-pos">${game.roundRevenue}g</strong></div>
            <div><span>Voyage costs</span><strong>${game.roundCosts}g</strong></div>
          </div>
        </section>
        <section class="dock-right-ledger card" aria-label="Dock accounts">
          <div>
            <h3>Treasury receipt</h3>
            <dl class="account-lines" style="margin-top:10px">
              <div><dt>Artisan wages · paid</dt><dd>${game.workerWages}g</dd></div>
              <div><dt>Gold on hand</dt><dd>${game.money}g</dd></div>
              <div><dt>Ship maintenance ${game.maintenancePaid ? "· paid" : "due"}</dt><dd>${maint ? `-${maint}g` : "0g"}</dd></div>
              <div class="balance-line${shortage ? " is-neg" : ""}"><dt>${shortage ? "Shortfall" : "Left for shipyard"}</dt><dd>${Math.abs(after)}g</dd></div>
            </dl>
          </div>
          <p class="dock-note">${shortage ? "Without enough gold to cover upkeep, this voyage ends in port." : `Estimated departure tax: <strong>${tax}g</strong>. Shipyard upgrades can shift that figure.`}</p>
        </section>
      </div>
    </div>
  `;
}

function renderShipyard(p) {
  const canUpgrade = game.shipLevel < 3;
  const upgCost = canUpgrade ? game.shipUpgradeCost[game.shipLevel] + game.shipUpgradePenalty : 0;
  const affordable = canUpgrade && game.money >= upgCost;
  const maxSlots = getMaxModuleSlots();
  const slotsFull = maxSlots > 0 && game.equippedModules.length >= maxSlots;
  const canDraft = maxSlots > 0;
  const ship = SHIP_TYPES.find((s) => s.id === game.shipTypeId) || SHIP_TYPES[0];
  const estTax = getPendingObligations().tax;
  const postUpgTax = affordable ? calcIncomeTax(game.roundRevenue - game.roundCosts - upgCost) : 0;
  const extraSlots = game.shipTypeId === "treasure_carrack" ? 1 : 0;
  const totalBays = Math.max(3, maxSlots);
  const bayRows = [];
  for (let i = 0; i < totalBays; i++) {
    const m = game.equippedModules[i];
    const num = `0${i + 1}`;
    if (m) {
      bayRows.push(`<div class="installed-row"><span class="bay-idx">${num}</span>${gameIcon(m.id, "art-md")}<div class="installed-copy"><strong>${m.name}</strong><span>${m.desc}</span></div></div>`);
    } else if (i < maxSlots) {
      bayRows.push(`<div class="installed-row is-empty"><span class="bay-idx">${num}</span><div class="installed-copy"><strong>Open module bay</strong><span>Draft a module to occupy this bay.</span></div></div>`);
    } else {
      const needLv = Math.max(1, Math.min(3, i + 1 - extraSlots));
      bayRows.push(`<div class="installed-row is-locked-bay"><span class="bay-idx">${num}</span><div class="installed-copy"><strong>Locked module bay</strong><span>Opens at Hull Level ${needLv}.</span></div></div>`);
    }
  }
  const baneStrip = game.banes.length
    ? `<div class="bane-strip"><span>${game.banes.length === 1 ? `Active bane · ${BANE_CLEANSE_COST}g` : `Active banes · ${BANE_CLEANSE_COST}g each`}</span><div class="bane-actions">${game.banes.map((id) => `<button type="button" class="btn btn-risk-outline btn-sm" onclick="cleanseBane('${id}')">${gameIcon(id, "art-xs")}<span>Cleanse ${BANES[id].name}</span></button>`).join("")}</div></div>`
    : "";

  p.innerHTML = `
    ${stageHeader("Shipyard refit", `<span class="chip chip-gilt tnum">Tax est. ${estTax}g</span>`)}
    <div class="stage-body">
      ${baneStrip}
      <div class="shipyard-rect">
        <div class="yard-left">
          <section class="ship-hero slate-card">
            <div class="ship-hero-left">
              <div class="ship-hero-medallion">${gameIcon(ship.id, "art-xl")}</div>
              <div>
                <div class="ship-hero-name">${ship.name}</div>
                <div class="ship-hero-meta">Level ${game.shipLevel} of 3 · ${ship.effectLabel}</div>
                <div class="level-pips" aria-label="Ship level ${game.shipLevel} of 3">${[0, 1, 2].map((i) => `<span class="level-pip${i < game.shipLevel ? " is-on" : ""}"></span>`).join("")}</div>
              </div>
            </div>
            <span class="chip chip-dark ${maxSlots > 0 ? "is-jade" : ""}">${maxSlots > 0 ? `${game.equippedModules.length}/${maxSlots} fitted` : "Bays locked"}</span>
          </section>
          <article class="yard-installed card">
            <div class="installed-head">
              <h3>Module bays</h3>
              <span>${game.equippedModules.length} of ${maxSlots} unlocked ${maxSlots === 1 ? "bay" : "bays"} in use</span>
            </div>
            <div class="installed-grid" style="--bays:${totalBays}">${bayRows.join("")}</div>
          </article>
        </div>
        <div class="yard-right">
          <article class="yard-action-card card">
            <div>
              <span class="section-label">Hull refit</span>
              <h3>${canUpgrade ? `Upgrade to Level ${game.shipLevel + 1}` : "Fully refitted"}</h3>
              <p>${canUpgrade ? "Cuts freight fees by another 5g on every order (floor 4g) and opens one new module bay." : "Your hull is at peak strength for this voyage."}</p>
            </div>
            <div>
              <div class="yard-forecast">
                <span>Carry forward <b>${Math.max(0, game.money - estTax)}g</b></span>
                ${affordable ? `<span>After refit &amp; tax <b>${Math.max(0, game.money - upgCost - postUpgTax)}g</b></span>` : ""}
              </div>
              ${canUpgrade
                ? `<button type="button" class="btn ${affordable ? "btn-upgrade" : "btn-secondary"} btn-block" data-focus-key="ship-upgrade" onclick="upgradeShip()" ${!affordable ? "disabled" : ""}>${affordable ? `Upgrade hull · ${upgCost}g` : `Need ${upgCost}g`}</button>`
                : `<span class="btn btn-done btn-block">${uiIcon("check")}<span>Max level</span></span>`}
            </div>
          </article>
          <article class="yard-action-card card">
            <div>
              <span class="section-label">Ship modules</span>
              <h3>${slotsFull ? "Draft &amp; swap a module" : canDraft ? "Draft a new module" : "Bays locked"}</h3>
              <p>${slotsFull ? "All unlocked module bays are occupied. Inspect three modules and swap one out." : canDraft ? "Choose one of three modules. Each grants a lasting specialty or bonus paired with a tradeoff." : "Upgrade to Hull Level 1 to open your first module bay."}</p>
            </div>
            <button type="button" class="btn btn-upgrade btn-block" data-focus-key="ship-draft" onclick="startModuleDrafting()" ${!canDraft ? "disabled" : ""}>${!canDraft ? "Upgrade first" : slotsFull ? "Draft & swap" : "Draft module"}</button>
          </article>
        </div>
      </div>
    </div>
  `;
}

function renderModuleDraft(p) {
  const choices = game._draftChoices || [];
  const selIdx = typeof _draftSelection.module === "number" && choices[_draftSelection.module] ? _draftSelection.module : 0;
  const canChange = !game.moduleRerollUsed;
  const isSwap = getMaxModuleSlots() - game.equippedModules.length <= 0;
  const romans = ["I", "II", "III"];
  const right = `<button type="button" class="btn btn-ghost btn-sm" data-focus-key="module-back" onclick="game.phase=4;render()">${uiIcon("arrowLeft")}<span>Back</span></button><button type="button" class="btn btn-brass btn-sm" data-focus-key="module-reroll" onclick="changeModuleBatch()" ${!canChange ? "disabled" : ""}>${uiIcon("refresh")}<span>${canChange ? "Reroll" : "Used"}</span></button>`;
  p.innerHTML = `
    ${stageHeader(isSwap ? "Swap in a module" : "Draft a ship module", right)}
    <div class="stage-body">
      <div class="draft-grid" role="radiogroup" aria-label="Ship modules">
        ${choices.map((m, i) => {
          const active = i === selIdx;
          return `<button type="button" class="draft-card${active ? " is-selected" : ""}" role="radio" aria-checked="${active}" data-focus-key="draft-module-${i}" onclick="pickDraft('module',${i})">
            <div class="draft-head">
              <span class="draft-num">${romans[i] || i + 1}</span>
              <span class="chip">${isSwap ? "Swap" : "Module"}</span>
              <span class="draft-radio">${uiIcon("check")}</span>
            </div>
            <div class="draft-art-plate">${gameIcon(m.id, "art-xl")}</div>
            <span class="draft-title">${m.name}</span>
            <div class="draft-body-wrap"><p class="draft-desc">${m.desc}</p></div>
            <div class="draft-state-bar">${active ? "Selected module" : "Select this module"}</div>
          </button>`;
        }).join("")}
      </div>
    </div>
  `;
}

function renderModuleSwap(p) {
  const newMod = game._newModule;
  if (!newMod) {
    renderModuleDraft(p);
    return;
  }
  p.innerHTML = `
    ${stageHeader(`Make room for ${newMod.name}`, `<button type="button" class="btn btn-ghost btn-sm" onclick="game.phase='module_draft';render()">${uiIcon("arrowLeft")}<span>Back</span></button>`)}
    <div class="stage-body">
      <div class="swap-incoming slate-card">
        ${gameIcon(newMod.id, "art-md")}
        <div>
          <span class="section-label">Incoming module</span>
          <strong>${newMod.name}</strong>
          <p class="item-desc">${newMod.desc}</p>
        </div>
      </div>
      <p class="swap-alert">Replacement is immediate. Check which benefit will leave your vessel.</p>
      <div class="swap-grid">
        ${game.equippedModules
          .map(
            (m, i) => `<article class="swap-card card">
          ${gameIcon(m.id, "art-xl")}
          <div class="swap-card-title">Remove ${m.name}</div>
          <p class="draft-desc">${m.desc}</p>
          <button type="button" class="btn btn-danger btn-sm btn-block" aria-label="Replace ${m.name} with ${newMod.name}" onclick="confirmModuleSwap(${i})">Replace</button>
        </article>`,
          )
          .join("")}
      </div>
    </div>
  `;
}

function renderBankruptcy(p) {
  const info = getRankInfo();
  const mp = isMpActive();
  const roundsCleared = Math.max(0, game.currentRound - 1);
  const actions = mp
    ? `<button type="button" class="btn btn-primary btn-lg" onclick="pmLeaveMatch()"><span>Leave match</span>${uiIcon("arrowRight")}</button>
       <button type="button" class="btn btn-secondary btn-lg" onclick="showTips()">Strategy tips</button>`
    : `<button type="button" class="btn btn-primary btn-lg" onclick="restartGameNow()"><span>Start a new run</span>${uiIcon("arrowRight")}</button>
       <button type="button" class="btn btn-secondary btn-lg" onclick="showTips()">Strategy tips</button>`;
  p.innerHTML = `
    <div class="result-wrap">
      <section class="result-card card">
        ${gameIcon("bankrupt", "art-2xl")}
        <span class="chip chip-danger">${mp ? "Bankrupt" : "Run complete"}</span>
        <h1 class="stage-title">Fleet bankrupt</h1>
        <p class="event-text">${mp ? "Treasury fell short of upkeep. Waiting for the remaining captains to finish the match." : "Treasury fell short of upkeep. Your Rank and XP stay with you."}</p>
        ${game.lossReason ? `<p class="loss-reason">${escapeHtml(game.lossReason)}</p>` : ""}
        <div class="result-stats">
          <div class="result-stat"><span>Voyages</span><strong>${roundsCleared}/${game.maxRounds}</strong></div>
          <div class="result-stat"><span>Reputation</span><strong>${game.score}</strong></div>
          <div class="result-stat"><span>Relics</span><strong>${game.relics.length}</strong></div>
          ${mp ? "" : `<div class="result-stat"><span>Rank</span><strong>${info.rank}</strong></div>`}
        </div>
        ${
          mp
            ? ""
            : `<div class="result-rank">
          <div class="rank-row"><span>Rank ${info.rank} progress</span><span>${info.totalXp} / ${info.nextFloor} XP</span></div>
          <div class="progress-track"><div class="progress-fill" style="width:${info.pct}%"></div></div>
        </div>`
        }
        <div class="result-actions">${actions}</div>
      </section>
    </div>
  `;
}

function renderEndgame(p) {
  let rating = "Novice merchant";
  if (game.score >= 350) rating = "Sovereign of the Silk Road";
  else if (game.score >= 220) rating = "Maritime tycoon";
  else if (game.score >= 120) rating = "Accomplished captain";
  const info = getRankInfo();
  p.innerHTML = `
    <div class="result-wrap">
      <section class="result-card card">
        ${gameIcon("first_win", "art-2xl")}
        <span class="chip chip-gilt">${rating}</span>
        <h1 class="stage-title">Grand voyage complete</h1>
        <p class="event-text">All ${game.maxRounds} voyages cleared along the Silk Road.</p>
        ${voyageReceipt()}
        <div class="result-stats">
          <div class="result-stat"><span>Reputation</span><strong>${game.score}</strong></div>
          <div class="result-stat"><span>Treasury</span><strong>${game.money}g</strong></div>
          <div class="result-stat"><span>Relics</span><strong>${game.relics.length}</strong></div>
          <div class="result-stat"><span>Rank</span><strong>${info.rank}</strong></div>
        </div>
        <div class="result-rank">
          <div class="rank-row"><span>Rank ${info.rank} progress</span><span>${info.totalXp} / ${info.nextFloor} XP</span></div>
          <div class="progress-track"><div class="progress-fill" style="width:${info.pct}%"></div></div>
        </div>
        <div class="result-actions">
          <button type="button" class="btn btn-primary btn-lg" onclick="restartGameNow()"><span>Sail again</span>${uiIcon("arrowRight")}</button>
          <button type="button" class="btn btn-secondary btn-lg" onclick="showAchievementsModal()">Trophies</button>
        </div>
      </section>
    </div>
  `;
}
