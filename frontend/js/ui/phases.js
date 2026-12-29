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

function surgeSayHTML() {
  if (!game.surgePort) return "";
  return `<button type="button" class="say-link" onclick="showGlossaryModal('surge')" title="${t("surge_tip")}">${gameIcon(game.surgeItem, "art-sm")}<span class="say-long">${t("say_surge", { port: tPortShort(game.surgePort), good: tGoodShort(game.surgeItem) })}</span><span class="say-brief">${t("say_surge_slim", { port: tPortShort(game.surgePort), good: tGoodShort(game.surgeItem) })}</span></button>`;
}

function buildSayHTML(say) {
  const coach = renderCoachStripHTML();
  const body = coach || say || `<p>${getStageGuide()}</p>`;
  return `<div class="say${coach ? " is-coach" : say ? "" : " is-guide"}" role="note"><svg class="say-tail" viewBox="0 0 30 16" aria-hidden="true"><path d="M0 16.5V16L12 2Q15-1 18 2L30 16V16.5Z" fill="#fff"/></svg>${body}<button type="button" class="say-tip" onclick="showTipModal()" title="${t("btn_tips_tip")}" aria-label="${t("tips_eyebrow")}">${uiIcon("lightbulb")}</button></div>`;
}

function stageHeader(title, toolsHtml = "", say = "") {
  const crew = buildMpRouteRightHTML();
  return `<header class="stage-head">
    <h1 class="stage-title">${title}</h1>
    ${buildSayHTML(say)}
    ${toolsHtml ? `<div class="stage-tools">${toolsHtml}</div>` : ""}
    ${crew ? `<div class="crew-strip folio-route-right">${crew}</div>` : ""}
  </header>`;
}

const PORT_KEYS = {
  Guangzhou: "guangzhou",
  Quanzhou: "quanzhou",
  Ningbo: "ningbo",
  Hangzhou: "hangzhou",
  Yangzhou: "yangzhou",
};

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
  const swipe = p.querySelector("[data-swipe]");
  const swipeLeft = swipe ? swipe.scrollLeft : 0;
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
      420,
    );
    announcePhase();
  } else {
    const nextSwipe = p.querySelector("[data-swipe]");
    if (nextSwipe && swipeLeft) nextSwipe.scrollLeft = swipeLeft;
    if (_phaseStatusLang !== getLang()) announcePhase();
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
  const tab = PM.hubTab || "solo";
  const paneHtml =
    tab === "solo"
      ? buildSoloBuilderHTML()
      : tab === "multi"
        ? buildMultiLobbyHTML()
        : buildHistoryPaneHTML();
  p.innerHTML = `<section class="hub-pane" id="hub-right-pane" role="tabpanel" aria-label="${t("aria_harbor_hub")}">${paneHtml}</section>`;
}

const LANE_LOOKS = {
  tradewind: { color: "#137f89", waves: [[9, 4, 0]] },
  monsoon: {
    color: "#6a52b8",
    waves: [
      [27, 13, 0],
      [15, 7.3, 1],
    ],
  },
  imperial: { color: "#c23a28", waves: [[20, 6, 0]] },
  black_tide: {
    color: "#2c5560",
    waves: [
      [24, 9, 0],
      [12, 5.2, 0.6],
    ],
  },
};
const _lanePaths = {};

function lanePathHTML(id) {
  if (_lanePaths[id]) return _lanePaths[id];
  const look = LANE_LOOKS[id] || LANE_LOOKS.tradewind;
  const pts = [];
  for (let i = 0; i <= 280; i++) {
    const u = i / 280;
    const ease = Math.min(1, u * 9, (1 - u) * 9);
    const y = look.waves.reduce(
      (sum, [amp, freq, off]) =>
        sum + amp * Math.sin(u * Math.PI * freq + off * u),
      0,
    );
    pts.push([12 + u * 536, 56 + y * ease]);
  }
  let len = 0;
  for (let i = 1; i < pts.length; i++)
    len += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
  const total = Math.round(len / 22) * 22 + 0.1;
  const d = `M${pts.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join("L")}`;
  _lanePaths[id] =
    `<svg class="lane-path" viewBox="0 0 560 112" aria-hidden="true"><path d="${d}" pathLength="${total}" fill="none" stroke="currentColor" stroke-width="10" stroke-linecap="round" stroke-dasharray="0.1 21.9"/></svg>`;
  return _lanePaths[id];
}

function renderSeaLaneChoice(p) {
  const lanes = game._laneChoices || SEA_LANES.slice(0, 3);
  const selId =
    _draftSelection.sea_lane &&
    lanes.some((l) => l.id === _draftSelection.sea_lane)
      ? _draftSelection.sea_lane
      : lanes[0].id;
  p.innerHTML = `
    ${stageHeader(t("h_sea_lane"), "", surgeSayHTML())}
    <div class="stage-body">
      <div class="lanes" role="radiogroup" aria-label="${t("aria_sea_lanes")}">
        ${lanes
          .map((raw) => {
            const l = tLane(raw);
            const active = l.id === selId;
            const rec = l.id === "tradewind" && game.currentRound === 1;
            const look = LANE_LOOKS[l.id] || LANE_LOOKS.tradewind;
            const odds = Math.round((raw.modifiers.event_chance || 0) * 100);
            return `<button type="button" class="lane${active ? " is-selected" : ""}" style="--lane:${look.color}" role="radio" aria-checked="${active}" data-focus-key="draft-lane-${l.id}" onclick="pickDraft('sea_lane','${l.id}')">
            <span class="lane-seat">${active ? pawnHTML() : ""}</span>
            ${gameIcon(l.id, "art-md lane-ico")}
            <span class="lane-copy">
              <span class="lane-name">${l.name}</span>
              <span class="lane-fx">${(l.brief || []).map((x) => `<span>${x}</span>`).join("")}</span>
              ${rec ? `<span class="chip chip-gold">${t("best_v1")}</span>` : ""}
            </span>
            ${lanePathHTML(l.id)}
            <span class="lane-odds"><b>${odds}%</b><span>${t("lane_encounter")}</span></span>
          </button>`;
          })
          .join("")}
      </div>
    </div>
  `;
}

function buildPickHTML({ kind, id, key, active, name, fit, effects }) {
  return `<button type="button" class="pick${active ? " is-selected" : ""}" role="radio" aria-checked="${active}" data-focus-key="${key}" onclick="pickDraft('${kind}',${typeof id === "number" ? id : `'${id}'`})">
    ${gameIcon(effects.icon, "art-xl pick-art")}
    <span class="pick-copy">
      <span class="pick-name">${name}</span>
      ${effects.rows.map((x) => `<span class="pick-fx${x.tone ? ` is-${x.tone}` : ""}">${x.text}</span>`).join("")}
    </span>
    <span class="fit is-${fit.tone}">${fit.label}</span>
    <span class="pick-mark" aria-hidden="true">${uiIcon("check")}</span>
  </button>`;
}

function renderBoonDraft(p) {
  const picks = game.currentBoonChoices || [];
  const selId =
    _draftSelection.boon && picks.some((b) => b.id === _draftSelection.boon)
      ? _draftSelection.boon
      : picks[0]?.id;
  const freeSpin = hasRelic("lucky_dice") && !game.boonRerollUsed;
  const rerollBtn = `<button type="button" class="btn btn-flat" data-focus-key="boon-reroll" onclick="rerollBoons()">${uiIcon("refresh")}<span>${freeSpin ? t("reroll_free_for") : t("reroll_for", { n: 5 })}</span></button>`;
  p.innerHTML = `
    ${stageHeader(t("h_boon"), rerollBtn)}
    <div class="stage-body">
      <div class="picks" role="radiogroup" aria-label="${t("aria_voyage_boons")}">
        ${picks
          .map((raw) => {
            const b = tBoon(raw);
            return buildPickHTML({
              kind: "boon",
              id: b.id,
              key: `draft-boon-${b.id}`,
              active: b.id === selId,
              name: b.name,
              fit: getBoonFit(raw),
              effects: { icon: b.id, rows: [{ text: b.gain || b.desc }] },
            });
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

  const stalls = game.resourceCards.slice(0, 5).map((c) => {
    const cost = getCardFinalCost(c);
    const purchased = game.purchasedCards.has(c.id);
    const canAfford = game.money >= cost && !purchased;
    const isKept = !!(game.lockedCard && game.lockedCard.uid === c.uid);
    const shortAfter = pending.total - (game.money - cost);
    const dips = canAfford && shortAfter > 0;
    const goods = c.resources.map((r) => r.type);
    const demand = game.revealedIntel.filter((clue) =>
      goods.includes(clue.item),
    );
    const single = c.resources.length === 1 ? c.resources[0] : null;
    const port = tPortShort(c.port);
    const lotName = single
      ? `${single.quantity} ${tGoodShort(single.type)}`
      : tJoin(c.resources.map((r) => `${r.quantity} ${tGoodShort(r.type)}`));
    const stamped =
      window._lastStamp &&
      window._lastStamp.kind === "offer" &&
      window._lastStamp.id === c.id &&
      Date.now() - window._lastStamp.at < 450;
    const body = single
      ? `${gameIcon(single.type, "art-fill stall-art")}
        <div class="stall-copy">
          <h3>${tGoodShort(single.type)}</h3>
          <p class="stall-meta"><span class="wide-only">${t("lot_line", { n: single.quantity, price: single.price })}</span><span class="slim-only">${t("lot_in", { n: single.quantity, port: `<b>${port}</b>` })}</span></p>`
      : `<div class="stall-copy is-list">${c.resources
          .map(
            (r) =>
              `<div class="good-line">${gameIcon(r.type, "art-md")}<span class="row-copy"><strong>${tGoodShort(r.type)}</strong><span>${t("lot_line", { n: r.quantity, price: r.price })}</span></span></div>`,
          )
          .join("")}<p class="stall-meta slim-only">${port}</p>`;
    const notes = [
      demand.length
        ? `<p class="stall-note is-good">${demand.map((i) => t("port_wants_good", { port: tPortShort(i.port), good: tGoodShort(i.item) })).join(isZh() ? "，" : ", ")}</p>`
        : "",
      dips
        ? `<p class="stall-note is-bad">${t("lot_risk", { n: shortAfter })}</p>`
        : "",
    ].join("");
    const wide = purchased
      ? `${uiIcon("check")}<span>${t("btn_in_your_hold")}</span>`
      : `<span>${t(canAfford ? "btn_buy_for" : "btn_needs", { n: cost })}</span>${cost < c.totalCost ? `<s>${c.totalCost}</s>` : ""}`;
    const slim = purchased
      ? uiIcon("check")
      : `${uiIcon("coin")}<span>${cost}</span>`;
    return `<article class="stall slot-card${purchased ? " is-done" : ""}${stamped ? " is-stamped" : ""}" data-goods="${goods.join(",")}" data-port="${PORT_KEYS[c.port] || ""}" aria-label="${port}${isZh() ? "，" : ", "}${lotName}">
      <div class="stall-head"><h2>${port}</h2></div>
      <div class="stall-body">${body}${notes}</div></div>
      <div class="stall-foot">
        ${
          purchased
            ? `<span class="btn btn-done stall-buy"><span class="wide-only">${wide}</span><span class="slim-only">${slim}</span></span>`
            : `<button type="button" class="btn ${dips ? "btn-risk" : "btn-tint"} stall-buy" data-focus-key="buy-${c.id}" aria-label="${lotName}${isZh() ? "，" : ", "}${t(canAfford ? "btn_buy_for" : "btn_needs", { n: cost })}" onclick="purchaseCard(game.resourceCards[${c.id}])" ${!canAfford && !isMpActive() ? "disabled" : ""}><span class="wide-only">${wide}</span><span class="slim-only">${slim}</span></button>
        <button type="button" class="keep-btn${isKept ? " is-active" : ""}" data-focus-key="keep-${c.id}" onclick="toggleLockMarketCard(${c.id})" aria-pressed="${isKept}" aria-label="${t("keep_aria", { good: lotName })}" title="${isKept ? t("btn_kept") : t("btn_keep")}">${uiIcon("bookmark")}</button>`
        }
      </div>
    </article>`;
  });

  const keptElsewhere =
    game.lockedCard &&
    !game.resourceCards.some((c) => c.uid === game.lockedCard.uid);
  const clues = game.revealedIntel.length
    ? `<div class="desk-clues">${game.revealedIntel.map((i) => `<span class="chip">${gameIcon(i.item, "art-xs")}${t("port_wants_good", { port: tPortShort(i.port), good: tGoodShort(i.item) })}</span>`).join("")}</div>`
    : `<p>${t("desk_line")}</p>`;
  const desk = `<aside class="desk" aria-label="${t("aria_harbor_desk")}">
    <span class="desk-ico" aria-hidden="true">${uiIcon("chat")}</span>
    <h2>${t("harbor_desk")}</h2>
    <div class="desk-copy">${clues}${keptElsewhere ? `<p>${t("kept_next_voyage", { port: `<strong>${tPortShort(game.lockedCard.port)}</strong>` })}</p>` : ""}</div>
    <div class="desk-actions">
      <button type="button" class="btn btn-flat" data-focus-key="market-rumors" onclick="showRumorBoard()" ${game.phase2DemandTags.length === 0 ? "disabled" : ""}><span>${game.phase2DemandTags.length ? t("btn_whisper_for", { n: rumorCost }) : t("btn_all_known")}</span></button>
      <button type="button" class="btn btn-flat" data-focus-key="market-reroll" onclick="refreshMarket()">${uiIcon("refresh")}<span>${freeRefresh ? t("reroll_free_for") : t("reroll_for", { n: 6 })}</span></button>
    </div>
  </aside>`;

  p.innerHTML = `
    ${stageHeader(t("h_market"), "", surgeSayHTML())}
    <div class="stage-body">
      <div class="stalls">${stalls.join("")}</div>
      ${desk}
    </div>
  `;
}

function renderWorkerMgmt(p) {
  const ob = getPendingObligations();
  const crew = [...game.weavers, ...game.masterWeavers, ...game.sachetMakers];
  const projected = {};
  for (const w of crew.filter((x) => x.task))
    projected[w.task] = (projected[w.task] || 0) + artisanOutput(w);
  const tools = Object.entries(projected)
    .map(
      ([k, n]) =>
        `<span class="chip">${gameIcon(k, "art-xs")}${t("at_dock_chip", { good: tGoodShort(k), n })}</span>`,
    )
    .join("");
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
  const cols = guilds
    .map((g) => {
      const wage = getWorkerWage(g.type);
      const nextIdle = g.list.find((w) => !w.task);
      const yieldAmt = artisanOutput(nextIdle || { isSkilled: false });
      const afterHire = game.money - ob.total - wage;
      return `<article class="guild tile">
      <div class="guild-head">
        ${gameIcon(g.icon, "art-lg")}
        <div class="row-copy">
          <h2>${g.title}</h2>
          <span>${t("wage_at_dock", { gold: tGold(wage) })}</span>
        </div>
        <span class="chip">${t("hired_count", { n: g.list.length })}</span>
      </div>
      <div class="guild-roster">
        ${
          g.list.length
            ? g.list
                .map(
                  (w, i) => `<div class="worker${w.task ? "" : " is-idle"}">
              <strong>${zh ? `${i + 1}号` : i + 1}${w.isSkilled ? uiIcon("skill") : ""}</strong>
              <span>${w.task ? `${gameIcon(w.task, "art-xs")}${tGoodShort(w.task)}` : t("worker_idle")}</span>
              ${!w.task ? `<button type="button" class="text-link" data-focus-key="fire-${g.type}-${i}" onclick="fireWorker('${g.type}',${i})">${t("btn_release")}</button>` : ""}
            </div>`,
                )
                .join("")
            : `<p class="quiet">${t("no_artisans_yet", { guild: zh ? g.title : g.title.toLowerCase() })}</p>`
        }
      </div>
      <div class="guild-tasks">
        ${g.tasks
          .map((taskKey) => {
            const mats = Object.entries(RECIPES[taskKey].materials);
            const canCraft =
              !!nextIdle &&
              mats.every(([m, n]) => (game.inventory[m] || 0) >= n);
            return `<button type="button" class="task" data-focus-key="assign-${g.type}-${taskKey}" onclick="assignTask('${g.type}','${taskKey}')" ${canCraft ? "" : "disabled"}>
            ${gameIcon(taskKey, "art-md")}
            <span class="row-copy"><strong>${t("craft_good", { good: tGoodShort(taskKey) })}</strong><span>${mats.map(([m, n]) => `${tGoodShort(m)} ${game.inventory[m] || 0}/${n}`).join(zh ? "，" : ", ")}</span></span>
            <span class="task-yield">+${yieldAmt}</span>
          </button>`;
          })
          .join("")}
      </div>
      <div class="guild-foot">
        <button type="button" class="btn btn-tint btn-block" data-focus-key="hire-${g.type}" onclick="hireWorker('${g.type}')">${t("hire_for", { who: g.hire, n: wage })}</button>
        <span class="quiet${afterHire < 0 ? " is-bad" : ""}">${t("after_hire", { left: remainingGold(afterHire) })}</span>
      </div>
    </article>`;
    })
    .join("");

  p.innerHTML = `
    ${stageHeader(t("h_artisans"), tools)}
    <div class="stage-body">
      <div class="guilds">${cols}</div>
    </div>
  `;
}

function renderEvent(p) {
  const out = game.eventOutcome;
  const deltaMarks = { gold: "coin", rep: "star", intel: "lightbulb" };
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
  const right = out
    ? `<article class="event-result tile" aria-live="polite">
        <div class="event-result-copy">
          <span class="chip chip-ok">${uiIcon("check")}${t("outcome_resolved")}</span>
          <h2>${escapeHtml(choiceLabel)}</h2>
          <p>${escapeHtml(outMsg)}</p>
        </div>
        <div class="event-fx">
          <h3>${t("changes_fleet")}</h3>
          <div class="deltas">
            ${out.deltas.map((d) => `<span class="delta is-${d.tone}">${d.icon ? gameIcon(d.icon, "art-sm") : `<span class="delta-mark" aria-hidden="true">${uiIcon(deltaMarks[d.kind] || "check")}</span>`}<span>${escapeHtml(tEventDeltaText(d))}</span></span>`).join("")}
          </div>
        </div>
      </article>`
    : `<div class="event-choices" role="group" aria-label="${t("aria_encounter_choices")}">
        ${ev.choices
          .map((ch, i) => {
            const ok = !ch.condition || ch.condition();
            const tags = (ch.tags || []).length
              ? `<span class="tag-row">${ch.tags.map((tg) => `<span class="tag is-${tg.tone}">${escapeHtml(tg.text)}</span>`).join("")}</span>`
              : "";
            return `<button type="button" class="event-opt tile" data-focus-key="event-opt-${i}" onclick="resolveEventChoice(${i})" ${!ok ? "disabled" : ""}>
            <span class="event-opt-copy">
              <span class="event-opt-name">${ch.label}</span>
              ${tags}
              <span class="event-opt-detail">${ch.detail}</span>
            </span>
            <span class="event-opt-go" aria-hidden="true">${ok ? uiIcon("arrowRight") : uiIcon("lock")}</span>
          </button>`;
          })
          .join("")}
      </div>`;

  p.innerHTML = `
    ${stageHeader(t(out ? "h_event_out" : "h_event"))}
    <div class="stage-body">
      <div class="event">
        <article class="event-story tile">
          <div class="event-scene">${gameIcon(storyId, "art-xl")}</div>
          <div class="event-story-copy">
            <span class="chip">${laneName}</span>
            <h2>${storyTitle}</h2>
            <p>${storyText}</p>
          </div>
        </article>
        ${right}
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
  const tickets = sorted.slice(0, 5).map((o, idx) => {
    const completed = game.completedOrders.has(o.id);
    const canComplete = orderCanFulfill(o);
    const prev = getOrderPreview(o);
    const best = plan.includes(o);
    const port = tPortShort(o.demandPort);
    const many = o.resources.length > 1;
    const lines = o.resources
      .map((r) => {
        const have = completed
          ? r.required
          : Math.min(game.inventory[r.type] || 0, r.required);
        const met = have >= r.required;
        return `<div class="need">${gameIcon(r.type, "art-fill need-art")}<div class="need-copy"><strong>${tGoodShort(r.type)}</strong><span class="${met ? "is-good" : "is-bad"}">${t("need_line", { have, need: r.required })}</span></div></div>`;
      })
      .join("");
    const sep = isZh() ? "，" : ", ";
    const math = `<span class="math-pays">${t("math_pays", { n: prev.reward })}${sep}</span>${[
      t("math_ship", { n: prev.transport }),
      prev.totalVat > 0 ? t("math_vat", { n: prev.totalVat }) : "",
      prev.grantsRelic ? t("math_relic") : "",
    ]
      .filter(Boolean)
      .join(sep)}`;
    const stamped =
      window._lastStamp &&
      window._lastStamp.kind === "order" &&
      window._lastStamp.id === o.id &&
      Date.now() - window._lastStamp.at < 450;
    const flags = [
      o.isElite ? t("chip_elite") : "",
      o.isSurge ? t("chip_surge") : "",
      o.isIntel ? t("chip_rumor") : "",
    ]
      .filter(Boolean)
      .map((x) => `<span class="flag">${x}</span>`)
      .join("");
    const cta = canComplete
      ? best && plan.length === 1
        ? t("btn_ship_best")
        : o.isElite
          ? t("btn_claim_elite")
          : t("btn_ship_order")
      : t("btn_missing_cargo");
    const dots = sorted
      .slice(0, 5)
      .map((_, j) => `<i${j === idx ? ' class="is-now"' : ""}></i>`)
      .join("");
    return `<div class="ticket-slide"><div class="slide-dots" aria-hidden="true">${dots}</div><article data-order-id="${o.id}" data-goods="${o.resources.map((r) => r.type).join(",")}" data-port="${PORT_KEYS[o.demandPort] || ""}" class="ticket slot-card order-card${best ? " is-best" : ""}${completed ? " is-done" : canComplete ? " is-ready" : ""}${stamped ? " is-stamped" : ""}" aria-label="${port}">
      <div class="stall-head"><h2>${port}</h2>${flags ? `<span class="flags">${flags}</span>` : ""}</div>
      <div class="needs${many ? " is-many" : ""}">${lines}</div>
      <div class="perf" aria-hidden="true"></div>
      <div class="ticket-foot">
        <div class="pay"><span class="${netGoldTone(prev.netProfit) === "is-neg" ? "is-bad" : ""}" aria-label="${t("hud_gold")} ${prev.netProfit}">${uiIcon("coin")}${prev.netProfit}</span><span aria-label="${t("hud_rep")} ${prev.repGain}">${uiIcon("star")}${prev.repGain}</span></div>
        <button type="button" class="math" data-focus-key="order-breakdown-${o.id}" onclick="showOrderDetailModal(${o.id})" title="${t("btn_breakdown")}">${math}</button>
        ${
          completed
            ? `<span class="btn btn-done btn-block">${uiIcon("check")}<span>${t("btn_shipped")}</span></span>`
            : `<button type="button" class="btn ${best ? "btn-gold" : "btn-tint"} btn-block" data-focus-key="order-complete-${o.id}" onclick="completeOrder(game.customerCards[${o.id}])" ${!canComplete ? "disabled" : ""}>${cta}</button>`
        }
      </div>
    </article></div>`;
  });

  const n = readyOrders.length;
  const k = plan.length;
  const tip = !n
    ? t(game.orderCount ? "tip_orders_done" : "tip_orders_none")
    : n === 1
      ? t("tip_orders_one")
      : !k
        ? t("tip_orders_loss", { n })
        : k === n
          ? t("tip_orders_all", { n })
          : k === 1
            ? t("tip_orders_pick", { n })
            : t("tip_orders_some", { n, k });

  p.innerHTML = `
    ${stageHeader(t("h_orders"), "", `<p>${tip}</p>`)}
    <div class="stage-body">
      <div class="tickets" data-swipe>${tickets.join("")}</div>
    </div>
  `;
}

function renderMaintenance(p) {
  const { wages, maint, after, shortage } = dockProjection();
  const upkeepShown = game.maintenancePaid ? getEffectiveMaintCost() : maint;
  const tax = calcIncomeTax(game.roundRevenue - game.roundCosts - maint);
  const delivered = Object.entries(game.dockDelivery || {});
  p.innerHTML = `
    ${stageHeader(t("h_maint"))}
    <div class="stage-body">
      <div class="berth">
        <section class="tile berth-side">
          <h2>${shortage ? t("dock_short_title") : game.maintenancePaid ? t("dock_settled_title") : t("dock_arrived_title")}</h2>
          <div class="berth-stats">
            <div><b>${game.orderCount}</b><span>${t("dock_orders_shipped")}</span></div>
            <div><b>${game.roundRevenue}</b><span>${t("dock_revenue")}</span></div>
            <div><b>${game.roundCosts}</b><span>${t("dock_costs")}</span></div>
          </div>
          <div class="berth-shelf">
            <h3>${t("dock_deliveries")}</h3>
            ${
              delivered.length
                ? `<div class="berth-goods">${delivered.map(([good, qty]) => `<div class="berth-good">${gameIcon(good, "art-xl")}<span class="row-copy"><strong>${tGoodShort(good)}</strong><span>×${qty}</span></span></div>`).join("")}</div>`
                : `<p class="berth-none"><span class="socket-mark" aria-hidden="true">${uiIcon("package")}</span><span>${t("dock_no_deliveries")}</span></p>`
            }
          </div>
        </section>
        <section class="tile receipt" aria-label="${t("aria_dock_upkeep")}">
          <h2>${t("dock_receipt")}</h2>
          <dl>
            <div><dt>${t(wages ? "dock_wages_due" : "dock_wages_paid")}</dt><dd>${wages || game.workerWages}</dd></div>
            <div><dt>${t("dock_gold_hand")}</dt><dd>${game.money}</dd></div>
            <div><dt>${game.maintenancePaid ? t("dock_maint_paid") : t("dock_maint_due")}</dt><dd>${upkeepShown}</dd></div>
          </dl>
          <div class="perf" aria-hidden="true"></div>
          <dl class="receipt-total${shortage ? " is-bad" : ""}">
            <div><dt>${shortage ? t("dock_shortfall") : t("dock_left_yard")}</dt><dd>${uiIcon("coin")}${shortage ? Math.abs(shortage) : after}</dd></div>
          </dl>
          <p class="quiet">${shortage ? t(isMpActive() ? "dock_short_note_mp" : "dock_short_note") : t("dock_tax_note", { tax: tGold(tax) })}</p>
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
  const postUpgTax = affordable
    ? calcIncomeTax(game.roundRevenue - game.roundCosts - upgCost)
    : 0;
  const extraSlots = game.shipTypeId === "treasure_carrack" ? 1 : 0;
  const totalBays = Math.max(3, maxSlots, 3 + extraSlots);
  const bays = Array.from({ length: totalBays }, (_, i) => {
    const m = game.equippedModules[i];
    if (m) {
      const lm = tModule(m);
      return `<div class="socket is-fitted">${gameIcon(m.id, "art-lg")}<strong>${lm.name}</strong><span>${lm.desc}</span></div>`;
    }
    if (i < maxSlots)
      return `<div class="socket is-open"><span class="socket-mark">${uiIcon("plus")}</span><strong>${t("slot_open")}</strong></div>`;
    const needLv = Math.max(1, Math.min(3, i + 1 - extraSlots));
    return `<div class="socket"><span class="socket-mark">${needLv}</span><strong>${t("slot_opens_at", { lv: needLv })}</strong></div>`;
  }).join("");
  const banes = game.banes.length
    ? `<div class="banes"><strong>${t(game.banes.length === 1 ? "active_bane_one" : "active_bane_many", { cost: tGold(BANE_CLEANSE_COST) })}</strong><div class="bane-actions">${game.banes
        .map(
          (id) =>
            `<button type="button" class="btn btn-flat" data-focus-key="cleanse-${id}" onclick="cleanseBane('${id}')">${gameIcon(id, "art-xs")}<span>${t("btn_cleanse", { name: tBane(id).name })}</span></button>`,
        )
        .join("")}</div></div>`
    : "";

  p.innerHTML = `
    ${stageHeader(t("h_shipyard"), "", `<button type="button" class="say-link" onclick="showGlossaryModal('tax')" title="${t("tax_tip")}"><span>${t("say_tax")}</span></button>`)}
    <div class="stage-body">
      ${banes}
      <div class="sockets" style="--bays:${totalBays}" aria-label="${t("module_bays")}">${bays}</div>
      <div class="yard">
        <section class="tile yard-card">
          <h2>${canUpgrade ? t("yard_up_h", { lv: game.shipLevel + 1 }) : t("yard_up_max_h")}</h2>
          <div class="level-pips" aria-label="${tHullLevel(game.shipLevel)}" role="img">${[0, 1, 2].map((i) => `<i${i < game.shipLevel ? ' class="is-on"' : ""}></i>`).join("")}</div>
          <p>${canUpgrade ? t("yard_up_p", { n: maxSlots + 1 }) : t("yard_up_max_p")}${affordable ? ` ${t("yard_up_left", { n: Math.max(0, game.money - upgCost - postUpgTax) })}` : ""}</p>
          ${
            canUpgrade
              ? `<button type="button" class="btn btn-tint btn-lg btn-block" data-focus-key="ship-upgrade" onclick="upgradeShip()" ${!affordable && !isMpActive() ? "disabled" : ""}>${t(affordable ? "yard_up_btn" : "btn_needs", { n: upgCost })}</button>`
              : `<span class="btn btn-done btn-lg btn-block">${uiIcon("check")}<span>${t("yard_up_max_btn")}</span></span>`
          }
        </section>
        <section class="tile yard-card">
          <h2>${slotsFull ? t("yard_mod_swap_h") : canDraft ? t("h_mod_draft") : t("bays_locked")}</h2>
          <p>${slotsFull ? t("yard_mod_swap_p") : canDraft ? t("yard_draft_p") : t("yard_mod_lock_p")}</p>
          <button type="button" class="btn btn-gold btn-lg btn-block" data-focus-key="ship-draft" onclick="startModuleDrafting()" ${!canDraft ? "disabled" : ""}>${!canDraft ? t("btn_upgrade_first") : slotsFull ? t("yard_swap_btn") : t("yard_draft_btn")}</button>
        </section>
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
  const tools = `<button type="button" class="btn btn-flat" data-focus-key="module-back" onclick="game.phase=4;render()">${uiIcon("arrowLeft")}<span>${t("btn_back")}</span></button><button type="button" class="btn btn-flat" data-focus-key="module-reroll" onclick="changeModuleBatch()" ${!canChange ? "disabled" : ""}>${uiIcon("refresh")}<span>${canChange ? t("reroll_free_for") : t("reroll_used")}</span></button>`;
  p.innerHTML = `
    ${stageHeader(isSwap ? t("h_mod_swap_draft") : t("h_mod_draft"), tools)}
    <div class="stage-body">
      <div class="picks" role="radiogroup" aria-label="${t("aria_ship_modules")}">
        ${choices
          .map((raw, i) => {
            const m = tModule(raw);
            return buildPickHTML({
              kind: "module",
              id: i,
              key: `draft-module-${i}`,
              active: i === selIdx,
              name: m.name,
              fit: getModuleFit(raw),
              effects: {
                icon: m.id,
                rows: [
                  { text: m.gain || m.desc },
                  m.tradeoff
                    ? {
                        text: `<b>${t("lbl_tradeoff")}</b> ${m.tradeoff}`,
                        tone: "bad",
                      }
                    : null,
                ].filter(Boolean),
              },
            });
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
    ${stageHeader(t("h_mod_swap", { name: newMod.name }), `<button type="button" class="btn btn-flat" data-focus-key="module-back" onclick="game.phase='module_draft';render()">${uiIcon("arrowLeft")}<span>${t("btn_back")}</span></button>`)}
    <div class="stage-body">
      <div class="swap-in tile">
        ${gameIcon(newMod.id, "art-lg")}
        <div class="row-copy"><span>${t("swap_incoming")}</span><strong>${newMod.name}</strong><span>${newMod.desc}</span></div>
      </div>
      <p class="swap-note">${t("swap_alert")}</p>
      <div class="picks is-swap">
        ${game.equippedModules
          .map((raw, i) => {
            const m = tModule(raw);
            return `<article class="pick is-static">
          ${gameIcon(m.id, "art-xl pick-art")}
          <div class="pick-copy"><span class="pick-name">${m.name}</span><span class="pick-fx">${m.desc}</span></div>
          <button type="button" class="btn btn-risk btn-block" data-focus-key="swap-${i}" aria-label="${t("replace_mod_aria", { old: m.name, next: newMod.name })}" onclick="confirmModuleSwap(${i})">${t("btn_replace")}</button>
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
    <div class="watch">
      <section class="tile watch-card">
        <header>
          <div><p class="stage-eyebrow">${t("watch_eyebrow", { cur: m.round, max: m.max_rounds, stage: t(stageKeys[m.phase]) })}</p><h1>${t("watch_title")}</h1></div>
          <button type="button" class="btn btn-soft" data-focus-key="watch-leave" onclick="pmLeaveMatch()">${t("menu_leave_match")}</button>
        </header>
        <div data-mp-live="rows" class="standings">${buildMpStandingsRowsHTML()}</div>
        <div data-mp-live="loans">${buildLoansHTML()}</div>
      </section>
    </div>
  `;
}

function watchMatch() {
  PM.watching = true;
  render();
}

function buildResultHTML({
  badge,
  tone,
  title,
  text,
  extra = "",
  stats,
  actions,
}) {
  return `
    <div class="result">
      <section class="tile result-card">
        ${gameIcon(game.captainId || getShownCaptain().id, "art-fill result-art")}
        <div class="result-copy">
          <span class="chip chip-${tone}">${badge}</span>
          <h1>${title}</h1>
          ${text ? `<p>${text}</p>` : ""}
          ${stats && stats.length ? `<div class="berth-stats">${stats.map(([label, val]) => `<div><b>${val}</b><span>${label}</span></div>`).join("")}</div>` : ""}
          ${extra}
          <div class="result-actions">${actions}</div>
        </div>
      </section>
    </div>
  `;
}

function buildRankProgressHTML(info) {
  return `<div class="rank-line"><div class="rank-row"><span>${t("rank_progress", { rank: info.rank })}</span><span>${t("xp_of", { cur: info.totalXp, next: info.nextFloor })}</span></div><div class="progress-track"><div class="progress-fill" style="width:${info.pct}%"></div></div></div>`;
}

function renderBankruptcy(p) {
  const info = getRankInfo();
  const mp = isMpActive();
  if (mp && PM.watching) {
    renderWatchBoard(p);
    return;
  }
  const lossText = tLossReason(game.lossReasonMeta || game.lossReason);
  p.innerHTML = buildResultHTML({
    badge: mp ? t("bankrupt_chip_mp") : t("bankrupt_chip_sp"),
    tone: "bad",
    title: t("res_title_bankrupt"),
    text: mp ? t("bankrupt_mp_p") : t("bankrupt_sp_p"),
    stats: [
      [
        t("stat_voyages"),
        `${Math.max(0, game.currentRound - 1)}/${game.maxRounds}`,
      ],
      [t("hud_reputation"), game.score],
      [t("stat_relics"), game.relics.length],
    ],
    extra: `${lossText ? `<p class="loss-reason">${escapeHtml(lossText)}</p>` : ""}${mp ? "" : buildRankProgressHTML(info)}`,
    actions: mp
      ? `<button type="button" class="btn btn-primary btn-lg" onclick="watchMatch()"><span>${t("btn_watch_match")}</span>${uiIcon("arrowRight")}</button>
         <button type="button" class="btn btn-soft btn-lg" onclick="pmLeaveMatch()">${t("menu_leave_match")}</button>`
      : `<button type="button" class="btn btn-primary btn-lg" onclick="restartGameNow()"><span>${t("btn_start_new_run")}</span>${uiIcon("arrowRight")}</button>
         <button type="button" class="btn btn-soft btn-lg" onclick="showTips()">${t("btn_strategy_tips")}</button>`,
  });
}

function renderEndgame(p) {
  let rating = t("rating_novice");
  if (game.score >= 350) rating = t("rating_sovereign");
  else if (game.score >= 220) rating = t("rating_tycoon");
  else if (game.score >= 120) rating = t("rating_accomplished");
  p.innerHTML = buildResultHTML({
    badge: rating,
    tone: "gold",
    title: t("endgame_title"),
    text: t("endgame_p", { max: game.maxRounds }),
    stats: [
      [t("hud_reputation"), game.score],
      [t("hud_gold"), game.money],
      [t("stat_relics"), game.relics.length],
    ],
    extra: `${voyageReceipt()}${buildRankProgressHTML(getRankInfo())}`,
    actions: `<button type="button" class="btn btn-primary btn-lg" onclick="restartGameNow()"><span>${t("endgame_sail_again")}</span>${uiIcon("arrowRight")}</button>
      <button type="button" class="btn btn-soft btn-lg" onclick="showAchievementsModal()">${t("hub_trophies")}</button>`,
  });
}
