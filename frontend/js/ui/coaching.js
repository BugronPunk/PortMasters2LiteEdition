"use strict";

const STAGES = [
  { id: "route", label: "Route", sub: "Lane & Boon", phases: ["sea_lane", 5] },
  {
    id: "cargo",
    label: "Cargo",
    sub: "Market & Artisans",
    phases: [1, "worker_mgmt"],
  },
  { id: "orders", label: "Orders", sub: "Sea & Ports", phases: ["event", 2] },
  {
    id: "dock",
    label: "Dock",
    sub: "Upkeep & Shipyard",
    phases: [3, 4, "module_draft", "module_swap"],
  },
];

function isSoloMode() {
  if (isMpActive()) return false;
  return (
    game.phase === 0 || game.phase === "endgame" || game.phase === "bankruptcy"
  );
}

function getStageIndex(phase = game.phase) {
  if (isSoloMode()) return -1;
  return STAGES.findIndex((s) => s.phases.includes(phase));
}

function getGuidedDoneKey() {
  const u =
    PM.user && PM.user.username ? PM.user.username.toLowerCase() : "guest";
  return `portmasters_guided_done_${u}`;
}

function hasCompletedGuided() {
  try {
    if (localStorage.getItem(getGuidedDoneKey()) === "1") return true;
  } catch {}
  return (PM.user?.runs_cleared || 0) > 0;
}

function markGuidedDone() {
  try {
    localStorage.setItem(getGuidedDoneKey(), "1");
  } catch {}
}

function shouldStartGuided() {
  if (PM.guidedPref !== null && PM.guidedPref !== undefined) {
    return !!PM.guidedPref;
  }
  return !hasCompletedGuided();
}

function toggleHubGuided() {
  PM.guidedPref = !shouldStartGuided();
  render();
}

function isGuidedActive() {
  return (
    !!game.guidedMode && !isMpActive() && !game.gameOver && game.phase !== 0
  );
}

function toggleGuidedDuringRun() {
  if (isMpActive() || game.phase === 0) return;
  game.guidedMode = !game.guidedMode;
  if (!game.guidedMode) {
    markGuidedDone();
    showToast(
      "First Mate guide hidden. Turn it back on anytime from the menu.",
      "teal",
    );
  } else {
    showToast("First Mate guide enabled for this voyage.", "emerald");
  }
  render();
}

function getBoonFit(boon) {
  if (!boon) return { tone: "muted", label: "Voyage Boon" };
  const artisanCount =
    game.weavers.length + game.masterWeavers.length + game.sachetMakers.length;
  const silkStock =
    (game.inventory.Silk || 0) +
    (game.inventory.Brocade || 0) +
    (game.inventory["Cotton Clothes"] || 0) +
    (game.inventory.Sachet || 0);
  switch (boon.id) {
    case "emergency_loan":
      return game.money < 65
        ? { tone: "jade", label: "Great fit · boosts low Gold" }
        : { tone: "gilt", label: "Flexible Gold boost" };
    case "silk_wind":
      return silkStock >= 4
        ? { tone: "jade", label: `Fits your ${silkStock} Silk goods` }
        : { tone: "muted", label: "Best with Silk stock" };
    case "hemp_monopoly":
      return (game.inventory.Hemp || 0) < 6 || game.weavers.length > 0
        ? { tone: "jade", label: "Good for stocking Hemp" }
        : { tone: "muted", label: "Hold already has Hemp" };
    case "artisan_inspiration":
    case "master_apprentice":
      return artisanCount > 0
        ? {
            tone: "jade",
            label: `Fits your ${artisanCount === 1 ? "1 artisan" : `${artisanCount} artisans`}`,
          }
        : { tone: "warn", label: "0 artisans hired" };
    case "merchant_charm":
      return game.money >= 55
        ? { tone: "jade", label: "Strong with your Gold" }
        : { tone: "muted", label: "Best when buying lots" };
    case "golden_manifest":
      return { tone: "jade", label: "Strong all round" };
    case "favorable_tides":
      return { tone: "jade", label: "Helps every order" };
    case "tax_shelter":
      return game.currentRound >= 3
        ? { tone: "gilt", label: "Saves big Income tax" }
        : { tone: "muted", label: "Mild early impact" };
    default:
      return { tone: "muted", label: "This voyage only" };
  }
}

function getModuleFit(mod) {
  if (!mod) return { tone: "muted", label: "Permanent Ship Module" };
  const artisanCount =
    game.weavers.length + game.masterWeavers.length + game.sachetMakers.length;
  const silkStock =
    (game.inventory.Silk || 0) +
    (game.inventory.Brocade || 0) +
    (game.inventory["Cotton Clothes"] || 0) +
    (game.inventory.Sachet || 0);
  switch (mod.id) {
    case "smugglers_hold":
      return { tone: "jade", label: "Strong economy pick" };
    case "bulk_hauler":
      return game.shipLevel >= 3
        ? { tone: "jade", label: "No downside at Hull Level 3" }
        : { tone: "gilt", label: "Upgrade Ship early" };
    case "artisans_workshop":
      return artisanCount > 0
        ? {
            tone: "jade",
            label: `Boosts your ${artisanCount === 1 ? "artisan" : "artisans"}`,
          }
        : { tone: "warn", label: "0 artisans hired yet" };
    case "tax_evasion":
      return { tone: "gilt", label: "High savings, carries risk" };
    case "silk_monopoly":
      return silkStock >= 3
        ? { tone: "jade", label: "No downside · Silk match" }
        : { tone: "jade", label: "No downside · specialty" };
    case "brokers_network":
      return { tone: "jade", label: "No downside · smart Rumors" };
    case "salvage_crane":
      return { tone: "jade", label: "No downside · free refunds" };
    case "overdrive_engine":
      return game.money >= 60
        ? { tone: "gilt", label: "Adds +10g Ship maintenance" }
        : { tone: "warn", label: "Heavy +10g Ship maintenance" };
    default:
      return { tone: "muted", label: "Permanent Ship Module" };
  }
}

function getGuidedBrief() {
  if (!isGuidedActive()) return null;
  const reserve = getPendingObligations();
  const safe = game.money >= reserve.total;
  const spendable = game.money - reserve.total;
  switch (game.phase) {
    case "sea_lane":
      return {
        stepLabel: "Step 1 of 8 · Sea Lane",
        text: "Each voyage begins with a Sea Lane. Calm Tradewinds is safest on Voyage 1 with normal prices and fewer storms. Select it, then confirm below.",
        targetFocusKey:
          _draftSelection.sea_lane === "tradewind"
            ? "stage-continue"
            : "draft-lane-tradewind",
        codexTab: "flow",
      };
    case 5:
      return {
        stepLabel: "Step 2 of 8 · Voyage Boon",
        text: "Voyage Boons are free bonuses lasting this voyage only. Check the fit badge on each card, pick one, then confirm below.",
        targetFocusKey: "stage-continue",
        codexTab: "modifiers",
      };
    case 1:
      if (game.purchasedCards.size === 0) {
        return {
          stepLabel: "Step 3 of 8 · Cargo Market",
          text: safe
            ? `Buy goods to fill Port Orders next. You have ${spendable}g Safe above Upkeep, or buy a Broker Rumor to preview guaranteed demand.`
            : "Gold is tight for Dock Upkeep. Skip buying unless ready orders will cover Upkeep.",
          targetFocusKey:
            game.phase2DemandTags.length && safe
              ? "market-rumors"
              : "stage-continue",
          codexTab: "flow",
        };
      }
      return {
        stepLabel: "Step 3 of 8 · Cargo Market",
        text: safe
          ? `Stocked up with ${spendable}g still Safe above Upkeep. Buy another lot if useful, or click Artisans below to continue.`
          : "Gold is close to Upkeep. Click Artisans below to move toward Port Orders.",
        targetFocusKey: "stage-continue",
        codexTab: "flow",
      };
    case "worker_mgmt": {
      const artisans = [
        ...game.weavers,
        ...game.masterWeavers,
        ...game.sachetMakers,
      ];
      const idle = artisans.some((w) => !w.task);
      if (!artisans.length) {
        return {
          stepLabel: "Step 4 of 8 · Artisans (Optional)",
          text: "Artisans craft raw goods into Crafted goods delivered at Dock for the NEXT voyage, and charge wages. Skip on Voyage 1 to keep Upkeep low.",
          targetFocusKey: "stage-continue",
          codexTab: "recipes",
        };
      }
      if (idle) {
        return {
          stepLabel: "Step 4 of 8 · Artisans",
          text: "Idle artisans still collect wages at Dock. Assign a craft if you have raw goods (arrives at Dock for Voyage 2), or sail on below.",
          targetFocusKey: "stage-continue",
          codexTab: "recipes",
        };
      }
      return {
        stepLabel: "Step 4 of 8 · Artisans",
        text: "Tasks assigned. Crafted goods will land in your hold at Dock for Voyage 2. Click Port Orders below to set sail.",
        targetFocusKey: "stage-continue",
        codexTab: "recipes",
      };
    }
    case "event":
      if (game.eventOutcome) {
        return {
          stepLabel: "Step 5 of 8 · Encounter Outcome",
          text: "Outcome applied to your Ship. Review the fleet changes on the right, then continue to Port Orders.",
          targetFocusKey: "stage-continue",
          codexTab: "flow",
        };
      }
      return {
        stepLabel: "Step 5 of 8 · Maritime Encounter",
        text: "An open sea event interrupts the voyage. Compare the colored Cost, Gain, and Risk badges on each choice before deciding.",
        targetFocusKey: "",
        codexTab: "modifiers",
      };
    case 2: {
      const firstReady = game.customerCards.find(orderCanFulfill);
      if (firstReady) {
        return {
          stepLabel: "Step 6 of 8 · Port Orders",
          text: "Green cards are ready now. Shipping orders earns Net Gold to pay Upkeep and Reputation to win. Ship ready orders, then sail to Dock.",
          targetFocusKey: `order-complete-${firstReady.id}`,
          codexTab: "flow",
        };
      }
      return {
        stepLabel: "Step 6 of 8 · Port Orders",
        text: "No more ready orders this voyage. Click Sail to dock below to settle Upkeep and enter the Shipyard.",
        targetFocusKey: "stage-continue",
        codexTab: "flow",
      };
    }
    case 3:
      return {
        stepLabel: "Step 7 of 8 · Dock Settlement",
        text: "Workshop crafts arrive now and Upkeep is settled. Pay Ship maintenance below to enter the Shipyard.",
        targetFocusKey: "stage-continue",
        codexTab: "flow",
      };
    case 4: {
      const openBay = getMaxModuleSlots() > game.equippedModules.length;
      const canUpgrade =
        game.shipLevel < 3 &&
        game.money >=
          game.shipUpgradeCost[game.shipLevel] + game.shipUpgradePenalty;
      if (openBay) {
        return {
          stepLabel: "Step 8 of 8 · Shipyard",
          text: "You have an open Module Bay, and drafting a Ship Module is completely FREE (0g). Click Draft module on the right before departing.",
          targetFocusKey: "ship-draft",
          codexTab: "modifiers",
        };
      }
      if (canUpgrade) {
        return {
          stepLabel: "Step 8 of 8 · Shipyard",
          text: "Ship upgrades raise Hull Level, cutting Freight by 5g and opening a Module Bay. Upgrade if you can spare the Gold, or sail on to Voyage 2.",
          targetFocusKey: "ship-upgrade",
          codexTab: "modifiers",
        };
      }
      return {
        stepLabel: "Step 8 of 8 · Shipyard",
        text: "Upkeep is settled and your Ship is ready. Click Set sail below to finish your guided Voyage 1.",
        targetFocusKey: "stage-continue",
        codexTab: "flow",
      };
    }
    case "module_draft":
      return {
        stepLabel: "Step 8 of 8 · Free Module Draft",
        text: "Ship Modules are permanent and occupy 1 Module Bay. Compare the green Gain against any red Tradeoff, then install below.",
        targetFocusKey: "stage-continue",
        codexTab: "modifiers",
      };
    case "module_swap":
      return {
        stepLabel: "Step 8 of 8 · Replace Module",
        text: "All Module Bays are full. Pick an installed Ship Module to replace; its old bonus and tradeoff are both removed.",
        targetFocusKey: "",
        codexTab: "modifiers",
      };
    default:
      return null;
  }
}

function renderCoachStripHTML() {
  const brief = getGuidedBrief();
  if (!brief) return "";
  return `<div class="coach-strip" role="note" aria-label="First Mate guide">
    <span class="coach-badge">${uiIcon("compass")}<span>${brief.stepLabel}</span></span>
    <p class="coach-text">${brief.text}</p>
    <div class="coach-actions">
      <button type="button" class="coach-link" onclick="showCodex('${brief.codexTab || "flow"}')">Manual</button>
      <button type="button" class="coach-link is-muted" onclick="toggleGuidedDuringRun()">Hide</button>
    </div>
  </div>`;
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
        title: "Choose a Sea Lane",
        codexTab: "flow",
        body: "Sets Freight, order bonuses, Imperial Tariffs, and Maritime Encounter odds for this voyage only.",
        steps: [
          "Compare each Sea Lane's green benefits against its encounter chance and tariffs.",
          "Select a Sea Lane card, then confirm in the bottom bar.",
          "On Voyage 1, Calm Tradewinds is the safest route to learn the loop.",
        ],
        terms: [
          "Freight: shipping fee deducted from every Port Order.",
          "Encounter chance: probability of a Maritime Encounter before Port Orders.",
        ],
        tip:
          game.currentRound === 1
            ? "Calm Tradewinds is the safest route for your first run."
            : "Higher risk lanes pay more when your Gold reserve is healthy.",
      };
    case 5:
      return {
        title: "Pick a Voyage Boon",
        codexTab: "modifiers",
        body: "Free temporary bonus that lasts for this voyage only and has no downside.",
        steps: [
          "Check the fit badge on each card to see how well it matches your current hold and artisans.",
          "Select one card, then confirm in the bottom bar.",
          "Reroll costs 5g. With Ivory Dice, your first Boon reroll each voyage is free.",
        ],
        terms: [
          "Voyage Boon: expires at the end of this voyage. Permanent powers come from Ship Modules and Relics.",
        ],
        tip: "Guild Credit helps when Gold is low. Golden Manifest boosts both Gold and Reputation.",
      };
    case 1:
      return {
        title: "Cargo Market",
        codexTab: "flow",
        body: "Buy goods the ports will request in Port Orders. Raw goods are affordable and pay no VAT; Crafted goods bring bigger rewards.",
        steps: [
          "Check the Surge chip in the header. Orders matching that port or good pay +25% Gold this voyage.",
          "Buy a Broker Rumor to reveal guaranteed Port Orders before spending.",
          "Keep reserves 1 unbought market lot for the next voyage.",
          "Watch Safe or Short so you keep enough Gold for Dock Upkeep.",
        ],
        terms: [
          "Raw goods: Hemp, Silk, and Tea. Crafted goods: Linen Clothes, Cotton Clothes, Brocade, and Sachet.",
          "Upkeep: Artisan wages plus Ship maintenance, paid at Dock Settlement.",
          safe
            ? `Safe to spend: ${spendable}g after setting aside ${reserve.total}g Upkeep.`
            : `You are ${Math.abs(spendable)}g short of ${reserve.total}g Upkeep.`,
        ],
        tip: safe
          ? `You can spend up to ${spendable}g and still cover ${reserve.total}g Upkeep.`
          : `You are ${Math.abs(spendable)}g short of Upkeep.`,
      };
    case "worker_mgmt":
      return {
        title: "Artisan Workshop (Optional)",
        codexTab: "recipes",
        body: "Convert raw goods into higher value Crafted goods. Materials leave now; Crafted goods arrive at Dock for the next voyage.",
        steps: [
          "Hire artisans only if you plan to assign them; every hired artisan collects wages at Dock.",
          "Click a craft recipe button to assign an idle artisan.",
          "Finished Crafted goods arrive at Dock Settlement after Port Orders, ready for the next voyage.",
          "Skilled artisans (marked with a star) double base craft output.",
        ],
        terms: [
          "Weaver (8g): Linen Clothes or Cotton Clothes.",
          "Master Artisan (12g): Linen Clothes, Cotton Clothes, or Brocade.",
          "Sachet Maker (20g): Sachet.",
          "Severance: releasing an idle artisan pays 1 voyage wage.",
        ],
        tip: "On Voyage 1, skipping artisans keeps Upkeep low while you build Gold.",
      };
    case "event":
      return {
        title: "Maritime Encounter",
        codexTab: "modifiers",
        body: "An open sea event interrupts the voyage before Port Orders and asks for one decision.",
        steps: [
          "Read the colored Cost, Gain, Risk, and Safe badges on each choice.",
          "Select one option to review its exact Outcome on your Ship.",
          "Click Continue to Port Orders in the bottom bar once you have reviewed the outcome.",
        ],
        terms: [
          "Maritime Bane: lingering penalty from risky choices. Cleanse at Shipyard for 20g.",
          "Relic: permanent passive treasure with no downside.",
        ],
        tip: "Protect your Gold reserve if you are close to Dock Upkeep.",
      };
    case 2:
      return {
        title: "Port Orders",
        codexTab: "flow",
        body: "Deliver cargo for Net Gold (to pay Upkeep and grow) and Reputation (your winning score).",
        steps: [
          "Ready orders sort first and glow green. Check both Net Gold and +Rep on each card.",
          "Click Ship order to deliver cargo immediately.",
          "Open Breakdown to inspect Reward, Freight, VAT, Net Gold, and Reputation.",
          "Click Sail to dock in the bottom bar when finished.",
        ],
        terms: [
          "Net Gold: Order Reward minus Freight and VAT, plus fixed bonuses.",
          "Reputation: your score for victory and multiplayer standings.",
          "Surge order: pays +25% Gold.",
          "Elite Order: needs 1 raw good and 1 crafted good, pays +25 Rep and a Relic (or +35 Rep if all Relics are owned), with no VAT.",
        ],
        tip: "Green Best payout tags mark the highest profit set your cargo hold can ship right now.",
      };
    case 3:
      return {
        title: "Dock Settlement",
        codexTab: "flow",
        body: "Workshop crafts arrive in your hold and Artisan wages are paid. Confirm Ship maintenance to enter the Shipyard.",
        steps: [
          "Check Workshop deliveries on the left to see Crafted goods added for the next voyage.",
          game.money >= getEffectiveMaintCost()
            ? "Confirm Ship maintenance in the bottom bar to enter the Shipyard."
            : "Select Review shortfall in the bottom bar to inspect your final Gold balance.",
        ],
        terms: [
          "Upkeep: Artisan wages plus Ship maintenance.",
          "Income tax: 10% on net voyage profit, paid only when leaving the Shipyard.",
        ],
        tip:
          game.money >= getEffectiveMaintCost()
            ? "Remaining Gold carries into the Shipyard for upgrades or into the next voyage."
            : isMpActive()
              ? "Falling short of Upkeep marks your fleet bankrupt for this match."
              : "Falling short of Upkeep ends the run while keeping Captain Rank and XP.",
      };
    case 4:
      return {
        title: "Shipyard",
        codexTab: "modifiers",
        body: "Hull Levels and Ship Modules last for the entire run. Drafting or swapping a Ship Module is always free (0g).",
        steps: [
          "Upgrade your Ship to raise Hull Level, cutting Freight by 5g (minimum 4g) and opening a Module Bay.",
          "Click Draft module whenever a Module Bay is open; drafting costs 0g.",
          "Cleanse any active Maritime Banes for 20g each.",
          "Click Set sail when ready to settle Income tax and depart.",
        ],
        terms: [
          "Ship Module: permanent upgrade filling 1 Module Bay, free to draft or swap.",
          "Income tax: estimated in the header and settled automatically when leaving the Shipyard.",
        ],
        tip:
          getMaxModuleSlots() > game.equippedModules.length
            ? "You have an open Module Bay. Click Draft module for a free permanent upgrade."
            : "Unspent Gold carries over to cover Upkeep on the next voyage.",
      };
    case "module_draft":
      return {
        title: "Draft a Ship Module",
        codexTab: "modifiers",
        body: "Free permanent upgrade for the rest of the run. Compare the green Gain against any red Tradeoff.",
        steps: [
          "Inspect all three Ship Module cards and their live fit badges.",
          "Select one card, then click Install in the bottom bar.",
          "Free reroll replaces the batch once per Shipyard visit.",
        ],
        terms: [
          "If all Module Bays are full, you will choose which installed Ship Module to replace next.",
        ],
        tip: "Specialty modules with no downside are strong safe picks on your first run.",
      };
    case "module_swap":
      return {
        title: "Replace a Ship Module",
        codexTab: "modifiers",
        body: "Removing a Ship Module removes both its permanent bonus and its tradeoff.",
        steps: [
          "Compare your installed Ship Modules against the incoming module above.",
          "Select Replace on the module you want to remove.",
        ],
        terms: [],
        tip: "Swap out the module that least fits your current strategy.",
      };
    default:
      return {
        title: "First Mate",
        codexTab: "flow",
        body: "Sail wisely across the Silk Road.",
        steps: [],
        terms: [],
        tip: "Watch your Safe Gold balance.",
      };
  }
}

function showGlossaryModal(key) {
  const entry = GLOSSARY[key];
  if (!entry) {
    showCodex("glossary");
    return;
  }
  showModal(`
    <div class="modal-head">
      <div><p class="stage-eyebrow">Terminology reference</p><h2 class="modal-title">${escapeHtml(entry.term)}</h2></div>
      <button type="button" class="icon-btn" onclick="closeModal()" aria-label="Close">${uiIcon("close")}</button>
    </div>
    <div class="modal-section">
      <h3>${uiIcon("info")} ${escapeHtml(entry.short)}</h3>
      <p>${escapeHtml(entry.body)}</p>
    </div>
    <div class="modal-footer">
      <button type="button" class="btn btn-secondary btn-sm" onclick="showCodex('glossary')">All terms (A to Z)</button>
      <div class="modal-footer-end">
        <button type="button" class="btn btn-primary btn-sm" onclick="closeModal()" data-autofocus>Got it</button>
      </div>
    </div>
  `);
}

function showTipModal() {
  const c = getCoaching();
  const stepsHtml = c.steps?.length
    ? `<div class="modal-section"><h3>${uiIcon("map")} How to proceed</h3><ol>${c.steps.map((x) => `<li>${x}</li>`).join("")}</ol></div>`
    : "";
  const termsHtml = c.terms?.length
    ? `<div class="modal-section"><h3>${uiIcon("book")} Key terms</h3><ul>${c.terms.map((x) => `<li>${x}</li>`).join("")}</ul></div>`
    : "";
  const guideToggleBtn =
    !isMpActive() && game.phase !== 0
      ? `<button type="button" class="btn btn-secondary btn-sm" onclick="closeModal();toggleGuidedDuringRun()">${game.guidedMode ? "Hide live guide" : "Show live guide"}</button>`
      : "";
  showModal(`
    <div class="modal-head">
      <div><p class="stage-eyebrow">Stage tips</p><h2 class="modal-title">${c.title}</h2></div>
      <button type="button" class="icon-btn" onclick="closeModal()" aria-label="Close">${uiIcon("close")}</button>
    </div>
    <div class="modal-section"><h3>${uiIcon("info")} Overview</h3><p>${c.body}</p></div>
    ${stepsHtml}
    ${termsHtml}
    <div class="modal-section"><h3>${uiIcon("lightbulb")} Advice</h3><p>${c.tip}</p></div>
    <div class="modal-footer">
      ${guideToggleBtn}
      <div class="modal-footer-end">
        <button type="button" class="btn btn-secondary" onclick="showCodex('${c.codexTab || "flow"}')">Full manual</button>
        <button type="button" class="btn btn-primary" onclick="closeModal()" data-autofocus>Got it</button>
      </div>
    </div>
  `);
}

function showUpgradesModal() {
  const chunks = [];
  if (game.equippedModules.length) {
    chunks.push(
      `<div class="modal-section"><h3>Ship Modules (${game.equippedModules.length}/${getMaxModuleSlots()} bays) · Permanent</h3>${game.equippedModules.map((m) => `<div class="line-row"><span class="line-left">${gameIcon(m.id, "art-md")}<div><strong>${m.name}</strong><div class="item-desc">${m.desc}</div></div></span></div>`).join("")}</div>`,
    );
  }
  if (game.relics.length) {
    chunks.push(
      `<div class="modal-section"><h3>Relics (${game.relics.length}) · Permanent passive</h3>${game.relics.map((id) => `<div class="line-row"><span class="line-left">${gameIcon(id, "art-md")}<div><strong>${RELICS[id].name}</strong><div class="item-desc">${RELICS[id].desc}</div></div></span></div>`).join("")}</div>`,
    );
  }
  if (game.banes.length) {
    chunks.push(
      `<div class="modal-section"><h3>Maritime Banes (${game.banes.length}) · Cleanse at Shipyard for 20g</h3>${game.banes.map((id) => `<div class="line-row"><span class="line-left">${gameIcon(id, "art-md")}<div><strong class="text-danger-strong">${BANES[id].name}</strong><div class="item-desc">${BANES[id].desc}</div></div></span></div>`).join("")}</div>`,
    );
  }
  showModal(`
    <div class="modal-head">
      <div><p class="stage-eyebrow">Ship loadout</p><h2 class="modal-title">Modules, Relics, and Banes</h2></div>
      <button type="button" class="icon-btn" onclick="closeModal()" aria-label="Close">${uiIcon("close")}</button>
    </div>
    ${chunks.length ? chunks.join("") : `<p class="modal-body-text">No Ship Modules, Relics, or Maritime Banes yet. Earn Relics from Elite Orders and draft free Ship Modules at the Shipyard.</p>`}
    <div class="modal-footer">
      <button type="button" class="btn btn-secondary btn-sm" onclick="showCodex('modifiers')">Modifier manual</button>
      <div class="modal-footer-end"><button type="button" class="btn btn-primary" onclick="closeModal()" data-autofocus>Close</button></div>
    </div>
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
      <span>Net <strong>${formatSignedGold(s.revenue - s.costs - s.tax)}</strong></span></div>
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
      <div><p class="stage-eyebrow">${o.demandPort}</p><h2 class="modal-title">Order payout breakdown</h2></div>
      <button type="button" class="icon-btn" onclick="closeModal()" aria-label="Close">${uiIcon("close")}</button>
    </div>
    <div class="summary-card card">
      <div class="summary-row"><span>Order Reward</span><span class="val">${prev.reward}g</span></div>
      <div class="summary-row"><span>Freight</span><span class="val${prev.transport > 0 ? " is-neg" : ""}">${prev.transport > 0 ? `-${prev.transport}g` : "0g"}</span></div>
      ${prev.totalVat > 0 ? `<div class="summary-row"><span>VAT (5%)</span><span class="val is-neg">-${prev.totalVat}g</span></div>` : ""}
      ${hasRelic("jade_abacus") ? `<div class="summary-row"><span>Jade Abacus</span><span class="val is-pos">+4g</span></div>` : ""}
      <div class="summary-row is-total"><span>Net Gold</span><span class="val ${netGoldTone(prev.netProfit)}">${formatSignedGold(prev.netProfit)}</span></div>
      <div class="summary-row"><span>Reputation earned</span><span class="val is-gilt">+${prev.repGain} Rep${prev.grantsRelic ? " + Relic" : ""}</span></div>
    </div>
    <p class="modal-footnote">Net Gold is the immediate payout after Freight and VAT, including fixed bonuses. Cargo Market purchases and end of voyage Income tax are separate. Random effects such as Salvage Crane or Double Ledger may shift the final payout.</p>
    <div class="modal-footer"><div class="modal-footer-end"><button type="button" class="btn btn-primary" onclick="closeModal()" data-autofocus>Close</button></div></div>
  `);
}

function getPendingObligations() {
  const inYard = [4, "module_draft", "module_swap"].includes(game.phase);
  const settled = inYard || game.phase === 3;
  const wages = settled ? 0 : wageBill();
  const maint = inYard || game.maintenancePaid ? 0 : getEffectiveMaintCost();
  const tax =
    inYard && !game._mpFinalSettled
      ? calcIncomeTax(game.roundRevenue - game.roundCosts)
      : 0;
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
      <div><p class="stage-eyebrow">Voyage ${round} · Upkeep warning</p>
        <h2 class="modal-title">${atOrders ? "Leave Port Orders short of Gold?" : "Declare bankruptcy?"}</h2></div>
      <button type="button" class="icon-btn" onclick="closeModal()" aria-label="Close">${uiIcon("close")}</button>
    </div>
    <p class="modal-body-text">You have ${game.money}g Gold. ${wages ? `Artisan wages cost ${wages}g. ` : ""}Ship maintenance costs ${maint}g.
      You need ${shortage}g more to cover Upkeep. ${atOrders ? "Docking closes your Port Orders and commits your Ship to these costs." : "Your Gold cannot cover Upkeep."}
      ${mp ? "Your fleet will be out of the match." : "Your run will end."}</p>
    <div class="modal-footer">
      <button type="button" class="btn btn-secondary" data-autofocus onclick="closeModal()">${atOrders ? "Return to Port Orders" : "Go back"}</button>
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
      let node = head ? head.nextElementSibling : modalCard.firstElementChild;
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
      let node = head ? head.nextElementSibling : modalCard.firstElementChild;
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
      ? "1 upcoming Port Order"
      : `${willReveal} upcoming Port Orders`;
  const purchaseText = noMore
    ? "No upcoming Port Orders remain to reveal."
    : `Each purchase reveals ${revealText} so you know what to buy. Cost: ${cost}g.${extra}`;
  const buyLabel = willReveal === 1 ? "Buy Rumor" : "Buy Rumors";
  showModal(`
    <div class="modal-head">
      <div><p class="stage-eyebrow">Cargo Market</p><h2 class="modal-title">Broker Rumors</h2></div>
      <button type="button" class="icon-btn" onclick="closeModal()" aria-label="Close">${uiIcon("close")}</button>
    </div>
    <p class="modal-body-text">${purchaseText}</p>
    <button type="button" class="btn btn-primary btn-block" onclick="purchaseIntel(); showRumorBoard()" ${noMore || !canAfford ? "disabled" : ""}>
      ${noMore ? "No more Rumors this voyage" : canAfford ? `${buyLabel} · ${cost}g` : `Need ${cost}g`}
    </button>
    <div class="modal-section">
      <h3>${uiIcon("sparkle")} Guaranteed Port Orders (${game.revealedIntel.length})</h3>
      ${game.revealedIntel.length ? game.revealedIntel.map((i) => `<div class="line-row"><span class="line-left">${gameIcon(i.item, "art-xs")}<span>${i.port}</span></span><span class="line-right">Wants ${i.item}</span></div>`).join("") : `<p>No Rumors bought yet.</p>`}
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
      <div><p class="stage-eyebrow">Progress</p><h2 class="modal-title">Captain Rank and Trophies</h2></div>
      <button type="button" class="icon-btn" onclick="closeModal()" aria-label="Close">${uiIcon("close")}</button>
    </div>
    <div class="modal-section">
      <div class="rank-row"><span>Captain Rank ${info.rank}</span><span>${info.totalXp} / ${info.nextFloor} XP</span></div>
      <div class="progress-track"><div class="progress-fill" style="width:${info.pct}%"></div></div>
      <p class="rank-sub">Best Reputation: ${meta.bestScore || 0} · Runs cleared: ${meta.runs || 0}${next ? ` · Next unlock at Rank ${next.rank}` : ""}</p>
    </div>
    <span class="section-label">Captain and Ship unlocks</span>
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

function buildCodexFlowHTML() {
  return `
    <div class="codex-goal-bar">
      <div><strong>Gold (g)</strong> pays for Cargo, Upkeep, and Upgrades so you do not go bankrupt.</div>
      <div><strong>Reputation (Rep)</strong> is your score across all ${MAX_ROUNDS} Voyages (Gold breaks multiplayer ties).</div>
    </div>
    <div class="codex-flow-grid">
      <article class="codex-step-card">
        <span class="codex-step-num">1 · Route</span>
        <h4>Sea Lane &amp; Voyage Boon</h4>
        <ul>
          <li><strong>Sea Lane:</strong> sets Freight, order Gold or Reputation bonuses, Imperial Tariffs, and Maritime Encounter odds for 1 voyage.</li>
          <li><strong>Voyage Boon:</strong> free bonus lasting 1 voyage only with no downside (Reroll costs 5g).</li>
        </ul>
      </article>
      <article class="codex-step-card">
        <span class="codex-step-num">2 · Cargo</span>
        <h4>Cargo Market &amp; Artisans</h4>
        <ul>
          <li><strong>Cargo Market:</strong> buy up to 5 lots, <strong>Keep</strong> 1 unbought lot for next voyage, Reroll for 6g, or buy <strong>Broker Rumors</strong> (5g) for guaranteed Port Orders.</li>
          <li><strong>Artisan Workshop:</strong> optional crafting. Raw goods leave now; Crafted goods arrive at <strong>Dock for the next voyage</strong>. Hired artisans always charge wages.</li>
        </ul>
      </article>
      <article class="codex-step-card">
        <span class="codex-step-num">3 · Orders</span>
        <h4>Encounter &amp; Port Orders</h4>
        <ul>
          <li><strong>Maritime Encounter:</strong> may trigger before port based on Sea Lane risk. Every choice shows Cost, Gain, and Risk pills plus an Outcome summary.</li>
          <li><strong>Port Orders:</strong> ship cargo for Net Gold and +Reputation. <strong>Surge</strong> pays +25% Gold; <strong>Elite Orders</strong> (Voyages 3, 5, 7, 8) grant +25 Rep and a Relic.</li>
        </ul>
      </article>
      <article class="codex-step-card">
        <span class="codex-step-num">4 · Dock</span>
        <h4>Settlement &amp; Shipyard</h4>
        <ul>
          <li><strong>Dock Settlement:</strong> workshop goods enter your hold, Artisan wages pay automatically, then confirm Ship maintenance.</li>
          <li><strong>Shipyard:</strong> upgrade Hull Level (cuts Freight 5g and opens 1 Module Bay), draft or swap Ship Modules for <strong>free (0g)</strong>, or cleanse Banes (20g). Leaving settles Income tax.</li>
        </ul>
      </article>
    </div>
    <div class="modal-section">
      <h3>${uiIcon("scale")} Core Rules &amp; Economy</h3>
      <ul>
        <li><strong>Freight:</strong> 2g per item minus 5g per Hull Level (floor 4g). Sea Lanes, Boons, and Modules can lower it to 0g.</li>
        <li><strong>VAT (5%):</strong> charged on estimated profit of standard crafted orders only. Raw orders and Elite Orders never pay VAT.</li>
        <li><strong>Upkeep:</strong> Artisan wages plus Ship maintenance (15g base). Falling short at Dock ends your fleet in bankruptcy.</li>
        <li><strong>Income Tax (10%):</strong> collected on positive net voyage profit when leaving the Shipyard. Cannot cause bankruptcy.</li>
        <li><strong>Voyage 4 Milestone:</strong> clearing Voyage 4 grants 1 free permanent Relic (or +35 Reputation if all 8 Relics are owned).</li>
        <li><strong>Multiplayer:</strong> 2P Duels or 2 to 5 player Public Rooms. Live Gold and Reputation appear in Fleet Standings and the bottom bar. Declining an invite sets a 20s cooldown; disconnected seats hold for 60s.</li>
      </ul>
    </div>
    <p class="modal-footnote">Shortcuts: Ctrl+S saves solo progress · Ctrl+N advances the stage · Ctrl+R restarts solo run or leaves match · F1 opens this Manual · Esc closes windows.</p>
  `;
}

function buildCodexRecipesHTML() {
  const guildMap = {
    weaver: { name: "Weaver or Master Artisan", wage: "8g or 12g" },
    master: { name: "Master Artisan", wage: "12g" },
    sachet_maker: { name: "Sachet Maker", wage: "20g" },
  };
  const rawCards = RESOURCES.map((r) => {
    const c = COMMODITIES[r];
    return `<div class="codex-item-row">
      ${gameIcon(r, "art-sm")}
      <div class="codex-item-copy">
        <strong>${r} (Raw Good)</strong>
        <span>Base price: ${c.basePrice[0]}g to ${c.basePrice[1]}g · Cheaper at ${c.ports.map((p) => p.replace(" Port", "")).join(" & ")}</span>
      </div>
    </div>`;
  }).join("");
  const cards = PRODUCTS.map((prod) => {
    const rec = RECIPES[prod];
    const [minP, maxP] = PRODUCT_PRICES[prod];
    const guild = guildMap[rec.worker_type];
    const mats = Object.entries(rec.materials)
      .map(
        ([m, n]) =>
          `<span class="codex-mat">${gameIcon(m, "art-xs")}<span>${rawName(m)} ×${n}</span></span>`,
      )
      .join(`<span class="codex-plus">+</span>`);
    return `<article class="codex-recipe-card">
      <div class="codex-recipe-top">
        ${gameIcon(prod, "art-md")}
        <div>
          <strong>${prod}</strong>
          <span>Order value: ${minP}g to ${maxP}g</span>
        </div>
      </div>
      <div class="codex-recipe-mats">${mats}</div>
      <div class="codex-recipe-foot"><span>${guild.name}</span><span>Wage ${guild.wage}</span></div>
    </article>`;
  }).join("");
  return `
    <div class="modal-section">
      <h3>${uiIcon("package")} Raw Goods (No VAT on Orders)</h3>
      <div class="codex-item-grid">${rawCards}</div>
    </div>
    <p class="modal-body-text"><strong>Artisan Timing:</strong> raw materials leave your hold immediately when assigned. Crafted goods arrive at <strong>Dock Settlement</strong> after Port Orders, ready for the next voyage. Artisans promote to <strong>Skilled</strong> (double base output) after crafting 2 goods, or 1 with Loom of Suzhou.</p>
    <div class="codex-recipe-grid">${cards}</div>
  `;
}

function buildCodexModifiersHTML() {
  return `
    <div class="codex-legend-grid">
      <div class="codex-legend-card is-jade">
        <strong>Voyage Boons (${BOONS.length})</strong>
        <span>1 Voyage · Free · Pure Bonus</span>
        <p>Drafted each voyage in Step 1. Zero downside; expires when the next voyage starts.</p>
      </div>
      <div class="codex-legend-card is-azure">
        <strong>Ship Modules (${MODULES.length})</strong>
        <span>Permanent · Free (0g) · Uses 1 Module Bay</span>
        <p>Drafted or swapped at Shipyard. Combines a permanent bonus with a tradeoff or specialty.</p>
      </div>
      <div class="codex-legend-card is-gilt">
        <strong>Relics (${Object.keys(RELICS).length})</strong>
        <span>Permanent · Unlimited · No Downside</span>
        <p>Earned from Captains, Elite Orders, Voyage 4 Milestone, and Wandering Antiquarian encounters.</p>
      </div>
      <div class="codex-legend-card is-danger">
        <strong>Maritime Banes (${Object.keys(BANES).length})</strong>
        <span>Until Cleansed · 20g at Shipyard</span>
        <p>Penalties from risky encounter choices. Cleanse anytime at the Shipyard for 20g each.</p>
      </div>
    </div>
    <div class="modal-section">
      <h3>${uiIcon("map")} Sea Lanes (${SEA_LANES.length} · 1 Voyage Each)</h3>
      <div class="codex-item-grid">
        ${SEA_LANES.map(
          (l) => `<div class="codex-item-row">
          ${gameIcon(l.id, "art-sm")}
          <div class="codex-item-copy">
            <strong>${l.name} · ${l.riskLabel}</strong>
            <span>${l.desc}</span>
          </div>
        </div>`,
        ).join("")}
      </div>
    </div>
    <div class="modal-section">
      <h3>${uiIcon("anchor")} Ship Modules (${MODULES.length} · Permanent)</h3>
      <div class="codex-item-grid">
        ${MODULES.map(
          (m) => `<div class="codex-item-row">
          ${gameIcon(m.id, "art-sm")}
          <div class="codex-item-copy">
            <strong>${m.name}</strong>
            <span class="is-pos">+ ${m.gain}</span>
            ${m.tradeoff ? `<span class="is-neg">! ${m.tradeoff}</span>` : `<span class="codex-item-safe">Specialty · no downside</span>`}
          </div>
        </div>`,
        ).join("")}
      </div>
    </div>
    <div class="modal-section">
      <h3>${uiIcon("sparkle")} Voyage Boons (${BOONS.length} · 1 Voyage)</h3>
      <div class="codex-item-grid">
        ${BOONS.map(
          (b) => `<div class="codex-item-row">
          ${gameIcon(b.id, "art-sm")}
          <div class="codex-item-copy">
            <strong>${b.name}</strong>
            <span>${b.gain}</span>
          </div>
        </div>`,
        ).join("")}
      </div>
    </div>
    <div class="modal-section">
      <h3>${uiIcon("trophy")} Relics &amp; Maritime Banes</h3>
      <div class="codex-item-grid">
        ${Object.values(RELICS)
          .map(
            (r) => `<div class="codex-item-row">
          ${gameIcon(r.id, "art-sm")}
          <div class="codex-item-copy">
            <strong>${r.name}</strong>
            <span>${r.desc}</span>
          </div>
        </div>`,
          )
          .join("")}
        ${Object.values(BANES)
          .map(
            (b) => `<div class="codex-item-row is-bane">
          ${gameIcon(b.id, "art-sm")}
          <div class="codex-item-copy">
            <strong class="is-neg">${b.name} (Bane)</strong>
            <span>${b.desc}</span>
          </div>
        </div>`,
          )
          .join("")}
      </div>
    </div>
  `;
}

function buildCodexGlossaryHTML() {
  const entries = Object.values(GLOSSARY).sort((a, b) =>
    a.term.localeCompare(b.term),
  );
  return `
    <p class="modal-body-text">Complete A to Z reference for every game term, tax, fee, and status across solo and multiplayer voyages.</p>
    <div class="codex-glossary-grid">
      ${entries
        .map(
          (g) => `<article class="codex-gloss-card">
        <div class="codex-gloss-head"><strong>${escapeHtml(g.term)}</strong><span>${escapeHtml(g.short)}</span></div>
        <p>${escapeHtml(g.body)}</p>
      </article>`,
        )
        .join("")}
    </div>
  `;
}

function buildCodexFleetHTML() {
  return `
    <div class="modal-section">
      <h3>${uiIcon("crown")} Captains (${CAPTAINS.length})</h3>
      <div class="codex-item-grid">
        ${CAPTAINS.map(
          (c) => `<div class="codex-item-row">
          ${gameIcon(c.id, "art-sm")}
          <div class="codex-item-copy">
            <strong>${c.name} · Rank ${c.unlockRank}</strong>
            <span class="codex-item-safe">${c.startGold}g · Hull Lv ${c.startShip} · ${c.title}</span>
            <span>${c.desc}</span>
          </div>
        </div>`,
        ).join("")}
      </div>
    </div>
    <div class="modal-section">
      <h3>${uiIcon("ship")} Ships (${SHIP_TYPES.length})</h3>
      <div class="codex-item-grid">
        ${SHIP_TYPES.map(
          (s) => `<div class="codex-item-row">
          ${gameIcon(s.id, "art-sm")}
          <div class="codex-item-copy">
            <strong>${s.name} · Rank ${s.unlockRank}</strong>
            <span class="codex-item-safe">${s.effectLabel}</span>
            <span>${s.desc}</span>
          </div>
        </div>`,
        ).join("")}
      </div>
    </div>
  `;
}

function showCodex(tab = "flow") {
  const safeTab = [
    "flow",
    "glossary",
    "recipes",
    "modifiers",
    "fleet",
  ].includes(tab)
    ? tab
    : "flow";
  const bodyHtml =
    safeTab === "glossary"
      ? buildCodexGlossaryHTML()
      : safeTab === "recipes"
        ? buildCodexRecipesHTML()
        : safeTab === "modifiers"
          ? buildCodexModifiersHTML()
          : safeTab === "fleet"
            ? buildCodexFleetHTML()
            : buildCodexFlowHTML();
  showModal(
    `
    <div class="modal-head">
      <div><p class="stage-eyebrow">Complete reference &amp; terminology</p><h2 class="modal-title">Game Manual</h2></div>
      <button type="button" class="icon-btn" onclick="closeModal()" aria-label="Close">${uiIcon("close")}</button>
    </div>
    <div class="codex-tabs" role="tablist" aria-label="Manual sections">
      <button type="button" class="codex-tab${safeTab === "flow" ? " is-active" : ""}" role="tab" aria-selected="${safeTab === "flow"}" onclick="showCodex('flow')">${uiIcon("map")}<span>How to Play</span></button>
      <button type="button" class="codex-tab${safeTab === "glossary" ? " is-active" : ""}" role="tab" aria-selected="${safeTab === "glossary"}" onclick="showCodex('glossary')">${uiIcon("book")}<span>All Terms</span></button>
      <button type="button" class="codex-tab${safeTab === "recipes" ? " is-active" : ""}" role="tab" aria-selected="${safeTab === "recipes"}" onclick="showCodex('recipes')">${uiIcon("package")}<span>Recipes</span></button>
      <button type="button" class="codex-tab${safeTab === "modifiers" ? " is-active" : ""}" role="tab" aria-selected="${safeTab === "modifiers"}" onclick="showCodex('modifiers')">${uiIcon("sparkle")}<span>Modifiers</span></button>
      <button type="button" class="codex-tab${safeTab === "fleet" ? " is-active" : ""}" role="tab" aria-selected="${safeTab === "fleet"}" onclick="showCodex('fleet')">${uiIcon("ship")}<span>Fleet</span></button>
    </div>
    ${bodyHtml}
    <div class="modal-footer">
      <button type="button" class="btn btn-secondary btn-sm" onclick="showTips()">Strategy tips</button>
      <div class="modal-footer-end"><button type="button" class="btn btn-primary" onclick="closeModal()" data-autofocus>Got it</button></div>
    </div>
  `,
    { size: "lg" },
  );
}

function showInstructions() {
  showCodex("flow");
}

function showTips() {
  showModal(`
    <div class="modal-head">
      <div><p class="stage-eyebrow">Strategy</p><h2 class="modal-title">Tips for your next run</h2></div>
      <button type="button" class="icon-btn" onclick="closeModal()" aria-label="Close">${uiIcon("close")}</button>
    </div>
    <div class="modal-section"><ul>
      <li>Fill raw goods orders in Voyages 1 and 2 to build a safe Gold buffer before hiring artisans.</li>
      <li>Watch your Safe Gold balance before buying big Cargo Market lots so Dock Upkeep never catches you short.</li>
      <li>Buy a Broker Rumor before shopping to target guaranteed Port Orders.</li>
      <li>Upgrade to Hull Level 1 early to cut Freight by 5g and open a free Module Bay.</li>
      <li>Elite Orders appear on Voyages 3, 5, 7, and 8 and award +25 Reputation plus a permanent Relic.</li>
      <li>Unsure about any term? Open Manual in the header or press F1 to view the complete A to Z term dictionary.</li>
    </ul></div>
    <div class="modal-footer">
      <button type="button" class="btn btn-secondary btn-sm" onclick="showCodex('glossary')">All terms (A to Z)</button>
      <div class="modal-footer-end"><button type="button" class="btn btn-primary" onclick="closeModal()" data-autofocus>Got it</button></div>
    </div>
  `);
}

const TUTORIAL_STEPS = [
  {
    icon: "ship",
    title: "Welcome aboard",
    content: `<p>Survive <strong>${MAX_ROUNDS} Voyages</strong> without going bankrupt. <strong>Gold</strong> keeps your fleet running, while <strong>Reputation</strong> is your winning score.</p>`,
  },
  {
    icon: "map",
    title: "Four stages each voyage",
    content: `<ul><li><strong>Route:</strong> choose a Sea Lane and a free Voyage Boon (1 voyage only).</li><li><strong>Cargo:</strong> buy goods, and optionally assign Artisans (Crafted goods arrive at Dock for the next voyage).</li><li><strong>Orders:</strong> handle any Maritime Encounter, then ship Port Orders for Net Gold and Reputation.</li><li><strong>Dock:</strong> settle Upkeep, upgrade Hull Level, and draft permanent Ship Modules for free.</li></ul>`,
  },
  {
    icon: "coin",
    title: "Keep Safe Gold green",
    content: `<p>Upkeep (Artisan wages plus Ship maintenance) is paid at Dock Settlement. Your top bar and Ship panel always show how much Gold is <strong>Safe</strong> to spend.</p>`,
  },
  {
    icon: "sparkle",
    title: "Four kinds of modifiers",
    content: `<ul><li><strong>Voyage Boons:</strong> free bonuses lasting 1 voyage only.</li><li><strong>Ship Modules:</strong> permanent Shipyard upgrades (free to draft, use 1 Module Bay, often pair a Gain with a Tradeoff).</li><li><strong>Relics:</strong> permanent passives with no downside.</li><li><strong>Maritime Banes:</strong> encounter penalties cleansed at Shipyard for 20g.</li></ul>`,
  },
  {
    icon: "compass",
    title: "Guided Voyage & Full Manual",
    content: `<p>Keep <strong>Guided First Voyage</strong> enabled in Solo Departure and your First Mate will guide every step of Voyage 1. Open <strong>Manual</strong> (or press <strong>F1</strong>) anytime for the full rules and A to Z term dictionary.</p>`,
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
