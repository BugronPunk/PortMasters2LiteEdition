"use strict";

const STAGES = [
  { id: "route", label: "Route", phases: ["sea_lane", 5] },
  { id: "cargo", label: "Cargo", phases: [1, "worker_mgmt"] },
  { id: "orders", label: "Orders", phases: ["event", 2] },
  {
    id: "dock",
    label: "Dock",
    phases: [3, 4, "module_draft", "module_swap"],
  },
];

function isSoloMode() {
  if (isMpActive()) return false;
  return (
    game.phase === 0 ||
    game.phase === "endgame" ||
    game.phase === "bankruptcy"
  );
}

function getStageIndex(phase = game.phase) {
  if (isSoloMode()) return -1;
  return STAGES.findIndex((s) => s.phases.includes(phase));
}

function getNextUnlock(rank) {
  const items = [
    ...CAPTAINS.map((c) => ({ name: c.name, unlockRank: c.unlockRank })),
    ...SHIP_TYPES.map((s) => ({
      name: s.name,
      unlockRank: s.unlockRank,
    })),
  ].filter((x) => x.unlockRank > rank);
  if (!items.length) return null;
  const nextRank = Math.min(...items.map((x) => x.unlockRank));
  const names = items
    .filter((x) => x.unlockRank === nextRank)
    .map((x) => x.name);
  return { rank: nextRank, names };
}

function getSaveSummary() {
  try {
    const d = JSON.parse(localStorage.getItem(getSaveKey()) || "null");
    if (!d || d.gameOver || d.phase === 0 || !d.captainId) return null;
    if (d.phase === "endgame" || d.phase === "bankruptcy") return null;
    return { round: d.currentRound || 1, money: d.money || 0 };
  } catch {
    return null;
  }
}

function getCoaching() {
  const reserve = getPendingObligations();
  const safe = game.money >= reserve.total;
  const spendable = game.money - reserve.total;
  switch (game.phase) {
    case "sea_lane":
      return {
        title: "Choose a sea lane",
        body: "Sets freight fees, rewards, and encounter risk for this voyage.",
        steps: [
          "Read each lane card and its effects.",
          "Select a lane, then confirm in the bottom bar.",
          "On Voyage 1, Suggested marks the safest route.",
        ],
        terms: [
          "Freight is the shipping fee added to every order this voyage.",
          "Calm Tradewinds has fewer encounters. Other lanes add rewards and more encounters.",
        ],
        tip:
          game.currentRound === 1
            ? "Calm Tradewinds is the safest route for your first run."
            : "Select a card, then confirm in the bottom bar.",
      };
    case 5:
      return {
        title: "Pick a voyage boon",
        body: "Temporary bonus for this voyage only.",
        steps: [
          "Compare the three boon cards.",
          "Select one card, then confirm in the bottom bar.",
          "Reroll costs 5g. With Ivory Dice, your first reroll each voyage is free.",
        ],
        terms: ["Boons last for this voyage only."],
        tip: "Guild Credit helps when gold is low. Favorable Tides lowers freight on every order.",
      };
    case 1:
      return {
        title: "Stock your cargo hold",
        body: "Buy goods the ports will ask for next step. Raw goods are safe; crafted goods pay more.",
        steps: [
          "Check the surge chip in the header. Orders for that port or good pay 25% more gold this voyage.",
          "Buy raw goods for simple orders, or crafted goods for bigger rewards.",
          "Keep saves one offer for the next voyage.",
          "Watch Safe or Short before spending. Safe means your gold still covers upkeep.",
        ],
        terms: [
          "Raw goods: Hemp, Silk, and Tea. Crafted goods: Linen Clothes, Cotton Clothes, Brocade, and Sachet.",
          "Freight is the shipping fee on every order. Ship upgrades lower it.",
          "Upkeep is artisan wages plus ship maintenance, paid at the Dock.",
          safe
            ? `Safe to spend: ${spendable}g after setting aside ${reserve.total}g upkeep.`
            : `You are ${Math.abs(spendable)}g short of ${reserve.total}g upkeep.`,
        ],
        tip: safe
          ? `You can spend up to ${spendable}g and still cover ${reserve.total}g upkeep.`
          : `You are ${Math.abs(spendable)}g short of upkeep.`,
      };
    case "worker_mgmt":
      return {
        title: "Artisans (optional)",
        body: "Convert raw goods into crafted goods delivered at the Dock.",
        steps: [
          "Hire artisans below. Every hire adds wages at the Dock for this voyage.",
          "Use the crew roster buttons to choose a craft task. Recipe materials leave your cargo when you assign it.",
          "Tasks finish at the Dock and crafted goods go into your cargo hold.",
          "Skilled artisans, marked with a star, double the base output of a task.",
        ],
        terms: [
          "Weaver: Linen Clothes or Cotton Clothes.",
          "Master artisan: Linen Clothes, Cotton Clothes, or Brocade.",
          "Sachet maker: Sachet.",
          "Idle artisans still collect wages at the Dock.",
        ],
        tip: "Idle artisans still collect wages, so hire only what you assign.",
      };
    case "event":
      return {
        title: "Maritime encounter",
        body: "An event interrupts this voyage and asks for one choice.",
        steps: [
          "Read the encounter text on the left.",
          "Compare the outcome on each choice.",
          "Select one option. The result applies right away.",
        ],
        terms: [],
        tip: "Choose the option that protects your cargo and your gold.",
      };
    case 2:
      return {
        title: "Fill port orders",
        body: "Ready orders are sorted first. Surge orders pay +25% gold. Elite orders grant +25 Reputation and a Relic, or 35 bonus Reputation instead of a Relic if all Relics are owned.",
        steps: [
          "Ready orders have a green header and appear first.",
          "Select the green action button on a ready order to deliver its goods.",
          "Open Breakdown to see reward, freight, VAT, and net margin.",
          "When finished, select Sail to dock (or Ready to dock in multiplayer) in the bottom bar.",
        ],
        terms: [
          "Net margin: reward minus freight and VAT. Green means profit.",
          "Surge order: pays 25% more gold.",
          "Elite order: needs one raw good and one crafted good. Grants +25 Reputation and a Relic, or 35 bonus Reputation instead of a Relic if all Relics are owned.",
          "VAT: standard product orders charge VAT on estimated profit; Elite orders do not.",
        ],
        tip: "Use Breakdown on a ready order to check freight, VAT, and net margin.",
      };
    case 3:
      return {
        title: "Settle upkeep",
        body: "Artisan wages are paid. Confirm ship maintenance to enter the Shipyard.",
        steps: [
          "Review the Dock Settlement on the left.",
          game.money >= getEffectiveMaintCost()
            ? "Confirm ship maintenance in the bottom bar. The button shows the exact cost."
            : "Select Review shortfall in the bottom bar to inspect the final balance.",
          game.money >= getEffectiveMaintCost()
            ? "Gold left after maintenance is yours to spend in the Shipyard."
            : "You are short of maintenance. Confirming ends this run and keeps Rank and XP.",
        ],
        terms: [
          "Artisan wages: paid for every hired artisan, even if idle. Already paid on arrival.",
          "Ship maintenance: depends on your ship and modules.",
          "Upkeep: artisan wages plus ship maintenance.",
        ],
        tip:
          game.money >= getEffectiveMaintCost()
            ? "Spend remaining gold on upgrades and modules."
            : isMpActive()
              ? "Falling short of maintenance marks your fleet bankrupt for this match."
              : "Falling short of maintenance ends the run, keeping Rank and XP.",
      };
    case 4:
      return {
        title: "Prepare your ship",
        body: "Ship levels and modules last for the entire run.",
        steps: [
          "Upgrade your ship to raise your freight discount and open a module bay.",
          "Draft a module when a bay is open. With full bays, you swap out an installed module.",
          "Select the bottom bar button when you are ready to sail on.",
        ],
        terms: [
          "Ship upgrades: each level adds 5g to your freight discount (minimum 4g freight fee) and opens 1 module bay.",
          "Modules: each module grants a lasting specialty or bonus paired with a tradeoff for the rest of the run.",
          "Unspent gold carries over to cover the upkeep of the next voyage.",
        ],
        tip:
          game.shipLevel === 0
            ? "Level 1 adds 5g to your freight discount and opens a module bay."
            : "Draft modules to create synergies.",
      };
    case "module_draft":
      return {
        title: "Draft a module",
        body: "Each module grants a lasting specialty or bonus paired with a tradeoff for the rest of the run.",
        steps: [
          "Compare all three module cards.",
          "Select one card, then confirm in the bottom bar.",
          "Reroll replaces the choices once per Shipyard visit.",
        ],
        terms: [
          "If all module bays are full, you will choose an installed module to replace next.",
        ],
        tip: "If bays are full, you will pick an installed module to replace.",
      };
    case "module_swap":
      return {
        title: "Replace a module",
        body: "Removing a module removes both its bonus and its tradeoff.",
        steps: [
          "Compare your installed modules.",
          "Select Replace on the module to remove.",
          "The new module takes its bay. The old bonus and tradeoff are removed.",
        ],
        terms: [],
        tip: "Swap out the module that least fits your current strategy.",
      };
    default:
      return {
        title: "First Mate",
        body: "Sail wisely across the Silk Road.",
        steps: [],
        terms: [],
        tip: "Watch your safe to spend balance.",
      };
  }
}

function showTipModal() {
  const c = getCoaching();
  const stepsHtml = c.steps?.length
    ? `<div class="modal-section"><h3>${uiIcon("map")} How to proceed</h3><ol>${c.steps.map((x) => `<li>${x}</li>`).join("")}</ol></div>`
    : "";
  const termsHtml = c.terms?.length
    ? `<div class="modal-section"><h3>${uiIcon("book")} Key terms</h3><ul>${c.terms.map((x) => `<li>${x}</li>`).join("")}</ul></div>`
    : "";
  showModal(`
    <div class="modal-head">
      <div><p class="stage-eyebrow">First Mate briefing</p><h2 class="modal-title">${c.title}</h2></div>
      <button type="button" class="icon-btn" onclick="closeModal()" aria-label="Close">${uiIcon("close")}</button>
    </div>
    <div class="modal-section"><h3>${uiIcon("info")} Overview</h3><p>${c.body}</p></div>
    ${stepsHtml}
    ${termsHtml}
    <div class="modal-section"><h3>${uiIcon("lightbulb")} Advice</h3><p>${c.tip}</p></div>
    <div class="modal-footer">
      <div class="modal-footer-end">
        <button type="button" class="btn btn-secondary" onclick="showInstructions()">Full guide</button>
        <button type="button" class="btn btn-primary" onclick="closeModal()" data-autofocus>Got it</button>
      </div>
    </div>
  `);
}

function showUpgradesModal() {
  const chunks = [];
  if (game.equippedModules.length) {
    chunks.push(
      `<div class="modal-section"><h3>Modules (${game.equippedModules.length}/${getMaxModuleSlots()})</h3>${game.equippedModules.map((m) => `<div class="line-row"><span class="line-left">${gameIcon(m.id, "art-md")}<div><strong>${m.name}</strong><div class="item-desc">${m.desc}</div></div></span></div>`).join("")}</div>`,
    );
  }
  if (game.relics.length) {
    chunks.push(
      `<div class="modal-section"><h3>Relics (${game.relics.length})</h3>${game.relics.map((id) => `<div class="line-row"><span class="line-left">${gameIcon(id, "art-md")}<div><strong>${RELICS[id].name}</strong><div class="item-desc">${RELICS[id].desc}</div></div></span></div>`).join("")}</div>`,
    );
  }
  if (game.banes.length) {
    chunks.push(
      `<div class="modal-section"><h3>Banes (${game.banes.length})</h3>${game.banes.map((id) => `<div class="line-row"><span class="line-left">${gameIcon(id, "art-md")}<div><strong class="text-danger-strong">${BANES[id].name}</strong><div class="item-desc">${BANES[id].desc}</div></div></span></div>`).join("")}</div>`,
    );
  }
  showModal(`
    <div class="modal-head">
      <div><p class="stage-eyebrow">Vessel loadout</p><h2 class="modal-title">Modules, relics, and banes</h2></div>
      <button type="button" class="icon-btn" onclick="closeModal()" aria-label="Close">${uiIcon("close")}</button>
    </div>
    ${chunks.length ? chunks.join("") : `<p class="modal-body-text">No modules, relics, or banes yet. Earn relics from Elite orders and draft modules at the Dock.</p>`}
    <div class="modal-footer"><div class="modal-footer-end"><button type="button" class="btn btn-primary" onclick="closeModal()" data-autofocus>Close</button></div></div>
  `);
}

function voyageReceipt() {
  const s = game.lastSettlement;
  if (!s) return "";
  return `<details class="voyage-receipt">
    <summary>Voyage ${s.round} settled · ${s.shipped} shipped · ${s.balance}g carried forward</summary>
    <div><span>Revenue <strong>${s.revenue}g</strong></span>
      <span>Costs <strong>${s.costs}g</strong></span>
      <span>Income tax <strong>${s.tax}g</strong></span>
      <span>Net <strong>${formatSignedGold(s.revenue-s.costs-s.tax)}</strong></span></div>
  </details>`;
}

function showLogModal() {
  const html =
    logs
      .slice(-80)
      .map((m) => `<div class="log-line">${escapeHtml(m)}</div>`)
      .join("") ||
    `<p class="modal-body-text">Your voyage notes will appear here.</p>`;
  showModal(`
    <div class="modal-head">
      <div><p class="stage-eyebrow">Voyage ${game.currentRound} of ${game.maxRounds}</p><h2 class="modal-title">Captain's log</h2></div>
      <button type="button" class="icon-btn" onclick="closeModal()" aria-label="Close">${uiIcon("close")}</button>
    </div>
    <div class="log-list">${voyageReceipt()}${html}</div>
    <div class="modal-footer"><div class="modal-footer-end"><button type="button" class="btn btn-primary" onclick="closeModal()" data-autofocus>Close</button></div></div>
  `);
}

function showOrderDetailModal(id) {
  const o = game.customerCards[id];
  if (!o) return;
  const prev = getOrderPreview(o);
  showModal(`
    <div class="modal-head">
      <div><p class="stage-eyebrow">${o.demandPort}</p><h2 class="modal-title">Order price breakdown</h2></div>
      <button type="button" class="icon-btn" onclick="closeModal()" aria-label="Close">${uiIcon("close")}</button>
    </div>
    <div class="summary-card card">
      <div class="summary-row"><span>Order reward</span><span class="val">${prev.reward}g</span></div>
      <div class="summary-row"><span>Freight cost</span><span class="val${prev.transport > 0 ? " is-neg" : ""}">${prev.transport > 0 ? `-${prev.transport}g` : "0g"}</span></div>
      ${prev.totalVat > 0 ? `<div class="summary-row"><span>VAT</span><span class="val is-neg">-${prev.totalVat}g</span></div>` : ""}
      ${hasRelic("jade_abacus") ? `<div class="summary-row"><span>Jade Abacus</span><span class="val is-pos">+4g</span></div>` : ""}
      <div class="summary-row is-total"><span>Net margin</span><span class="val ${netGoldTone(prev.netProfit)}">${formatSignedGold(prev.netProfit)}</span></div>
    </div>
    <p class="modal-footnote">Net gold is the delivery payout after freight and VAT, including applicable fixed bonuses. Cargo purchases and end of voyage tax are separate. Random effects may change the payout.</p>
    <div class="modal-footer"><div class="modal-footer-end"><button type="button" class="btn btn-primary" onclick="closeModal()" data-autofocus>Close</button></div></div>
  `);
}

function getPendingObligations() {
  const inYard = [4, "module_draft", "module_swap"].includes(game.phase);
  const settled = inYard || game.phase === 3;
  const wages = settled ? 0 : wageBill();
  const maint = inYard || game.maintenancePaid ? 0 : getEffectiveMaintCost();
  const tax = inYard && !game._mpFinalSettled
    ? calcIncomeTax(game.roundRevenue - game.roundCosts) : 0;
  return { wages, maint, tax, total: wages + maint + tax };
}

function remainingGold(value) {
  return value >= 0 ? `${value}g left` : `${-value}g short`;
}

function dockProjection() {
  const { wages, maint } = getPendingObligations();
  const afterWages = game.money - wages;
  const after = afterWages - maint;
  const shortage = Math.max(0, 1 - afterWages, -after);
  return { wages, maint, after, shortage };
}

function reviewDock() {
  const { wages, maint, shortage } = dockProjection();
  const atOrders = game.phase === 2;
  const mp = isMpActive();
  const phase = game.phase;
  const round = game.currentRound;
  showModal(`
    <div class="modal-head">
      <div><p class="stage-eyebrow">Voyage ${round} · Treasury warning</p>
        <h2 class="modal-title">${atOrders ? "Leave trading short of gold?" : "Declare bankruptcy?"}</h2></div>
      <button type="button" class="icon-btn" onclick="closeModal()" aria-label="Close">${uiIcon("close")}</button>
    </div>
    <p class="modal-body-text">You have ${game.money}g. ${wages ? `Wages cost ${wages}g. ` : ""}Maintenance costs ${maint}g.
      You need ${shortage}g more to survive. ${atOrders ? "Docking closes your orders and commits the fleet to these costs." : "The fleet cannot pay the bill."}
      ${mp ? "Your fleet will be out of the match." : "Your run will end."}</p>
    <div class="modal-footer">
      <button type="button" class="btn btn-secondary" data-autofocus onclick="closeModal()">${atOrders ? "Return to orders" : "Go back"}</button>
      <button type="button" class="btn btn-danger" id="accept-shortfall">${atOrders ? "Dock anyway" : "End run"}</button>
    </div>`);
  document.getElementById("accept-shortfall").onclick = () => {
    closeModal();
    if (game.phase === phase && game.currentRound === round) nextPhase(true);
  };
}

let lastModalFocus = null;
function getFocusable(container) {
  if (!container) return [];
  return [
    ...container.querySelectorAll(
      'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
    ),
  ].filter((el) => el.offsetParent !== null);
}
function showModal(html, opts = {}) {
  const root = document.getElementById("modal-root");
  if (!root) return;
  if (!root.innerHTML.trim()) lastModalFocus = document.activeElement;
  root.innerHTML = `<div class="modal-backdrop" onclick="if(event.target===this)closeModal()"><div class="modal-card${opts.size === "lg" ? " modal-lg" : ""}" role="dialog" aria-modal="true">${html}</div></div>`;
  const modalCard = root.querySelector(".modal-card");
  if (modalCard) {
    const head = modalCard.querySelector(":scope > .modal-head");
    const body = document.createElement("div");
    body.className = "modal-body";
    const foot = modalCard.querySelector(":scope > .modal-footer");
    const form = modalCard.querySelector(":scope > form");
    if (foot) {
      const between = [];
      let node = head
        ? head.nextElementSibling
        : modalCard.firstElementChild;
      while (node && node !== foot) {
        between.push(node);
        node = node.nextElementSibling;
      }
      between.forEach((n) => body.appendChild(n));
      modalCard.insertBefore(body, foot);
    } else if (form) {
      const formFoot = form.querySelector(":scope > .modal-footer");
      if (formFoot) {
        const between = [];
        let node = form.firstElementChild;
        while (node && node !== formFoot) {
          between.push(node);
          node = node.nextElementSibling;
        }
        between.forEach((n) => body.appendChild(n));
        form.insertBefore(body, formFoot);
      } else {
        while (form.firstChild) body.appendChild(form.firstChild);
        form.appendChild(body);
      }
    } else {
      const between = [];
      let node = head
        ? head.nextElementSibling
        : modalCard.firstElementChild;
      while (node) {
        between.push(node);
        node = node.nextElementSibling;
      }
      between.forEach((n) => body.appendChild(n));
      modalCard.appendChild(body);
    }
    body.scrollTop = 0;
    const title = modalCard.querySelector(".modal-title");
    if (title) {
      if (!title.id) title.id = "pm-modal-title";
      modalCard.setAttribute("aria-labelledby", title.id);
    }
  }
  const focusTarget =
    root.querySelector(".modal-card .icon-btn") ||
    root.querySelector("[data-autofocus]") ||
    root.querySelector(".modal-card button");
  if (focusTarget) focusTarget.focus({ preventScroll: true });
}

function closeModal() {
  const root = document.getElementById("modal-root");
  if (!root || !root.innerHTML.trim()) return;
  root.innerHTML = "";
  if (
    lastModalFocus &&
    document.contains(lastModalFocus) &&
    typeof lastModalFocus.focus === "function"
  )
    lastModalFocus.focus();
  lastModalFocus = null;
}

function showRumorBoard() {
  const cost = getEffectiveIntelCost();
  const noMore = game.phase2DemandTags.length === 0;
  const canAfford = game.money >= cost;
  const perPurchase = hasModule("brokers_network") ? 2 : 1;
  const willReveal = Math.min(perPurchase, game.phase2DemandTags.length);
  const extra =
    !noMore && hasModule("brokers_network")
      ? " Broker Network reveals up to 2 orders per purchase."
      : "";
  const revealText =
    willReveal === 1
      ? "1 upcoming order"
      : `${willReveal} upcoming orders`;
  const purchaseText = noMore
    ? "No upcoming orders remain to reveal."
    : `Each purchase reveals ${revealText} so you know what to buy. Cost: ${cost}g.${extra}`;
  const buyLabel = willReveal === 1 ? "Buy rumor" : "Buy rumors";
  showModal(`
    <div class="modal-head">
      <div><p class="stage-eyebrow">Port market</p><h2 class="modal-title">Broker rumors</h2></div>
      <button type="button" class="icon-btn" onclick="closeModal()" aria-label="Close">${uiIcon("close")}</button>
    </div>
    <p class="modal-body-text">${purchaseText}</p>
    <button type="button" class="btn btn-primary btn-block" onclick="purchaseIntel(); showRumorBoard()" ${noMore || !canAfford ? "disabled" : ""}>
      ${noMore ? "No more rumors this voyage" : canAfford ? `${buyLabel} · ${cost}g` : `Need ${cost}g`}
    </button>
    <div class="modal-section">
      <h3>${uiIcon("sparkle")} Known demand (${game.revealedIntel.length})</h3>
      ${game.revealedIntel.length ? game.revealedIntel.map((i) => `<div class="line-row"><span class="line-left">${gameIcon(i.item, "art-xs")}<span>${i.port}</span></span><span class="line-right">Wants ${i.item}</span></div>`).join("") : `<p>No rumors yet.</p>`}
    </div>
    <div class="modal-footer"><div class="modal-footer-end"><button type="button" class="btn btn-secondary" onclick="closeModal()">Close</button></div></div>
  `);
}

function showAchievementsModal() {
  const meta = getMetaStats();
  const unlocked = meta.unlocked || [];
  const info = getRankInfo();
  const next = getNextUnlock(info.rank);
  const fleet = [
    ...CAPTAINS.map((c) => ({
      id: c.id,
      name: c.name,
      rank: c.unlockRank,
    })),
    ...SHIP_TYPES.map((s) => ({
      id: s.id,
      name: s.name,
      rank: s.unlockRank,
    })),
  ].sort((a, b) => a.rank - b.rank || a.name.localeCompare(b.name));
  showModal(
    `
    <div class="modal-head">
      <div><p class="stage-eyebrow">Progress</p><h2 class="modal-title">Rank and trophies</h2></div>
      <button type="button" class="icon-btn" onclick="closeModal()" aria-label="Close">${uiIcon("close")}</button>
    </div>
    <div class="modal-section">
      <div class="rank-row"><span>Captain Rank ${info.rank}</span><span>${info.totalXp} / ${info.nextFloor} XP</span></div>
      <div class="progress-track"><div class="progress-fill" style="width:${info.pct}%"></div></div>
      <p class="rank-sub">Best Reputation: ${meta.bestScore || 0} · Runs cleared: ${meta.runs || 0}${next ? ` · Next unlock at Rank ${next.rank}` : ""}</p>
    </div>
    <span class="section-label">Captain and ship unlocks</span>
    <div class="fleet-grid">
      ${fleet
        .map((f) => {
          const open = info.rank >= f.rank;
          return `<div class="fleet-row${open ? "" : " is-locked"}"><span class="fleet-row-left">${gameIcon(f.id, "art-sm")}<span>${f.name}</span></span><span class="chip${open ? " chip-jade" : ""}">${open ? "Unlocked" : `Rank ${f.rank}`}</span></div>`;
        })
        .join("")}
    </div>
    <span class="section-label">Trophies</span>
    <div class="trophy-grid">
      ${ACHIEVEMENTS.map((a) => {
        const ok = unlocked.includes(a.id);
        return `<div class="trophy-card${ok ? " is-unlocked" : ""}">${gameIcon(a.id, "art-lg")}<div><div class="trophy-name">${a.name}</div><div class="trophy-desc">${a.desc}</div></div></div>`;
      }).join("")}
    </div>
    <div class="modal-footer"><div class="modal-footer-end"><button type="button" class="btn btn-primary" onclick="closeModal()" data-autofocus>Close</button></div></div>
  `,
    { size: "lg" },
  );
}

function showInstructions() {
  showModal(
    `
    <div class="modal-head">
      <div><p class="stage-eyebrow">How to play</p><h2 class="modal-title">Quick guide to the Silk Road</h2></div>
      <button type="button" class="icon-btn" onclick="closeModal()" aria-label="Close">${uiIcon("close")}</button>
    </div>
    <div class="modal-section"><h3>${uiIcon("trophy")} Goal</h3><p>Complete ${MAX_ROUNDS} voyages without going bankrupt. Reputation is your score; orders and cleared voyages grant XP toward Captain Rank.</p></div>
    <div class="modal-section"><h3>${uiIcon("map")} Four steps per voyage</h3><ul><li><strong>Route:</strong> choose a sea lane and temporary boon.</li><li><strong>Cargo:</strong> buy raw goods and optionally hire artisans to craft goods. Artisan tasks finish at the Dock and their wages are paid automatically on arrival.</li><li><strong>Orders:</strong> ship orders for gold and Reputation. Standard product orders charge VAT on estimated profit; Elite orders do not.</li><li><strong>Dock:</strong> confirm ship maintenance, then upgrade your vessel and draft or swap a module.</li></ul></div>
    <div class="modal-section"><h3>${uiIcon("info")} Key terms</h3><ul><li><strong>Cargo:</strong> goods in your hold. Raw goods are Hemp, Silk, and Tea. Crafted goods are Linen Clothes, Cotton Clothes, Brocade, and Sachet.</li><li><strong>Upkeep:</strong> artisan wages plus ship maintenance, paid at the Dock.</li><li><strong>Freight:</strong> the shipping fee on every order. Ship upgrades lower it.</li><li><strong>Net margin:</strong> order reward minus freight and VAT. Green means profit.</li><li><strong>Safe or Short:</strong> whether your gold covers upcoming upkeep.</li><li><strong>Elite order:</strong> needs one raw good and one crafted good, grants +25 Reputation and a Relic, or 35 bonus Reputation instead of a Relic if all Relics are owned.</li><li><strong>Surge order:</strong> pays 25% more gold.</li><li><strong>Help on every screen:</strong> each screen explains what to do under its title. Select Guide for a First Mate briefing with steps and key terms.</li></ul></div>
    <div class="modal-section"><h3>${uiIcon("scale")} Watch upkeep</h3><p>Upkeep is artisan wages plus ship maintenance. Your ship panel and top bar always show whether you are Safe or Short on upkeep.</p></div>
    <div class="modal-section"><h3>${uiIcon("sparkle")} Relics and surges</h3><p>Surge orders pay +25% gold. Elite orders require a raw good and a crafted good, grant +25 Reputation, and award a Relic, or 35 bonus Reputation instead of a Relic if all Relics are owned. Clearing Voyage 4 also awards a free Milestone Relic (or 35 bonus Reputation if all Relics are owned). Captains and ships unlock across runs through Rank.</p></div>
    <div class="modal-section"><h3>${uiIcon("users")} Multiplayer</h3><p>Play a 2P Duel or join a public room for 2 to 5 captains. Phases advance when every active captain is ready, and a captain who goes bankrupt waits for the others to finish.</p></div>
    <div class="modal-section"><h3>${uiIcon("bookmark")} Saving and shortcuts</h3><p>Solo runs save manually on this device. Press Ctrl+S to save and resume from the Solo tab, Ctrl+N to advance on Cargo, Artisans, Orders, Settlement, and Shipyard screens, Ctrl+R to restart a solo run or leave a match, F1 for this guide, and Esc to close a window. Multiplayer runs sync with the server.</p></div>
    <div class="modal-footer"><div class="modal-footer-end"><button type="button" class="btn btn-primary" onclick="closeModal()" data-autofocus>Got it</button></div></div>
  `,
    { size: "lg" },
  );
}

function showTips() {
  showModal(`
    <div class="modal-head">
      <div><p class="stage-eyebrow">Strategy</p><h2 class="modal-title">Tips for your next run</h2></div>
      <button type="button" class="icon-btn" onclick="closeModal()" aria-label="Close">${uiIcon("close")}</button>
    </div>
    <div class="modal-section"><ul>
      <li>Fill raw goods orders in voyages 1 and 2 to build a safe gold buffer.</li>
      <li>Watch your safe to spend balance before making big market purchases.</li>
      <li>Buy a Broker rumor before shopping to target guaranteed port demand.</li>
      <li>Upgrade to Level 1 early to raise your freight discount and unlock a module bay.</li>
      <li>Elite orders need a raw good and a crafted good. They grant +25 Reputation and a Relic, or 35 bonus Reputation instead of a Relic if all Relics are owned.</li>
      <li>Stuck on a screen? Open Guide in the header for a First Mate briefing with steps and key terms.</li>
    </ul></div>
    <div class="modal-footer"><div class="modal-footer-end"><button type="button" class="btn btn-primary" onclick="closeModal()" data-autofocus>Got it</button></div></div>
  `);
}

const TUTORIAL_STEPS = [
  {
    icon: "ship",
    title: "Welcome aboard",
    content: `<p>PortMasters is a trading game across the Silk Road. Complete ${MAX_ROUNDS} voyages to build gold, earn Reputation, and unlock new Captains and Ships.</p>`,
  },
  {
    icon: "map",
    title: "Four steps each voyage",
    content: `<ul><li><strong>Route:</strong> pick a sea lane and temporary boon.</li><li><strong>Cargo:</strong> buy goods and optionally craft with artisans.</li><li><strong>Orders:</strong> deliver cargo for gold and Reputation.</li><li><strong>Dock:</strong> pay upkeep and upgrade your vessel.</li></ul>`,
  },
  {
    icon: "coin",
    title: "Keep gold above upkeep",
    content: `<p>Wages and maintenance are paid at the Dock. Your top bar and ship panel always show whether you are <strong>Safe</strong> or <strong>Short</strong> on upkeep.</p>`,
  },
  {
    icon: "package",
    title: "Orders drive profit",
    content: `<p>Check the <strong>Net margin</strong> on every order. Green means profit. Surge orders pay +25%, and Elite orders grant +25 Reputation and a Relic, or 35 bonus Reputation instead of a Relic if all Relics are owned.</p>`,
  },
  {
    icon: "book",
    title: "Help on every screen",
    content: `<p>Each voyage screen explains what to do under its title. Select <strong>Guide</strong> in the header for a First Mate briefing with steps and key terms. Open <strong>Guide</strong> in the harbor bar or <strong>How to play</strong> in the menu for the full guide.</p>`,
  },
  {
    icon: "star",
    title: "Rank up between runs",
    content: `<p>Every run awards XP, even if you go bankrupt. Higher Ranks unlock new Captains and Ships permanently.</p>`,
  },
];

function showTutorial(step = 0) {
  const total = TUTORIAL_STEPS.length;
  const safeStep = Math.max(0, Math.min(step, total - 1));
  const s = TUTORIAL_STEPS[safeStep];
  const isLast = safeStep === total - 1;
  showModal(`
    <div class="modal-head">
      <div><p class="stage-eyebrow">Quick tour · ${safeStep + 1} of ${total}</p><h2 class="modal-title">${s.title}</h2></div>
      <button type="button" class="icon-btn" onclick="closeTutorial()" aria-label="Close tour">${uiIcon("close")}</button>
    </div>
    <div class="tutorial-icon-box">${uiIcon(s.icon)}</div>
    <div class="modal-body-text">${s.content}</div>
    <div class="modal-footer">
      <div class="tutorial-dots" aria-hidden="true">${TUTORIAL_STEPS.map((_, i) => `<span class="tutorial-dot${i === safeStep ? " is-active" : ""}"></span>`).join("")}</div>
      <div class="modal-footer-end">
        ${safeStep > 0 ? `<button type="button" class="btn btn-secondary btn-sm" onclick="showTutorial(${safeStep - 1})">Back</button>` : ""}
        ${isLast ? `<button type="button" class="btn btn-primary btn-sm" onclick="closeTutorial()" data-autofocus>Done</button>` : `<button type="button" class="btn btn-primary btn-sm" onclick="showTutorial(${safeStep + 1})" data-autofocus>Next</button>`}
      </div>
    </div>
  `);
}

function closeTutorial() {
  closeModal();
}
