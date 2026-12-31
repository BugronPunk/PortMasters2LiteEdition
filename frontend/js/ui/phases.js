"use strict";

function surgeSayHTML() {
  const params = {
    port: tPortShort(game.surgePort),
    good: tGood(game.surgeItem),
  };
  return `<button type="button" class="say-link" onclick="showGlossaryModal('surge')" title="${t("surge_tip")}">${gameIcon(game.surgeItem, "art-sm")}<span class="say-long">${t("say_surge", params)}</span><span class="say-brief">${t("say_surge_slim", params)}</span></button>`;
}

function stageHeader(title, { say = "", guide = "", tools = "" }) {
  const coach = renderCoachStripHTML();
  const crew = buildMpRouteRightHTML();
  const cls = coach ? " is-coach" : guide ? " is-guide" : "";
  return `<header class="stage-head">
    <h1 class="stage-title">${title}</h1>
    <div class="say${cls}" role="note"><svg class="say-tail" viewBox="0 0 30 16" aria-hidden="true"><path d="M0 16.5V16L12 2Q15-1 18 2L30 16V16.5Z" fill="#fff"/></svg>${coach || say || `<p>${guide}</p>`}<button type="button" class="say-tip" onclick="showTipModal()" title="${t("btn_tips_tip")}" aria-label="${t("tips_eyebrow")}">${uiIcon("lightbulb")}</button></div>
    ${tools && `<div class="stage-tools">${tools}</div>`}
    ${crew && `<div class="crew-strip" style="--crew:${crewStripWidth()}">${crew}</div>`}
  </header>`;
}

const PHASE_VIEWS = {
  hub: renderWelcome,
  sea_lane: renderSeaLaneChoice,
  boon: renderBoonDraft,
  cargo: renderPurchase,
  artisans: renderWorkerMgmt,
  event: renderEvent,
  orders: renderOrders,
  maintenance: renderMaintenance,
  shipyard: renderShipyard,
  module_draft: renderModuleDraft,
  module_swap: renderModuleSwap,
  bankruptcy: renderBankruptcy,
  endgame: renderEndgame,
};
let _viewKey = "";
let _enterTimer = null;
let _announceTimer = null;

function currentViewKey() {
  if (!PM.authed) return "auth";
  return [
    game.phase,
    game.currentRound,
    isMpActive(),
    !!PM.mpResult,
    game.phase === "hub" ? PM.hubTab : "",
  ].join("|");
}

function clearAnnouncement() {
  clearTimeout(_announceTimer);
  document.getElementById("phase-status").textContent = "";
}

function announcePhase(title) {
  const stage = getStageIndex();
  const lead =
    stage < 0
      ? ""
      : t("announce_stage", {
          cur: game.currentRound,
          max: MAX_ROUNDS,
          n: stage + 1,
          stage: t(STAGES[stage].labelKey),
        });
  clearAnnouncement();
  _announceTimer = setTimeout(() => {
    document.getElementById("phase-status").textContent = `${lead}${title}`;
  }, 60);
}

function renderPhase() {
  const p = document.getElementById("phase-panel");
  const focusKey = document.activeElement.dataset.focusKey;
  const swipeLeft = p.querySelector("[data-swipe]")?.scrollLeft || 0;
  const key = currentViewKey();
  const changed = key !== _viewKey;
  _viewKey = key;
  (PM.authed ? PHASE_VIEWS[game.phase] : renderAuthScreen)(p);
  if (changed) {
    p.scrollTop = 0;
    p.classList.remove("phase-enter");
    void p.offsetWidth;
    p.classList.add("phase-enter");
    clearTimeout(_enterTimer);
    _enterTimer = setTimeout(() => p.classList.remove("phase-enter"), 420);
    announcePhase(p.querySelector("h1").innerText);
  } else if (swipeLeft) p.querySelector("[data-swipe]").scrollLeft = swipeLeft;
  if (
    focusKey &&
    document.activeElement === document.body &&
    !isModalOpen() &&
    !isDrawerOpen()
  )
    refocusPhase(p, focusKey);
}

function refocusPhase(p, focusKey) {
  const candidates = [
    ...p.querySelectorAll("[data-focus-key]:not([disabled])"),
  ].filter((el) => el.offsetParent !== null);
  const group = `${focusKey.split("-")[0]}-`;
  const target =
    candidates.find((el) => el.dataset.focusKey === focusKey) ||
    candidates.find((el) => el.dataset.focusKey.startsWith(group)) ||
    candidates[0];
  target?.focus({ preventScroll: true });
}

function renderWelcome(p) {
  if (PM.mpResult) {
    renderMpResult(p);
    return;
  }
  const panes = {
    solo: buildSoloBuilderHTML,
    multi: buildMultiLobbyHTML,
    history: buildHistoryPaneHTML,
  };
  const labels = {
    solo: "hub_tab_solo",
    multi: "hub_tab_multi",
    history: "hub_tab_record",
  };
  p.innerHTML = `<section class="hub-pane" id="hub-right-pane" role="tabpanel" aria-label="${t(labels[PM.hubTab])}">${panes[PM.hubTab]()}</section>`;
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
  const look = LANE_LOOKS[id];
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
  const picked = draftPick("sea_lane");
  p.innerHTML = `
    ${stageHeader(t("h_sea_lane"), { say: surgeSayHTML() })}
    <div class="stage-body">
      <div class="lanes" role="radiogroup" aria-label="${t("aria_sea_lanes")}">
        ${game._laneChoices
          .map((raw) => {
            const l = tLane(raw);
            const active = raw === picked;
            const rec = l.id === "tradewind" && game.currentRound === 1;
            const odds = Math.round(raw.modifiers.event_chance * 100);
            return `<button type="button" class="lane${active ? " is-selected" : ""}" style="--lane:${LANE_LOOKS[l.id].color}" role="radio" aria-checked="${active}" data-focus-key="draft-lane-${l.id}" onclick="pickDraft('sea_lane','${l.id}')">
            <span class="lane-seat">${active ? pawnHTML() : ""}</span>
            ${gameIcon(l.id, "art-md lane-ico")}
            <span class="lane-copy">
              <span class="lane-name">${l.name}</span>
              <span class="lane-fx">${l.brief.map((x) => `<span>${x}</span>`).join("")}</span>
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

function buildPickHTML({ kind, item, active, fit, rows }) {
  return `<button type="button" class="pick${active ? " is-selected" : ""}" role="radio" aria-checked="${active}" data-focus-key="draft-${item.id}" onclick="pickDraft('${kind}','${item.id}')">
    ${gameIcon(item.id, "art-xl pick-art")}
    <span class="pick-copy">
      <span class="pick-name">${item.name}</span>
      ${rows}
    </span>
    <span class="fit is-${fit.tone}">${fit.label}</span>
    <span class="pick-mark" aria-hidden="true">${uiIcon("check")}</span>
  </button>`;
}

function rerollLabel(usedFlag, cost) {
  return hasRelic("lucky_dice") && !game[usedFlag]
    ? t("reroll_free_for")
    : t("reroll_for", { n: cost });
}

function renderBoonDraft(p) {
  const picked = draftPick("boon");
  p.innerHTML = `
    ${stageHeader(t("h_boon"), {
      guide: t("guide_boon", { lane: tLane(game.selectedLane).name }),
      tools: `<button type="button" class="btn btn-flat" data-focus-key="boon-reroll" onclick="rerollBoons()">${uiIcon("refresh")}<span>${rerollLabel("boonRerollUsed", FORTUNE_REROLL_COST)}</span></button>`,
    })}
    <div class="stage-body">
      <div class="picks" role="radiogroup" aria-label="${t("aria_fortunes")}">
        ${game.currentBoonChoices
          .map((raw) => {
            const item = tBoon(raw);
            return buildPickHTML({
              kind: "boon",
              item,
              active: raw === picked,
              fit: getBoonFit(raw),
              rows: `<span class="pick-fx">${item.gain}</span>`,
            });
          })
          .join("")}
      </div>
    </div>
  `;
}

function renderPurchase(p) {
  const pending = getPendingObligations();
  const stalls = game.resourceCards.map((c) => {
    const cost = getCardFinalCost(c);
    const purchased = game.purchasedCards.has(c.id);
    const canAfford = game.money >= cost && !purchased;
    const isKept = game.lockedCard?.uid === c.uid;
    const shortAfter = pending.total - (game.money - cost);
    const dips = canAfford && shortAfter > 0;
    const goods = c.resources.map((r) => r.type);
    const demand = game.revealedIntel.filter((clue) =>
      goods.includes(clue.item),
    );
    const single = c.resources.length === 1 ? c.resources[0] : null;
    const port = tPortShort(c.port);
    const lotName = single
      ? `${single.quantity} ${tGood(single.type)}`
      : tJoin(c.resources.map((r) => `${r.quantity} ${tGood(r.type)}`));
    const buyLabel = t(canAfford ? "btn_buy_for" : "btn_needs", { n: cost });
    const body = single
      ? `${gameIcon(single.type, "art-fill stall-art")}
        <div class="stall-copy">
          <h3>${tGood(single.type)}</h3>
          <p class="stall-meta"><span class="wide-only">${t("lot_line", { n: single.quantity, price: single.price })}</span><span class="slim-only">${t("lot_in", { n: single.quantity, port: `<b>${port}</b>` })}</span></p>`
      : `<div class="stall-copy is-list">${c.resources
          .map(
            (r) =>
              `<div class="good-line">${gameIcon(r.type, "art-md")}<span class="row-copy"><strong>${tGood(r.type)}</strong><span>${t("lot_line", { n: r.quantity, price: r.price })}</span></span></div>`,
          )
          .join("")}<p class="stall-meta slim-only">${port}</p>`;
    const notes = [
      demand.length
        ? `<p class="stall-note is-good">${demand.map((i) => t("port_wants_good", { port: tPortShort(i.port), good: tGood(i.item) })).join(sep())}</p>`
        : "",
      dips
        ? `<p class="stall-note is-bad">${t("lot_risk", { n: shortAfter })}</p>`
        : "",
    ].join("");
    const wide = purchased
      ? `${uiIcon("check")}<span>${t("btn_in_your_hold")}</span>`
      : `<span>${buyLabel}</span>${cost < c.totalCost ? `<s>${c.totalCost}</s>` : ""}`;
    const slim = purchased
      ? uiIcon("check")
      : `${uiIcon("coin")}<span>${cost}</span>`;
    return `<article class="stall slot-card${purchased ? " is-done" : ""}${isJustStamped("lot", c.id) ? " is-stamped" : ""}" data-goods="${goods.join(",")}" data-port="${c.port}" aria-label="${port}${sep()}${lotName}">
      <div class="stall-head"><h2>${port}</h2></div>
      <div class="stall-body">${body}${notes}</div></div>
      <div class="stall-foot">
        ${
          purchased
            ? `<span class="btn btn-done stall-buy"><span class="wide-only">${wide}</span><span class="slim-only">${slim}</span></span>`
            : `<button type="button" class="btn ${dips ? "btn-risk" : "btn-tint"} stall-buy" data-focus-key="buy-${c.id}" aria-label="${lotName}${sep()}${buyLabel}" onclick="purchaseCard(game.resourceCards[${c.id}])" ${!canAfford && !isMpActive() ? "disabled" : ""}><span class="wide-only">${wide}</span><span class="slim-only">${slim}</span></button>
        ${isFinalRound() ? "" : `<button type="button" class="keep-btn${isKept ? " is-active" : ""}" data-focus-key="keep-${c.id}" onclick="toggleLockMarketCard(${c.id})" aria-pressed="${isKept}" aria-label="${t("keep_aria", { good: lotName })}" title="${t(isKept ? "btn_kept" : "btn_keep")}">${uiIcon("bookmark")}</button>`}`
        }
      </div>
    </article>`;
  });

  const keptElsewhere =
    game.lockedCard &&
    !game.resourceCards.some((c) => c.uid === game.lockedCard.uid);
  const clues = game.revealedIntel.length
    ? `<div class="desk-clues">${game.revealedIntel.map((i) => `<span class="chip">${gameIcon(i.item, "art-xs")}${t("port_wants_good", { port: tPortShort(i.port), good: tGood(i.item) })}</span>`).join("")}</div>`
    : `<p>${t("desk_line")}</p>`;
  const desk = `<aside class="desk" aria-label="${t("aria_harbor_desk")}">
    <span class="desk-ico" aria-hidden="true">${uiIcon("chat")}</span>
    <h2>${t("harbor_desk")}</h2>
    <div class="desk-copy">${clues}${keptElsewhere ? `<p>${t("kept_next_round", { port: `<strong>${tPortShort(game.lockedCard.port)}</strong>` })}</p>` : ""}</div>
    <div class="desk-actions">
      <button type="button" class="btn btn-flat" data-focus-key="market-rumors" onclick="showRumorBoard()" ${game.demandTags.length ? "" : "disabled"}><span>${game.demandTags.length ? t("btn_whisper_for", { n: getEffectiveIntelCost() }) : t("btn_all_known")}</span></button>
      <button type="button" class="btn btn-flat" data-focus-key="market-reroll" onclick="refreshMarket()">${uiIcon("refresh")}<span>${rerollLabel("marketRerollUsed", MARKET_REROLL_COST)}</span></button>
    </div>
  </aside>`;

  p.innerHTML = `
    ${stageHeader(t("h_market"), { say: surgeSayHTML() })}
    <div class="stage-body">
      <div class="stalls">${stalls.join("")}</div>
      ${desk}
    </div>
  `;
}

const GUILD_ICONS = {
  weaver: "crew_weaver",
  master: "crew_master",
  sachet_maker: "crew_sachet",
};

function renderWorkerMgmt(p) {
  const reserve = getPendingObligations().total;
  const chips = pendingCrafts()
    .map(([good, n]) => {
      const label = t("at_dock_chip", { good: tGood(good), n });
      return `<span class="chip" role="img" aria-label="${label}" title="${label}">${gameIcon(good, "art-xs")}<span class="wide-only">${label}</span><span class="slim-only">×${n}</span></span>`;
    })
    .join("");
  const tools =
    chips &&
    `<strong class="slim-only" aria-hidden="true">${t("at_dock_slim")}</strong>${chips}`;
  const cols = Object.keys(CREW_LISTS)
    .map((type) => {
      const crew = crewOf(type);
      const wage = getWorkerWage(type);
      const nextIdle = crew.find((w) => !w.task);
      const yieldAmt = artisanOutput(nextIdle || newArtisan());
      const afterHire = game.money - reserve - wage;
      return `<article class="guild tile">
      <div class="guild-head">
        ${gameIcon(GUILD_ICONS[type], "art-lg")}
        <div class="row-copy">
          <h2>${t(`guild_${type}`)}</h2>
          <span>${t("wage_at_dock", { gold: tGold(wage) })}</span>
        </div>
        <span class="chip">${t("hired_count", { n: crew.length })}</span>
      </div>
      <div class="guild-roster">
        ${
          crew
            .map(
              (w, i) => `<div class="worker${w.task ? "" : " is-idle"}">
              <strong>${t("worker_no", { n: i + 1 })}${w.isSkilled ? uiIcon("skill") : ""}</strong>
              <span>${w.task ? `${gameIcon(w.task, "art-xs")}${tGood(w.task)}` : t("worker_idle")}</span>
              ${w.task ? "" : `<button type="button" class="text-link" data-focus-key="fire-${type}-${i}" onclick="fireWorker('${type}',${i})">${t("btn_release")}</button>`}
            </div>`,
            )
            .join("") || `<p class="quiet">${t(`no_${type}_yet`)}</p>`
        }
      </div>
      <div class="guild-tasks">
        ${WORKER_TASKS[type]
          .map((product) => {
            const mats = Object.entries(RECIPES[product].materials)
              .map(([good, n]) => `${tGood(good)} ${game.inventory[good]}/${n}`)
              .join(sep());
            return `<button type="button" class="task" data-focus-key="assign-${type}-${product}" onclick="assignTask('${type}','${product}')" ${nextIdle && canCraft(product) ? "" : "disabled"}>
            ${gameIcon(product, "art-md")}
            <span class="row-copy"><strong>${t("craft_good", { good: tGood(product) })}</strong><span>${mats}</span></span>
            <span class="task-yield">+${yieldAmt}</span>
          </button>`;
          })
          .join("")}
      </div>
      <div class="guild-foot">
        <button type="button" class="btn btn-tint btn-block" data-focus-key="hire-${type}" onclick="hireWorker('${type}')">${t("hire_for", { who: t(`hire_${type}`), n: wage })}</button>
        <span class="quiet${afterHire < 0 ? " is-bad" : ""}">${t("after_hire", { left: tRemainingGold(afterHire) })}</span>
      </div>
    </article>`;
    })
    .join("");

  p.innerHTML = `
    ${stageHeader(t("h_artisans"), {
      guide: t(isFinalRound() ? "guide_artisans_final" : "guide_artisans"),
      tools,
    })}
    <div class="stage-body">
      <div class="guilds">${cols}</div>
    </div>
  `;
}

const DELTA_MARKS = {
  gold: "coin",
  rep: "star",
  intel: "lightbulb",
  none: "check",
};

function renderEvent(p) {
  const out = game.eventOutcome;
  const ev = tEvent(game.currentEvent);
  const deltaHTML = (d) =>
    `<span class="delta is-${d.tone}">${d.icon ? gameIcon(d.icon, "art-sm") : `<span class="delta-mark" aria-hidden="true">${uiIcon(DELTA_MARKS[d.kind])}</span>`}<span>${tEventDeltaText(d)}</span></span>`;
  const choiceHTML = (ch, i) => {
    const open = !ch.condition || ch.condition();
    return `<button type="button" class="event-opt tile" data-focus-key="event-opt-${i}" onclick="resolveEventChoice(${i})" ${open ? "" : "disabled"}>
      <span class="event-opt-copy">
        <span class="event-opt-name">${ch.label}</span>
        <span class="tag-row">${ch.tags.map((tag) => `<span class="tag is-${tag.tone}">${tag.text}</span>`).join("")}</span>
        <span class="event-opt-detail">${ch.detail}</span>
      </span>
      <span class="event-opt-go" aria-hidden="true">${uiIcon(open ? "arrowRight" : "lock")}</span>
    </button>`;
  };
  const right = out
    ? `<article class="event-result tile" aria-live="polite">
        <div class="event-result-copy">
          <span class="chip chip-ok">${uiIcon("check")}${t("outcome_resolved")}</span>
          <h2>${ev.choices[out.choiceIdx].label}</h2>
          <p>${tEventOutcomeText(out)}</p>
        </div>
        <div class="event-fx">
          <h3>${t("changes_fleet")}</h3>
          <div class="deltas">${out.deltas.map(deltaHTML).join("")}</div>
        </div>
      </article>`
    : `<div class="event-choices" role="group" aria-label="${t("aria_encounter_choices")}">${ev.choices.map(choiceHTML).join("")}</div>`;

  p.innerHTML = `
    ${stageHeader(t(out ? "h_event_out" : "h_event"), {
      guide: t(out ? "guide_event_out" : "guide_event_choose"),
    })}
    <div class="stage-body">
      <div class="event">
        <article class="event-story tile">
          <div class="event-scene">${gameIcon(ev.id, "art-xl")}</div>
          <div class="event-story-copy">
            <span class="chip">${tLane(game.selectedLane).name}</span>
            <h2>${ev.title}</h2>
            <p>${ev.text}</p>
          </div>
        </article>
        ${right}
      </div>
    </div>
  `;
}

function bestOrderPlan(ready) {
  let best = { profit: 0, orders: [] };
  for (let mask = 1; mask < 1 << ready.length; mask++) {
    const orders = ready.filter((_, i) => mask & (1 << i));
    const profits = orders.map((o) => getOrderPreview(o).netProfit);
    const profit = profits.reduce((sum, n) => sum + n, 0);
    if (profit <= best.profit || profits.some((n) => n <= 0)) continue;
    const need = {};
    for (const { type, required } of orders.flatMap((o) => o.resources))
      need[type] = (need[type] || 0) + required;
    if (Object.keys(need).every((good) => need[good] <= game.inventory[good]))
      best = { profit, orders };
  }
  return best.orders;
}

function ordersTip(ready, plan) {
  const n = ready.length;
  const k = plan.length;
  if (!n) return t(game.orderCount ? "tip_orders_done" : "tip_orders_none");
  if (n === 1) return t("tip_orders_one");
  if (!k) return t("tip_orders_loss", { n });
  if (k === n) return t("tip_orders_all", { n });
  return t(k === 1 ? "tip_orders_pick" : "tip_orders_some", { n, k });
}

function renderOrders(p) {
  const rank = (o) =>
    game.completedOrders.has(o.id) ? 2 : canShipOrder(o) ? 0 : 1;
  const sorted = [...game.customerCards].sort((a, b) => rank(a) - rank(b));
  const ready = sorted.filter(canShipOrder);
  const plan = bestOrderPlan(ready);
  const tickets = sorted.map((o, idx) => {
    const completed = game.completedOrders.has(o.id);
    const canComplete = canShipOrder(o);
    const prev = getOrderPreview(o);
    const best = plan.includes(o);
    const port = tPortShort(o.demandPort);
    const many = o.resources.length > 1;
    const lines = o.resources
      .map((r) => {
        const have = completed
          ? r.required
          : Math.min(game.inventory[r.type], r.required);
        const met = have >= r.required;
        return `<div class="need">${gameIcon(r.type, "art-fill need-art")}<div class="need-copy"><strong>${tGood(r.type)}</strong><span class="${met ? "is-good" : "is-bad"}">${t("need_line", { have, need: r.required })}</span></div></div>`;
      })
      .join("");
    const math = `<span class="math-pays">${t("math_pays", { n: prev.reward })}${sep()}</span>${[
      t("math_ship", { n: prev.transport }),
      prev.totalVat > 0 ? t("math_vat", { n: prev.totalVat }) : "",
      prev.grantsRelic ? t("math_relic") : "",
    ]
      .filter(Boolean)
      .join(sep())}`;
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
      .map((_, j) => `<i${j === idx ? ' class="is-now"' : ""}></i>`)
      .join("");
    return `<div class="ticket-slide"><div class="slide-dots" aria-hidden="true">${dots}</div><article data-goods="${o.resources.map((r) => r.type).join(",")}" data-port="${o.demandPort}" class="ticket slot-card order-card${best ? " is-best" : ""}${completed ? " is-done" : canComplete ? " is-ready" : ""}${isJustStamped("order", o.id) ? " is-stamped" : ""}" aria-label="${port}">
      <div class="stall-head"><h2>${port}</h2>${flags ? `<span class="flags">${flags}</span>` : ""}</div>
      <div class="needs${many ? " is-many" : ""}">${lines}</div>
      <div class="perf" aria-hidden="true"></div>
      <div class="ticket-foot">
        <div class="pay"><span class="${prev.netProfit < 0 ? "is-bad" : ""}" aria-label="${t("hud_gold")} ${prev.netProfit}">${uiIcon("coin")}${prev.netProfit}</span><span aria-label="${t("hud_rep")} ${prev.repGain}">${uiIcon("star")}${prev.repGain}</span></div>
        <button type="button" class="math" data-focus-key="order-breakdown-${o.id}" onclick="showOrderDetailModal(${o.id})" title="${t("btn_breakdown")}">${math}</button>
        ${
          completed
            ? `<span class="btn btn-done btn-block">${uiIcon("check")}<span>${t("btn_shipped")}</span></span>`
            : isOrderPromised(o)
              ? `<button type="button" class="btn btn-soft btn-block" data-focus-key="order-swap-${o.id}" onclick="openChatDrawer()">${t("btn_in_swap")}</button>`
              : `<button type="button" class="btn ${best ? "btn-gold" : "btn-tint"} btn-block" data-focus-key="order-complete-${o.id}" onclick="completeOrder(game.customerCards[${o.id}])" ${!canComplete ? "disabled" : ""}>${cta}</button>`
        }
      </div>
    </article></div>`;
  });

  p.innerHTML = `
    ${stageHeader(t("h_orders"), { say: `<p>${ordersTip(ready, plan)}</p>` })}
    <div class="stage-body">
      <div class="tickets" data-swipe>${tickets.join("")}</div>
    </div>
  `;
}

function renderMaintenance(p) {
  const { wages, maint, after, shortage } = dockProjection();
  const upkeepShown = game.maintenancePaid ? getEffectiveMaintCost() : maint;
  const tax = calcIncomeTax(
    game.roundRevenue - game.roundCosts - wages - maint,
  );
  const delivered = Object.entries(game.dockDelivery);
  p.innerHTML = `
    ${stageHeader(t("h_maint"), {
      guide: t(game.maintenancePaid ? "guide_maint_paid" : "guide_maint_due"),
    })}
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
                ? `<div class="berth-goods">${delivered.map(([good, qty]) => `<div class="berth-good">${gameIcon(good, "art-xl")}<span class="row-copy"><strong>${tGood(good)}</strong><span>×${qty}</span></span></div>`).join("")}</div>`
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
            <div><dt>${shortage ? t("dock_shortfall") : t("dock_left_yard")}</dt><dd>${uiIcon("coin")}${shortage || after}</dd></div>
          </dl>
          <p class="quiet">${shortage ? t(isMpActive() ? "dock_short_note_mp" : "dock_short_note") : t("dock_tax_note", { tax: tGold(tax) })}</p>
        </section>
      </div>
    </div>
  `;
}

function renderShipyard(p) {
  const canUpgrade = game.shipLevel < MAX_SHIP_LEVEL;
  const upgCost = canUpgrade ? getShipUpgradeCost() : 0;
  const affordable = canUpgrade && game.money >= upgCost;
  const maxSlots = getMaxModuleSlots();
  const canDraft = maxSlots > 0;
  const slotsFull = canDraft && isModuleSwap();
  const postUpgTax = affordable
    ? calcIncomeTax(game.roundRevenue - game.roundCosts - upgCost)
    : 0;
  const tax = { rate: getShownTaxRate() };
  const extraSlots = maxSlots - game.shipLevel;
  const totalBays = MAX_SHIP_LEVEL + extraSlots;
  const bays = Array.from({ length: totalBays }, (_, i) => {
    const m = game.equippedModules[i];
    if (m) {
      const lm = tModule(m);
      return `<div class="socket is-fitted">${gameIcon(m.id, "art-lg")}<strong>${lm.name}</strong><span>${lm.desc}</span></div>`;
    }
    if (i < maxSlots)
      return `<div class="socket is-open"><span class="socket-mark">${uiIcon("plus")}</span><strong>${t("slot_open")}</strong></div>`;
    const needLv = i + 1 - extraSlots;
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
    ${stageHeader(t("h_shipyard"), {
      say: `<button type="button" class="say-link" onclick="showGlossaryModal('tax')" title="${t("tax_tip", tax)}"><span>${t("say_tax", tax)}</span></button>`,
    })}
    <div class="stage-body">
      ${banes}
      <div class="sockets" style="--bays:${totalBays}" aria-label="${t("module_bays")}">${bays}</div>
      <div class="yard">
        <section class="tile yard-card">
          <h2>${canUpgrade ? t("yard_up_h", { lv: game.shipLevel + 1 }) : t("yard_up_max_h")}</h2>
          <div class="level-pips" aria-label="${tHullLevel(game.shipLevel)}" role="img">${[0, 1, 2].map((i) => `<i${i < game.shipLevel ? ' class="is-on"' : ""}></i>`).join("")}</div>
          <p>${canUpgrade ? t("yard_up_p", { n: maxSlots + 1 }) : t("yard_up_max_p")}${affordable ? t("yard_up_left", { n: Math.max(0, game.money - upgCost - postUpgTax) }) : ""}</p>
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
  const picked = draftPick("module");
  const canReroll = !game.moduleRerollUsed;
  p.innerHTML = `
    ${stageHeader(t(isModuleSwap() ? "h_mod_swap_draft" : "h_mod_draft"), {
      guide: t("guide_mod_draft"),
      tools: `<button type="button" class="btn btn-flat" data-focus-key="module-back" onclick="goToPhase('shipyard')">${uiIcon("arrowLeft")}<span>${t("btn_back")}</span></button><button type="button" class="btn btn-flat" data-focus-key="module-reroll" onclick="changeModuleBatch()" ${canReroll ? "" : "disabled"}>${uiIcon("refresh")}<span>${t(canReroll ? "reroll_free_for" : "reroll_used")}</span></button>`,
    })}
    <div class="stage-body">
      <div class="picks" role="radiogroup" aria-label="${t("aria_ship_modules")}">
        ${game._draftChoices
          .map((raw) => {
            const item = tModule(raw);
            return buildPickHTML({
              kind: "module",
              item,
              active: raw === picked,
              fit: getModuleFit(raw),
              rows: `<span class="pick-fx">${item.gain}</span>${item.tradeoff ? `<span class="pick-fx is-bad"><b>${t("lbl_tradeoff")}</b> ${item.tradeoff}</span>` : ""}`,
            });
          })
          .join("")}
      </div>
    </div>
  `;
}

function renderModuleSwap(p) {
  const incoming = tModule(game._newModule);
  p.innerHTML = `
    ${stageHeader(t("h_mod_swap", { name: incoming.name }), {
      guide: t("guide_mod_swap"),
      tools: `<button type="button" class="btn btn-flat" data-focus-key="module-back" onclick="goToPhase('module_draft')">${uiIcon("arrowLeft")}<span>${t("btn_back")}</span></button>`,
    })}
    <div class="stage-body">
      <div class="swap-in tile">
        ${gameIcon(incoming.id, "art-lg")}
        <div class="row-copy"><span>${t("swap_incoming")}</span><strong>${incoming.name}</strong><span>${incoming.desc}</span></div>
        <p class="swap-note">${t("swap_alert")}</p>
      </div>
      <div class="picks is-swap">
        ${game.equippedModules
          .map(tModule)
          .map(
            (m, i) => `<article class="pick is-static">
          ${gameIcon(m.id, "art-xl pick-art")}
          <div class="pick-copy"><span class="pick-name">${m.name}</span><span class="pick-fx">${m.desc}</span></div>
          <button type="button" class="btn btn-risk btn-block" data-focus-key="swap-${i}" aria-label="${t("replace_mod_aria", { old: m.name, next: incoming.name })}" onclick="confirmModuleSwap(${i})">${t("btn_replace")}</button>
        </article>`,
          )
          .join("")}
      </div>
    </div>
  `;
}

function renderWatchBoard(p) {
  const { round, phase } = PM.match;
  p.innerHTML = `
    <div class="watch">
      <section class="tile watch-card">
        <header>
          <div><p class="stage-eyebrow">${t("watch_eyebrow", { cur: round, max: MAX_ROUNDS, stage: t(`task_${phase}`) })}</p><h1>${t("watch_title")}</h1></div>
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
  icon,
  badge,
  tone,
  title,
  text,
  stats,
  extra,
  actions,
}) {
  const statsHTML =
    stats &&
    `<div class="berth-stats">${stats.map(([label, val]) => `<div><b>${val}</b><span>${label}</span></div>`).join("")}</div>`;
  return `
    <div class="result">
      <section class="tile result-card">
        ${gameIcon(icon, "art-fill result-art")}
        <div class="result-copy">
          <span class="chip chip-${tone}">${badge}</span>
          <h1>${title}</h1>
          ${text ? `<p>${text}</p>` : ""}
          ${statsHTML || ""}
          ${extra}
          <div class="result-actions">${actions}</div>
        </div>
      </section>
    </div>
  `;
}

function buildRankProgressHTML() {
  const info = getRankInfo();
  return `<div class="rank-line"><div class="rank-row"><span>${t("rank_progress", { rank: info.rank })}</span><span>${t("xp_of", { cur: info.totalXp, next: info.nextFloor })}</span></div><div class="progress-track"><div class="progress-fill" style="width:${info.pct}%"></div></div></div>`;
}

function renderBankruptcy(p) {
  const mp = isMpActive();
  if (mp && PM.watching) {
    renderWatchBoard(p);
    return;
  }
  p.innerHTML = buildResultHTML({
    icon: game.captainId,
    badge: t(mp ? "bankrupt_chip_mp" : "bankrupt_chip_sp"),
    tone: "bad",
    title: t("res_title_bankrupt"),
    text: t(mp ? "bankrupt_mp_p" : "bankrupt_sp_p"),
    stats: [
      [t("stat_rounds"), `${game.currentRound - 1}/${MAX_ROUNDS}`],
      [t("hud_rep"), game.score],
      [t("stat_relics"), game.relics.length],
    ],
    extra: `${game.lossReason ? `<p class="loss-reason">${tLossReason(game.lossReason)}</p>` : ""}${mp ? "" : buildRankProgressHTML()}`,
    actions: mp
      ? `<button type="button" class="btn btn-primary btn-lg" onclick="watchMatch()"><span>${t("btn_watch_match")}</span>${uiIcon("arrowRight")}</button>
         <button type="button" class="btn btn-soft btn-lg" onclick="pmLeaveMatch()">${t("menu_leave_match")}</button>`
      : `<button type="button" class="btn btn-primary btn-lg" onclick="returnToHarbor()"><span>${t("btn_start_new_run")}</span>${uiIcon("arrowRight")}</button>
         <button type="button" class="btn btn-soft btn-lg" onclick="showTips()">${t("menu_tips")}</button>`,
  });
}

function renderEndgame(p) {
  let rating = t("rating_novice");
  if (game.score >= 350) rating = t("rating_sovereign");
  else if (game.score >= 220) rating = t("rating_tycoon");
  else if (game.score >= 120) rating = t("rating_accomplished");
  p.innerHTML = buildResultHTML({
    icon: game.captainId,
    badge: rating,
    tone: "gold",
    title: t("endgame_title"),
    text: t("endgame_p", { max: MAX_ROUNDS }),
    stats: [
      [t("hud_rep"), game.score],
      [t("hud_gold"), game.money],
      [t("stat_relics"), game.relics.length],
    ],
    extra: `${roundReceipt()}${buildRankProgressHTML()}`,
    actions: `<button type="button" class="btn btn-primary btn-lg" onclick="returnToHarbor()"><span>${t("endgame_sail_again")}</span>${uiIcon("arrowRight")}</button>
      <button type="button" class="btn btn-soft btn-lg" onclick="showAchievementsModal()">${t("hub_trophies")}</button>`,
  });
}
