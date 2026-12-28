"use strict";

const STAGES = [
  {
    id: "route",
    labelKey: "stage_route",
    subKey: "stage_route_sub",
    phases: ["sea_lane", 5],
  },
  {
    id: "cargo",
    labelKey: "stage_cargo",
    subKey: "stage_cargo_sub",
    phases: [1, "worker_mgmt"],
  },
  {
    id: "orders",
    labelKey: "stage_orders",
    subKey: "stage_orders_sub",
    phases: ["event", 2],
  },
  {
    id: "dock",
    labelKey: "stage_dock",
    subKey: "stage_dock_sub",
    phases: [3, 4, "module_draft", "module_swap"],
  },
];

let _activeModalRef = null;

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
  if (typeof saveUiState === "function") saveUiState();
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
    showToast(t("toast_guided_hide"), "teal");
  } else {
    showToast(t("toast_guided_show"), "emerald");
  }
  render();
}

function getBoonFit(boon) {
  if (!boon) return { tone: "muted", label: t("kind_boon") };
  const artisanCount =
    game.weavers.length + game.masterWeavers.length + game.sachetMakers.length;
  const silkStock =
    (game.inventory.Silk || 0) +
    (game.inventory["Fine Brocade"] || 0) +
    (game.inventory["Cloth Tunic"] || 0) +
    (game.inventory["Scented Sachet"] || 0);
  switch (boon.id) {
    case "emergency_loan":
      return game.money < 65
        ? { tone: "jade", label: t("fit_low_gold") }
        : { tone: "gilt", label: t("fit_flex_gold") };
    case "silk_wind":
      return silkStock >= 4
        ? { tone: "jade", label: t("fit_silk_match", { n: silkStock }) }
        : { tone: "muted", label: t("fit_silk_need") };
    case "hemp_monopoly":
      return (game.inventory["Hemp Cloth"] || 0) < 6 || game.weavers.length > 0
        ? { tone: "jade", label: t("fit_hemp_good") }
        : { tone: "muted", label: t("fit_hemp_have") };
    case "artisan_inspiration":
    case "master_apprentice":
      return artisanCount > 0
        ? {
            tone: "jade",
            label:
              artisanCount === 1
                ? t("fit_crew_one")
                : t("fit_crew_many", { n: artisanCount }),
          }
        : { tone: "warn", label: t("fit_crew_zero") };
    case "merchant_charm":
      return game.money >= 55
        ? { tone: "jade", label: t("fit_gold_strong") }
        : { tone: "muted", label: t("fit_buy_lots") };
    case "golden_manifest":
      return { tone: "jade", label: t("fit_all_round") };
    case "favorable_tides":
      return { tone: "jade", label: t("fit_every_order") };
    case "tax_shelter":
      return game.currentRound >= 3
        ? { tone: "gilt", label: t("fit_tax_big") }
        : { tone: "muted", label: t("fit_tax_early") };
    default:
      return { tone: "muted", label: t("kind_boon") };
  }
}

function getModuleFit(mod) {
  if (!mod) return { tone: "muted", label: t("kind_module") };
  const artisanCount =
    game.weavers.length + game.masterWeavers.length + game.sachetMakers.length;
  const silkStock =
    (game.inventory.Silk || 0) +
    (game.inventory["Fine Brocade"] || 0) +
    (game.inventory["Cloth Tunic"] || 0) +
    (game.inventory["Scented Sachet"] || 0);
  switch (mod.id) {
    case "smugglers_hold":
      return { tone: "jade", label: t("fit_econ_strong") };
    case "bulk_hauler":
      return game.shipLevel >= 3
        ? { tone: "jade", label: t("fit_lv3_free") }
        : { tone: "gilt", label: t("fit_upg_early") };
    case "artisans_workshop":
      return artisanCount > 0
        ? {
            tone: "jade",
            label:
              artisanCount === 1 ? t("fit_boost_one") : t("fit_boost_many"),
          }
        : { tone: "warn", label: t("fit_crew_zero_yet") };
    case "tax_evasion":
      return { tone: "gilt", label: t("fit_risky_save") };
    case "silk_monopoly":
      return silkStock >= 3
        ? { tone: "jade", label: t("fit_silk_synergy") }
        : { tone: "jade", label: t("fit_specialty") };
    case "brokers_network":
      return { tone: "jade", label: t("fit_smart_rumors") };
    case "salvage_crane":
      return { tone: "jade", label: t("fit_free_refunds") };
    case "overdrive_engine":
      return game.money >= 60
        ? { tone: "gilt", label: t("fit_maint_warn") }
        : { tone: "warn", label: t("fit_maint_heavy") };
    default:
      return { tone: "muted", label: t("kind_module") };
  }
}

function getGuidedBrief() {
  if (!isGuidedActive()) return null;
  const zh = isZh();
  const reserve = getPendingObligations();
  const safe = game.money >= reserve.total;
  const spendable = game.money - reserve.total;
  switch (game.phase) {
    case "sea_lane": {
      const lanes = game._laneChoices || SEA_LANES.slice(0, 3);
      const selectedOk = lanes.some((l) => l.id === _draftSelection.sea_lane);
      const firstKey = lanes.some((l) => l.id === "tradewind")
        ? "draft-lane-tradewind"
        : lanes[0]
          ? `draft-lane-${lanes[0].id}`
          : "";
      return {
        stepLabel: zh ? "第1/8步 · 航道" : "Step 1 of 8 · Sea Lane",
        text: zh
          ? "每回合都从选择航道开始。顺风商道价格平稳且奇遇最少，凶险航道回报更丰厚。选定航道后点击右下角确认启航。"
          : "Each round begins with a Sea Lane. Calm Tradewinds keeps prices steady with fewer encounters, while riskier lanes can pay more. Select a lane, then confirm below.",
        targetFocusKey: selectedOk ? "stage-continue" : firstKey,
        codexTab: "flow",
      };
    }
    case 5:
      return {
        stepLabel: zh ? "第2/8步 · 福缘" : "Step 2 of 8 · Fortune",
        text: zh
          ? "福缘是仅在本回合生效的免费增益，没有任何副作用。参考每张卡的契合度标签，择一后点击下方确认。"
          : "Fortunes are free bonuses lasting this round only. Check the fit badge on each card, pick one, then confirm below.",
        targetFocusKey: "stage-continue",
        codexTab: "modifiers",
      };
    case 1:
      if (game.purchasedCards.size === 0) {
        return {
          stepLabel: zh ? "第3/8步 · 货物市场" : "Step 3 of 8 · Cargo Market",
          text: zh
            ? safe
              ? `采买货物以交付稍后的港口订单。扣除维护开支后您还有${tGold(spendable)}安全结余，也可先买条牙行密语锁定保底需求。`
              : "现有金币距进港维护开支较紧，除非现有存货足以交单，否则建议少买或直接推进。"
            : safe
              ? `Buy goods to fill Port Orders next. You have ${spendable}g Safe Gold above Upkeep, or buy a Broker's Whisper to preview guaranteed demand.`
              : "Gold is tight for Dock Upkeep. Skip buying unless ready orders will cover Upkeep.",
          targetFocusKey:
            game.phase2DemandTags.length && safe
              ? "market-rumors"
              : "stage-continue",
          codexTab: "flow",
        };
      }
      return {
        stepLabel: zh ? "第3/8步 · 货物市场" : "Step 3 of 8 · Cargo Market",
        text: zh
          ? safe
            ? `货舱已备货，扣除维护开支后仍余${tGold(spendable)}。可继续选购，或点击右下角前往工坊工匠。`
            : "金币已接近维护开支底线，请点击右下角前往工坊工匠。"
          : safe
            ? `Stocked up with ${spendable}g Safe Gold still above Upkeep. Buy another lot if useful, or click Artisans below to continue.`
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
          stepLabel: zh
            ? "第4/8步 · 工坊工匠（可选）"
            : "Step 4 of 8 · Artisans (Optional)",
          text: zh
            ? "工匠把原料制成成品，于进港时入舱供下一回合使用，并收取工资。本回合可直接跳过以降低维护开支。"
            : "Artisans craft raw goods into Crafted goods delivered at Dock for the NEXT round, and charge wages. You can skip this round to keep Upkeep low.",
          targetFocusKey: "stage-continue",
          codexTab: "recipes",
        };
      }
      if (idle) {
        return {
          stepLabel: zh ? "第4/8步 · 工坊工匠" : "Step 4 of 8 · Artisans",
          text: zh
            ? "空闲工匠进港仍会领工资。若有原料可指派制作（成品于进港入舱供下一回合使用），或直接点击下方前往港口订单。"
            : "Idle artisans still collect wages at Dock. Assign a craft if you have raw goods (arrives at Dock for the next round), or sail on below.",
          targetFocusKey: "stage-continue",
          codexTab: "recipes",
        };
      }
      return {
        stepLabel: zh ? "第4/8步 · 工坊工匠" : "Step 4 of 8 · Artisans",
        text: zh
          ? "制作任务已安排，成品将在进港结算时入舱供下一回合交付。请点击右下角驶向港口订单。"
          : "Tasks assigned. Crafted goods will land in your hold at Dock for the next round. Click Port Orders below to set sail.",
        targetFocusKey: "stage-continue",
        codexTab: "recipes",
      };
    }
    case "event":
      if (game.eventOutcome) {
        return {
          stepLabel: zh
            ? "第5/8步 · 奇遇结果"
            : "Step 5 of 8 · Encounter Outcome",
          text: zh
            ? "奇遇结果已生效，请核对右侧船队变动，随后点击右下角前往港口订单。"
            : "Outcome applied to your Flagship. Review the fleet changes on the right, then continue to Port Orders.",
          targetFocusKey: "stage-continue",
          codexTab: "flow",
        };
      }
      return {
        stepLabel: zh
          ? "第5/8步 · 海上奇遇"
          : "Step 5 of 8 · Maritime Encounter",
        text: zh
          ? "驶往港口途中触发外海事件。请先比对每个选项上的花费、收益、风险与稳妥标签，再做出抉择。"
          : "An open sea event interrupts the round. Compare the colored Cost, Gain, Risk, and Safe badges on each choice before deciding.",
        targetFocusKey: "",
        codexTab: "modifiers",
      };
    case 2: {
      const firstReady = game.customerCards.find(orderCanFulfill);
      if (firstReady) {
        return {
          stepLabel: zh ? "第6/8步 · 港口订单" : "Step 6 of 8 · Port Orders",
          text: zh
            ? "绿色卡片为当前可立即交付的订单。交付可赚取净收益支付开支，并赢取声望决胜，完成后驶向港口。"
            : "Green cards are ready now. Shipping orders earns Net Gold to pay Upkeep and Renown to win. Ship ready orders, then sail to Dock.",
          targetFocusKey: `order-complete-${firstReady.id}`,
          codexTab: "flow",
        };
      }
      return {
        stepLabel: zh ? "第6/8步 · 港口订单" : "Step 6 of 8 · Port Orders",
        text: zh
          ? "本回合已无更多可交付订单，请点击右下角驶向港口结算维护开支并进入船坞。"
          : "No more ready orders this round. Click Sail to dock below to settle Upkeep and enter the Shipyard.",
        targetFocusKey: "stage-continue",
        codexTab: "flow",
      };
    }
    case 3:
      return {
        stepLabel: zh ? "第7/8步 · 进港结算" : "Step 7 of 8 · Dock Settlement",
        text: zh
          ? "工坊成品现已入舱并核算维护开支，请点击右下角缴纳船只维护费，进入船坞。"
          : "Workshop crafts arrive now and Upkeep is settled. Pay Ship upkeep below to enter the Shipyard.",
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
          stepLabel: zh ? "第8/8步 · 船坞" : "Step 8 of 8 · Shipyard",
          text: zh
            ? "您有空闲模块槽位，且抽取船舶模块完全免费（0金）！离港前请先点击右侧“免费抽取模块”。"
            : "You have an open module slot, and drafting a Ship Module is completely FREE (0g). Click Draft module on the right before departing.",
          targetFocusKey: "ship-draft",
          codexTab: "modifiers",
        };
      }
      if (canUpgrade) {
        return {
          stepLabel: zh ? "第8/8步 · 船坞" : "Step 8 of 8 · Shipyard",
          text: zh
            ? "升级旗舰等级可永久减免5金运费并开启新模块槽位。资金充裕即可升级，或留金直接扬帆进入下一回合。"
            : "Flagship upgrades raise Flagship Level, cutting Shipping by 5g and opening a module slot. Upgrade if you can spare the Gold, or sail on to the next round.",
          targetFocusKey: "ship-upgrade",
          codexTab: "modifiers",
        };
      }
      return {
        stepLabel: zh ? "第8/8步 · 船坞" : "Step 8 of 8 · Shipyard",
        text: zh
          ? "整备就绪！点击右下角扬帆进入下一回合，即刻完成本轮大副引导。"
          : "Upkeep is settled and your Flagship is ready. Click Set sail below to finish your guided round.",
        targetFocusKey: "stage-continue",
        codexTab: "flow",
      };
    }
    case "module_draft":
      return {
        stepLabel: zh
          ? "第8/8步 · 免费抽取模块"
          : "Step 8 of 8 · Free Module Draft",
        text: zh
          ? "船舶模块永久生效并占1个模块槽位。请权衡绿色增益与红色代价，选定后点击右下角安装。"
          : "Ship Modules are permanent and occupy 1 module slot. Compare the green Gain against any red Tradeoff, then install below.",
        targetFocusKey: "stage-continue",
        codexTab: "modifiers",
      };
    case "module_swap":
      return {
        stepLabel: zh
          ? "第8/8步 · 替换船舶模块"
          : "Step 8 of 8 · Replace Module",
        text: zh
          ? "所有模块槽位均已满载，请选择要替换掉的旧模块；卸载后其增益与代价会同时移除。"
          : "All module slots are full. Pick an installed Ship Module to replace; its old bonus and tradeoff are both removed.",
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
  return `<div class="coach-strip" role="note" aria-label="${t("solo_guided_title")}">
    <span class="coach-badge">${uiIcon("compass")}<span>${brief.stepLabel}</span></span>
    <p class="coach-text">${brief.text}</p>
    <div class="coach-actions">
      <button type="button" class="coach-link" onclick="showCodex('${brief.codexTab || "flow"}')">${t("btn_manual")}</button>
      <button type="button" class="coach-link is-muted" onclick="toggleGuidedDuringRun()">${t("coach_hide")}</button>
    </div>
  </div>`;
}

function getNextUnlock(rank) {
  const items = [
    ...CAPTAINS.map((c) => ({
      name: tCaptain(c).name,
      unlockRank: c.unlockRank,
    })),
    ...SHIP_TYPES.map((s) => ({
      name: tShip(s).name,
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
  const zh = isZh();
  const reserve = getPendingObligations();
  const safe = game.money >= reserve.total;
  const spendable = game.money - reserve.total;
  switch (game.phase) {
    case "sea_lane":
      return zh
        ? {
            title: "选择航道",
            codexTab: "flow",
            body: "决定本回合的运费倍率、订单加成、御税与海上奇遇概率。",
            steps: [
              "对比每条航道的绿色增益与奇遇概率、御税成本。",
              "点击选中一条航道，再在底栏确认启航。",
              "顺风商道适合稳健起步，凶险航道回报更高。",
            ],
            terms: [
              "运费：每交付一笔港口订单扣除的运输费。",
              "奇遇概率：进入港口订单前触发海上奇遇的几率。",
            ],
            tip:
              game.currentRound === 1
                ? "首次航行最稳妥的路线是顺风商道。"
                : "当金币结余充裕时，凶险航道能带来更丰厚的回报。",
          }
        : {
            title: "Choose a Sea Lane",
            codexTab: "flow",
            body: "Sets Shipping, order bonuses, Imperial Tariffs, and Maritime Encounter odds for this round only.",
            steps: [
              "Compare each Sea Lane's green benefits against its encounter chance and tariffs.",
              "Select a Sea Lane card, then confirm in the bottom bar.",
              "Calm Tradewinds is the safest route to start; riskier lanes can pay more.",
            ],
            terms: [
              "Shipping: fee deducted from every completed Port Order.",
              "Encounter chance: probability of a Maritime Encounter before Port Orders.",
            ],
            tip:
              game.currentRound === 1
                ? "Calm Tradewinds is the safest route for your first run."
                : "Higher risk lanes pay more when your Gold reserve is healthy.",
          };
    case 5:
      return zh
        ? {
            title: "选择福缘",
            codexTab: "modifiers",
            body: "仅在当前回合生效的免费临时增益，没有任何副作用。",
            steps: [
              "参考每张卡上的契合度标签，匹配当前存货与工坊配置。",
              "点击选中一项福缘，再在底栏确认。",
              "刷新需5金；持有象牙骰子时每回合首次刷新免费。",
            ],
            terms: ["福缘：仅限本回合生效；永久强化来自船舶模块与遗物。"],
            tip: "缺钱时优选应急贷款；金印货单同时提升金币与声望。",
          }
        : {
            title: "Pick a Fortune",
            codexTab: "modifiers",
            body: "Free temporary bonus that lasts for this round only and has no downside.",
            steps: [
              "Check the fit badge on each card to see how well it matches your current hold and artisans.",
              "Select one card, then confirm in the bottom bar.",
              "Reroll costs 5g. With Ivory Dice, your first Fortune reroll each round is free.",
            ],
            terms: [
              "Fortune: expires at the end of this round. Permanent powers come from Ship Modules and Relics.",
            ],
            tip: "Emergency Loan helps when Gold is low. Golden Manifest boosts both Gold and Renown.",
          };
    case 1:
      return zh
        ? {
            title: "货物市场",
            codexTab: "flow",
            body: "预先采买港口订单所需货物。原料成本低且免增值税，成品报酬更高。",
            steps: [
              "留意顶部热销标签，匹配该港口或货物的订单多付25%金币。",
              "购买牙行密语可提前锁定保底港口订单，避免盲目采买。",
              "点击“保留”可将1份未购货批留至下一回合。",
              "花钱前留意结余与缺口，确保能覆盖进港维护开支。",
            ],
            terms: [
              "原料：麻布、丝绸、茶叶。成品：麻衣、布衣、锦缎、香囊。",
              "维护开支：进港结算时缴纳的工匠工资与船只维护费总和。",
              safe
                ? `扣除${tGold(reserve.total)}维护开支后，安全可支配金币为${tGold(spendable)}。`
                : `当前距离${tGold(reserve.total)}维护开支尚缺${tGold(Math.abs(spendable))}。`,
            ],
            tip: safe
              ? `您最多可花费${tGold(spendable)}且仍能覆盖${tGold(reserve.total)}维护开支。`
              : `当前金币距离维护开支尚缺${tGold(Math.abs(spendable))}。`,
          }
        : {
            title: "Cargo Market",
            codexTab: "flow",
            body: "Buy goods the ports will request in Port Orders. Raw goods are affordable and pay no VAT; Crafted goods bring bigger rewards.",
            steps: [
              "Check the Surge chip in the header. Orders matching that port or good pay +25% Gold this round.",
              "Buy a Broker's Whisper to reveal guaranteed Port Orders before spending.",
              "Keep 1 unbought market lot for the next round.",
              "Watch Safe or Short so you keep enough Gold for Dock Upkeep.",
            ],
            terms: [
              "Raw goods: Hemp Cloth, Silk, and Tea Leaves. Crafted goods: Hemp Garb, Cloth Tunic, Fine Brocade, and Scented Sachet.",
              "Upkeep: Artisan wages plus Ship upkeep, paid at Dock Settlement.",
              safe
                ? `Safe to spend: ${spendable}g after setting aside ${reserve.total}g Upkeep.`
                : `You are ${Math.abs(spendable)}g short of ${reserve.total}g Upkeep.`,
            ],
            tip: safe
              ? `You can spend up to ${spendable}g and still cover ${reserve.total}g Upkeep.`
              : `You are ${Math.abs(spendable)}g short of Upkeep.`,
          };
    case "worker_mgmt":
      return zh
        ? {
            title: "工坊工匠（可选）",
            codexTab: "recipes",
            body: "将原料加工为高价成品。原料立即扣除，成品于进港结算时入舱供下一回合使用。",
            steps: [
              "按需雇佣工匠，每名已雇工匠进港时无论闲忙均会领工资。",
              "点击配方按钮即可向空闲工匠指派制作任务。",
              "成品会在港口订单之后的进港结算时入舱，用于下一回合。",
              "带星标的熟练工匠基础产出翻倍。",
            ],
            terms: [
              "纺织女工（8金）：麻衣、布衣。",
              "纺织大师（12金）：麻衣、布衣、锦缎。",
              "香囊匠人（20金）：香囊。",
              "遣散费：解雇空闲工匠需支付1回合工资。",
            ],
            tip: "金币尚紧时跳过工坊可保持低开支，先稳步积累金币。",
          }
        : {
            title: "Artisan Workshop (Optional)",
            codexTab: "recipes",
            body: "Convert raw goods into higher value Crafted goods. Materials leave now; Crafted goods arrive at Dock for the next round.",
            steps: [
              "Hire artisans only if you plan to assign them; every hired artisan collects wages at Dock.",
              "Click a craft recipe button to assign an idle artisan.",
              "Finished Crafted goods arrive at Dock Settlement after Port Orders, ready for the next round.",
              "Skilled artisans (marked with a star) double base craft output.",
            ],
            terms: [
              "Weaver (8g): Hemp Garb or Cloth Tunic.",
              "Master Weaver (12g): Hemp Garb, Cloth Tunic, or Fine Brocade.",
              "Sachet Maker (20g): Scented Sachet.",
              "Severance: dismissing an idle artisan pays 1 round of wages.",
            ],
            tip: "Skipping artisans keeps Upkeep low while you build Gold.",
          };
    case "event":
      return zh
        ? {
            title: "海上奇遇",
            codexTab: "modifiers",
            body: "前往港口订单途中触发的突发事件，需择一方案应对。",
            steps: [
              "查看每个选项下的花费、收益、风险与稳妥彩色标签。",
              "选定方案后先查看右侧结果明细。",
              "确认变动后点击底栏前往港口订单。",
            ],
            terms: [
              "海上厄运：冒险抉择可能带来的持久负面状态，可在船坞花20金清除。",
              "遗物：无副作用的永久被动宝物。",
            ],
            tip: "若金币紧贴维护开支底线，优先选择稳妥保金的方案。",
          }
        : {
            title: "Maritime Encounter",
            codexTab: "modifiers",
            body: "An open sea event interrupts the round before Port Orders and asks for one decision.",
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
      return zh
        ? {
            title: "港口订单",
            codexTab: "flow",
            body: "交付货物赚取净收益（保障开支与扩张）以及声望（最终胜负得分）。",
            steps: [
              "可交付订单优先排在前列并亮绿框，同时展示净收益与获得声望。",
              "点击“交付订单”立即出货结算。",
              "点击“明细”可核对订单报酬、运费、增值税与声望构成。",
              "完成后点击底栏“驶向港口”。",
            ],
            terms: [
              "净收益：报酬减去运费与增值税，再加固定加成。",
              "声望：决定单人评级与多人胜负的核心得分。",
              "热销订单：额外支付25%金币。",
              "精英订单：需2至3份同一种原料与1份成品，奖25声望与1件遗物（遗物集齐则改奖35声望），免增值税。",
            ],
            tip: "带“最优组合”标记的绿色订单是当前货舱能交付的最高收益组合。",
          }
        : {
            title: "Port Orders",
            codexTab: "flow",
            body: "Deliver cargo for Net Gold (to pay Upkeep and grow) and Renown (your winning score).",
            steps: [
              "Ready orders sort first and glow green. Check both Net Gold and +Renown on each card.",
              "Click Ship order to deliver cargo immediately.",
              "Open Breakdown to inspect Reward, Shipping, VAT, Net Gold, and Renown.",
              "Click Sail to dock in the bottom bar when finished.",
            ],
            terms: [
              "Net Gold: Order Reward minus Shipping and VAT, plus fixed bonuses.",
              "Renown: your score for victory and co-op standings.",
              "Surge order: pays +25% Gold.",
              "Elite Order: needs 2 to 3 units of one raw good and 1 crafted good, pays +25 Renown and a Relic (or +35 Renown if all Relics are owned), with no VAT.",
            ],
            tip: "Green Best payout tags mark the highest profit set your cargo hold can ship right now.",
          };
    case 3:
      return zh
        ? {
            title: "进港结算",
            codexTab: "flow",
            body: "工坊成品入舱并自动结清工匠工资，确认缴纳船只维护费即可进入船坞。",
            steps: [
              "查看左侧“工坊进港成品”确认新入舱的成品货物。",
              game.money >= getEffectiveMaintCost()
                ? "点击底栏确认缴纳船只维护费，进入船坞。"
                : "点击底栏“核查缺口”查看最终账目。",
            ],
            terms: [
              "维护开支：工匠工资加上船只维护费。",
              "所得税：按回合净盈利征收10%，仅在离开船坞时结算。",
            ],
            tip:
              game.money >= getEffectiveMaintCost()
                ? "缴费后剩余的金币可用于船坞升级，或结转至下一回合。"
                : isMpActive()
                  ? "维护开支不足将宣告破产并退出本局角逐。"
                  : "维护开支不足将结束本局，但船长阶位与经验会完整保留。",
          }
        : {
            title: "Dock Settlement",
            codexTab: "flow",
            body: "Workshop crafts arrive in your hold and Artisan wages are paid. Confirm Ship upkeep to enter the Shipyard.",
            steps: [
              "Check Workshop deliveries on the left to see Crafted goods added for the next round.",
              game.money >= getEffectiveMaintCost()
                ? "Confirm Ship upkeep in the bottom bar to enter the Shipyard."
                : "Select Review shortfall in the bottom bar to inspect your final Gold balance.",
            ],
            terms: [
              "Upkeep: Artisan wages plus Ship upkeep.",
              "Income tax: 10% on net round profit, paid only when leaving the Shipyard.",
            ],
            tip:
              game.money >= getEffectiveMaintCost()
                ? "Remaining Gold carries into the Shipyard for upgrades or into the next round."
                : isMpActive()
                  ? "Falling short of Upkeep marks your fleet bankrupt for this match."
                  : "Falling short of Upkeep ends the run while keeping Captain Rank and XP.",
          };
    case 4:
      return zh
        ? {
            title: "船坞",
            codexTab: "modifiers",
            body: "旗舰等级与船舶模块整局永久生效。抽取或替换船舶模块始终免费（0金）。",
            steps: [
              "升级旗舰可永久减免5金运费（最低4金）并解锁1个新模块槽位。",
              "只要有空闲模块槽位，点击“免费抽取模块”即可免费安装永久模块。",
              "若身负海上厄运，可每项花费20金在此清除。",
              "整备完毕点击底栏扬帆离港并结算所得税。",
            ],
            terms: [
              "船舶模块：占用1个模块槽位的永久强化，抽取与替换均为0金。",
              "所得税：顶部显示预估税额，离港时自动扣缴且不会导致破产。",
            ],
            tip:
              getMaxModuleSlots() > game.equippedModules.length
                ? "您当前有空闲模块槽位，请记得点击“免费抽取模块”领取永久强化。"
                : "未花完的金币会结转至下一回合用于采购与支付开支。",
          }
        : {
            title: "Shipyard",
            codexTab: "modifiers",
            body: "Flagship Levels and Ship Modules last for the entire run. Drafting or swapping a Ship Module is always free (0g).",
            steps: [
              "Upgrade your Flagship to raise Flagship Level, cutting Shipping by 5g (minimum 4g) and opening a module slot.",
              "Click Draft module whenever a module slot is open; drafting costs 0g.",
              "Cleanse any active Maritime Banes for 20g each.",
              "Click Set sail when ready to settle Income tax and depart.",
            ],
            terms: [
              "Ship Module: permanent upgrade filling 1 module slot, free to draft or swap.",
              "Income tax: estimated in the header and settled automatically when leaving the Shipyard.",
            ],
            tip:
              getMaxModuleSlots() > game.equippedModules.length
                ? "You have an open module slot. Click Draft module for a free permanent upgrade."
                : "Unspent Gold carries over to cover Upkeep on the next round.",
          };
    case "module_draft":
      return zh
        ? {
            title: "抽取船舶模块",
            codexTab: "modifiers",
            body: "免费永久强化，整局有效。请权衡每张卡的绿色增益与红色代价。",
            steps: [
              "对比三项船舶模块及其契合度标签。",
              "点击选中一项模块，再在底栏确认安装。",
              "每次进入船坞可免费刷新模块批次一次。",
            ],
            terms: ["若模块槽位已满，确认后会进入替换界面选择卸下哪件旧模块。"],
            tip: "无副作用的专精改装非常适合新手稳健开局。",
          }
        : {
            title: "Draft a Ship Module",
            codexTab: "modifiers",
            body: "Free permanent upgrade for the rest of the run. Compare the green Gain against any red Tradeoff.",
            steps: [
              "Inspect all three Ship Module cards and their live fit badges.",
              "Select one card, then click Install in the bottom bar.",
              "Free reroll replaces the batch once per Shipyard visit.",
            ],
            terms: [
              "If all module slots are full, you will choose which installed Ship Module to replace next.",
            ],
            tip: "Specialty modules with no downside are strong safe picks on your first run.",
          };
    case "module_swap":
      return zh
        ? {
            title: "替换船舶模块",
            codexTab: "modifiers",
            body: "移除旧模块会同时取消其永久增益与代价。",
            steps: [
              "将上方新模块与当前已安装的模块逐一比对。",
              "在要替换掉的旧模块上点击“确认替换”。",
            ],
            terms: [],
            tip: "优先换掉与当前航线最不契合的改装。",
          }
        : {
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
      return zh
        ? {
            title: "大副提示",
            codexTab: "flow",
            body: "祝您在丝路商海扬帆致远。",
            steps: [],
            terms: [],
            tip: "时刻留意绿色结余金币。",
          }
        : {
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
  const entry = tGlossaryEntry(key);
  if (!entry) {
    showCodex("glossary");
    return;
  }
  showModal(
    `
    <div class="modal-head">
      <div><p class="stage-eyebrow">${t("gloss_eyebrow")}</p><h2 class="modal-title">${escapeHtml(entry.term)}</h2></div>
      <button type="button" class="icon-btn" onclick="closeModal()" aria-label="${t("btn_close")}">${uiIcon("close")}</button>
    </div>
    <div class="modal-section">
      <h3>${uiIcon("info")} ${escapeHtml(entry.short)}</h3>
      <p>${escapeHtml(entry.body)}</p>
    </div>
    <div class="modal-footer">
      <button type="button" class="btn btn-secondary btn-sm" onclick="showCodex('glossary')">${t("gloss_all_terms")}</button>
      <div class="modal-footer-end">
        <button type="button" class="btn btn-primary btn-sm" onclick="closeModal()" data-autofocus>${t("btn_got_it")}</button>
      </div>
    </div>
  `,
    { kind: "glossary", arg: key },
  );
}

function showTipModal() {
  const c = getCoaching();
  const stepsHtml = c.steps?.length
    ? `<div class="modal-section"><h3>${uiIcon("map")} ${t("tips_steps")}</h3><ol>${c.steps.map((x) => `<li>${x}</li>`).join("")}</ol></div>`
    : "";
  const termsHtml = c.terms?.length
    ? `<div class="modal-section"><h3>${uiIcon("book")} ${t("tips_terms")}</h3><ul>${c.terms.map((x) => `<li>${x}</li>`).join("")}</ul></div>`
    : "";
  const guideToggleBtn =
    !isMpActive() && game.phase !== 0
      ? `<button type="button" class="btn btn-secondary btn-sm" onclick="closeModal();toggleGuidedDuringRun()">${t(game.guidedMode ? "menu_guided_hide" : "menu_guided_show")}</button>`
      : "";
  showModal(
    `
    <div class="modal-head">
      <div><p class="stage-eyebrow">${t("tips_eyebrow")}</p><h2 class="modal-title">${c.title}</h2></div>
      <button type="button" class="icon-btn" onclick="closeModal()" aria-label="${t("btn_close")}">${uiIcon("close")}</button>
    </div>
    <div class="modal-section"><h3>${uiIcon("info")} ${t("tips_overview")}</h3><p>${c.body}</p></div>
    ${stepsHtml}
    ${termsHtml}
    <div class="modal-section"><h3>${uiIcon("lightbulb")} ${t("tips_advice")}</h3><p>${c.tip}</p></div>
    <div class="modal-footer">
      ${guideToggleBtn}
      <div class="modal-footer-end">
        <button type="button" class="btn btn-secondary" onclick="showCodex('${c.codexTab || "flow"}')">${t("tips_full_manual")}</button>
        <button type="button" class="btn btn-primary" onclick="closeModal()" data-autofocus>${t("btn_got_it")}</button>
      </div>
    </div>
  `,
    { kind: "tip" },
  );
}

function showUpgradesModal() {
  const chunks = [];
  if (game.equippedModules.length) {
    chunks.push(
      `<div class="modal-section"><h3>${t("loadout_mod_head", { used: game.equippedModules.length, max: getMaxModuleSlots() })}</h3>${game.equippedModules
        .map((m) => {
          const lm = tModule(m);
          return `<div class="line-row"><span class="line-left">${gameIcon(m.id, "art-md")}<div><strong>${lm.name}</strong><div class="item-desc">${lm.desc}</div></div></span></div>`;
        })
        .join("")}</div>`,
    );
  }
  if (game.relics.length) {
    chunks.push(
      `<div class="modal-section"><h3>${t("loadout_relic_head", { n: game.relics.length })}</h3>${game.relics
        .map((id) => {
          const lr = tRelic(id);
          return `<div class="line-row"><span class="line-left">${gameIcon(id, "art-md")}<div><strong>${lr.name}</strong><div class="item-desc">${lr.desc}</div></div></span></div>`;
        })
        .join("")}</div>`,
    );
  }
  if (game.banes.length) {
    chunks.push(
      `<div class="modal-section"><h3>${t("loadout_bane_head", { n: game.banes.length })}</h3>${game.banes
        .map((id) => {
          const lb = tBane(id);
          return `<div class="line-row"><span class="line-left">${gameIcon(id, "art-md")}<div><strong class="text-danger-strong">${lb.name}</strong><div class="item-desc">${lb.desc}</div></div></span></div>`;
        })
        .join("")}</div>`,
    );
  }
  showModal(
    `
    <div class="modal-head">
      <div><p class="stage-eyebrow">${t("loadout_eyebrow")}</p><h2 class="modal-title">${t("loadout_title")}</h2></div>
      <button type="button" class="icon-btn" onclick="closeModal()" aria-label="${t("btn_close")}">${uiIcon("close")}</button>
    </div>
    ${chunks.length ? chunks.join("") : `<p class="modal-body-text">${t("loadout_empty")}</p>`}
    <div class="modal-footer">
      <button type="button" class="btn btn-secondary btn-sm" onclick="showCodex('modifiers')">${t("loadout_mod_manual")}</button>
      <div class="modal-footer-end"><button type="button" class="btn btn-primary" onclick="closeModal()" data-autofocus>${t("btn_close")}</button></div>
    </div>
  `,
    { kind: "upgrades" },
  );
}

function voyageReceipt() {
  const s = game.lastSettlement;
  if (!s) return "";
  return `<details class="voyage-receipt">
    <summary>${t("receipt_summary", { round: s.round, shipped: s.shipped, bal: tGold(s.balance) })}</summary>
    <div><span>${t("receipt_rev")} <strong>${tGold(s.revenue)}</strong></span>
      <span>${t("receipt_cost")} <strong>${tGold(s.costs)}</strong></span>
      <span>${t("receipt_tax")} <strong>${tGold(s.tax)}</strong></span>
      <span>${t("receipt_net")} <strong>${tSignedGold(s.revenue - s.costs - s.tax)}</strong></span></div>
  </details>`;
}

function showLogModal() {
  const html =
    logs
      .slice(-80)
      .map((m) => `<div class="log-line">${escapeHtml(m)}</div>`)
      .join("") || `<p class="modal-body-text">${t("log_empty")}</p>`;
  showModal(
    `
    <div class="modal-head">
      <div><p class="stage-eyebrow">${t("log_eyebrow", { cur: game.currentRound, max: game.maxRounds })}</p><h2 class="modal-title">${t("log_title")}</h2></div>
      <button type="button" class="icon-btn" onclick="closeModal()" aria-label="${t("btn_close")}">${uiIcon("close")}</button>
    </div>
    <div class="log-list">${voyageReceipt()}${html}</div>
    <div class="modal-footer"><div class="modal-footer-end"><button type="button" class="btn btn-primary" onclick="closeModal()" data-autofocus>${t("btn_close")}</button></div></div>
  `,
    { kind: "log" },
  );
}

function showOrderDetailModal(id) {
  const o = game.customerCards[id];
  if (!o) return;
  const prev = getOrderPreview(o);
  const repVal = `+${tRep(prev.repGain)}${prev.grantsRelic ? t("order_relic_suffix") : ""}`;
  showModal(
    `
    <div class="modal-head">
      <div><p class="stage-eyebrow">${tPort(o.demandPort)}</p><h2 class="modal-title">${t("order_modal_title")}</h2></div>
      <button type="button" class="icon-btn" onclick="closeModal()" aria-label="${t("btn_close")}">${uiIcon("close")}</button>
    </div>
    <div class="summary-card card">
      <div class="summary-row"><span>${t("order_modal_reward")}</span><span class="val">${tGold(prev.reward)}</span></div>
      <div class="summary-row"><span>${t("order_modal_freight")}</span><span class="val${prev.transport > 0 ? " is-neg" : ""}">${prev.transport > 0 ? `-${tGold(prev.transport)}` : tGold(0)}</span></div>
      ${prev.totalVat > 0 ? `<div class="summary-row"><span>${t("order_modal_vat")}</span><span class="val is-neg">-${tGold(prev.totalVat)}</span></div>` : ""}
      ${hasRelic("jade_abacus") ? `<div class="summary-row"><span>${t("order_modal_jade")}</span><span class="val is-pos">+${tGold(4)}</span></div>` : ""}
      <div class="summary-row is-total"><span>${t("order_modal_net")}</span><span class="val ${netGoldTone(prev.netProfit)}">${tSignedGold(prev.netProfit)}</span></div>
      <div class="summary-row"><span>${t("order_modal_rep")}</span><span class="val is-gilt">${repVal}</span></div>
    </div>
    <p class="modal-footnote">${t("order_modal_note")}</p>
    <div class="modal-footer"><div class="modal-footer-end"><button type="button" class="btn btn-primary" onclick="closeModal()" data-autofocus>${t("btn_close")}</button></div></div>
  `,
    { kind: "order_detail", arg: id },
  );
}

function getPendingObligations() {
  const inYard = [4, "module_draft", "module_swap"].includes(game.phase);
  const settled = inYard || game.phase === 3;
  const wages = settled && !game.wagesOwed ? 0 : wageBill();
  const maint = inYard || game.maintenancePaid ? 0 : getEffectiveMaintCost();
  const tax =
    inYard && !game._mpFinalSettled
      ? calcIncomeTax(game.roundRevenue - game.roundCosts)
      : 0;
  return { wages, maint, tax, total: wages + maint + tax };
}

function remainingGold(value) {
  return tRemainingGold(value);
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
  showModal(
    `
    <div class="modal-head">
      <div><p class="stage-eyebrow">${t("warn_eyebrow", { round })}</p>
        <h2 class="modal-title">${t(atOrders ? "warn_orders_title" : "warn_bankrupt_title")}</h2></div>
      <button type="button" class="icon-btn" onclick="closeModal()" aria-label="${t("btn_close")}">${uiIcon("close")}</button>
    </div>
    <p class="modal-body-text">${t("warn_body", {
      money: tGold(game.money),
      wagesPart: wages ? t("warn_wages_part", { wages: tGold(wages) }) : "",
      maint: tGold(maint),
      shortage: tGold(shortage),
      phasePart: t(atOrders ? "warn_phase_orders" : "warn_phase_dock"),
      modePart: t(mp ? "warn_mode_mp" : "warn_mode_sp"),
    })}</p>
    <div class="modal-footer">
      <button type="button" class="btn btn-secondary" data-autofocus onclick="closeModal()">${t(atOrders ? "warn_btn_orders" : "warn_btn_back")}</button>
      <button type="button" class="btn btn-danger" id="accept-shortfall">${t(atOrders ? "warn_btn_dock" : "warn_btn_end")}</button>
    </div>`,
    { kind: "review_dock" },
  );
  const acceptBtn = document.getElementById("accept-shortfall");
  if (acceptBtn) {
    acceptBtn.onclick = () => {
      closeModal();
      if (game.phase === phase && game.currentRound === round) nextPhase(true);
    };
  }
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
  _activeModalRef = opts.kind ? { kind: opts.kind, arg: opts.arg } : null;
  root.innerHTML = `<div class="modal-backdrop" onclick="if(event.target===this)closeModal()"><div class="modal-card${opts.size === "lg" ? " modal-lg" : ""}${opts.size === "tour" ? " modal-tour" : ""}" role="dialog" aria-modal="true">${html}</div></div>`;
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
    (opts.size === "tour" ? root.querySelector("[data-autofocus]") : null) ||
    root.querySelector(".modal-card .icon-btn") ||
    root.querySelector("[data-autofocus]") ||
    root.querySelector(".modal-card button");
  if (focusTarget) focusTarget.focus({ preventScroll: true });
  if (typeof saveUiState === "function") saveUiState();
}

function closeModal() {
  const root = document.getElementById("modal-root");
  _activeModalRef = null;
  if (typeof saveUiState === "function") saveUiState();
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

function refreshOpenOverlayOnLangChange() {
  if (typeof isDrawerOpen === "function" && isDrawerOpen()) {
    const titleEl = document.getElementById("ship-drawer-title");
    if (titleEl) titleEl.textContent = t("rail_ship_drawer_title");
    renderStatus();
  }
  if (!_activeModalRef) return;
  const { kind, arg } = _activeModalRef;
  if (kind === "codex") showCodex(arg);
  else if (kind === "glossary") showGlossaryModal(arg);
  else if (kind === "tip") showTipModal();
  else if (kind === "upgrades") showUpgradesModal();
  else if (kind === "log") showLogModal();
  else if (kind === "order_detail") showOrderDetailModal(arg);
  else if (kind === "review_dock") reviewDock();
  else if (kind === "review_loans") reviewLoans();
  else if (kind === "rumor") showRumorBoard();
  else if (kind === "achievements") showAchievementsModal();
  else if (kind === "tips") showTips();
  else if (kind === "tutorial") showTutorial(arg);
  else if (
    kind === "mp_standings" &&
    typeof showMpStandingsModal === "function"
  )
    showMpStandingsModal();
  else if (kind === "host_room" && typeof openHostRoomModal === "function")
    openHostRoomModal();
  else if (kind === "invite_room" && typeof openInviteRoomModal === "function")
    openInviteRoomModal();
  else if (
    kind === "clear_history" &&
    typeof confirmClearHistory === "function"
  )
    confirmClearHistory();
  else if (kind === "restart" && typeof confirmRestart === "function")
    confirmRestart();
}

function showRumorBoard() {
  const cost = getEffectiveIntelCost();
  const noMore = game.phase2DemandTags.length === 0;
  const canAfford = game.money >= cost;
  const perPurchase = hasModule("brokers_network") ? 2 : 1;
  const willReveal = Math.min(perPurchase, game.phase2DemandTags.length);
  const purchaseText = noMore
    ? t("rumor_none_left")
    : t(willReveal === 1 ? "rumor_desc_one" : "rumor_desc_many", {
        n: willReveal,
        cost: tGold(cost),
      });
  const buyBtnText = noMore
    ? t("rumor_none_btn")
    : canAfford
      ? t(willReveal === 1 ? "rumor_buy_one" : "rumor_buy_many", {
          cost: tGold(cost),
        })
      : t("need_gold", { gold: tGold(cost) });
  showModal(
    `
    <div class="modal-head">
      <div><p class="stage-eyebrow">${t("task_market")}</p><h2 class="modal-title">${t("rumor_title")}</h2></div>
      <button type="button" class="icon-btn" onclick="closeModal()" aria-label="${t("btn_close")}">${uiIcon("close")}</button>
    </div>
    <p class="modal-body-text">${purchaseText}</p>
    <button type="button" class="btn btn-primary btn-block" onclick="purchaseIntel(); ${canAfford ? "showRumorBoard()" : "closeModal()"}" ${noMore || (!canAfford && !isMpActive()) ? "disabled" : ""}>
      ${buyBtnText}
    </button>
    <div class="modal-section">
      <h3>${uiIcon("sparkle")} ${t("rumor_known_head", { n: game.revealedIntel.length })}</h3>
      ${game.revealedIntel.length ? game.revealedIntel.map((i) => `<div class="line-row"><span class="line-left">${gameIcon(i.item, "art-xs")}<span>${tPort(i.port)}</span></span><span class="line-right">${t("rumor_wants", { good: tGood(i.item) })}</span></div>`).join("") : `<p>${t("rumor_none_yet")}</p>`}
    </div>
    <div class="modal-footer"><div class="modal-footer-end"><button type="button" class="btn btn-secondary" onclick="closeModal()">${t("btn_close")}</button></div></div>
  `,
    { kind: "rumor" },
  );
}

function showAchievementsModal() {
  const meta = getMetaStats();
  const unlocked = meta.unlocked || [];
  const info = getRankInfo();
  const next = getNextUnlock(info.rank);
  const fleet = [
    ...CAPTAINS.map((c) => ({
      id: c.id,
      name: tCaptain(c).name,
      rank: c.unlockRank,
    })),
    ...SHIP_TYPES.map((s) => ({
      id: s.id,
      name: tShip(s).name,
      rank: s.unlockRank,
    })),
  ].sort((a, b) => a.rank - b.rank || a.name.localeCompare(b.name));
  showModal(
    `
    <div class="modal-head">
      <div><p class="stage-eyebrow">${t("ach_eyebrow")}</p><h2 class="modal-title">${t("ach_title")}</h2></div>
      <button type="button" class="icon-btn" onclick="closeModal()" aria-label="${t("btn_close")}">${uiIcon("close")}</button>
    </div>
    <div class="modal-section">
      <div class="rank-row"><span>${t("ach_cap_rank", { rank: info.rank })}</span><span>${t("xp_of", { cur: info.totalXp, next: info.nextFloor })}</span></div>
      <div class="progress-track"><div class="progress-fill" style="width:${info.pct}%"></div></div>
      <p class="rank-sub">${t("ach_sub", { best: meta.bestScore || 0, runs: meta.runs || 0, next: next ? t("ach_next", { rank: next.rank }) : "" })}</p>
    </div>
    <span class="section-label">${t("ach_unlocks_lbl")}</span>
    <div class="fleet-grid">
      ${fleet
        .map((f) => {
          const open = info.rank >= f.rank;
          return `<div class="fleet-row${open ? "" : " is-locked"}"><span class="fleet-row-left">${gameIcon(f.id, "art-sm")}<span>${f.name}</span></span><span class="chip${open ? " chip-jade" : ""}">${open ? t("ach_unlocked") : tRank(f.rank)}</span></div>`;
        })
        .join("")}
    </div>
    <span class="section-label">${t("hub_trophies")}</span>
    <div class="trophy-grid">
      ${ACHIEVEMENTS.map((a) => {
        const ok = unlocked.includes(a.id);
        const la = tAchievement(a);
        return `<div class="trophy-card${ok ? " is-unlocked" : ""}">${gameIcon(a.id, "art-lg")}<div><div class="trophy-name">${la.name}</div><div class="trophy-desc">${la.desc}</div></div></div>`;
      }).join("")}
    </div>
    <div class="modal-footer"><div class="modal-footer-end"><button type="button" class="btn btn-primary" onclick="closeModal()" data-autofocus>${t("btn_close")}</button></div></div>
  `,
    { size: "lg", kind: "achievements" },
  );
}

function buildCodexFlowHTML() {
  if (isZh()) {
    return `
      <div class="codex-goal-bar">
        <div><strong>金币（金）</strong>用于采买货物、缴纳维护开支与升级，防止船队破产。</div>
        <div><strong>声望</strong>是全部${MAX_ROUNDS}个回合的决胜得分，同分时由金币决出高低。</div>
      </div>
      <div class="codex-flow-grid">
        <article class="codex-step-card">
          <span class="codex-step-num">1 · 航线</span>
          <h4>航道与福缘</h4>
          <ul>
            <li><strong>航道：</strong>决定本回合的运费倍率、订单加成、御税与海上奇遇概率。</li>
            <li><strong>福缘：</strong>仅限本回合生效的免费临时增益，无副作用（刷新需5金，象牙骰子每回合首次免费）。</li>
          </ul>
        </article>
        <article class="codex-step-card">
          <span class="codex-step-num">2 · 备货</span>
          <h4>货物市场与工坊工匠</h4>
          <ul>
            <li><strong>货物市场：</strong>最多购入5份货批，可<strong>保留</strong>1份留待下回合，6金刷新（象牙骰子每回合首次免费），或5金购买<strong>牙行密语</strong>（港口先知或牙行网络仅需2金）锁定保底订单。</li>
            <li><strong>工坊工匠：</strong>可选制作。原料立即扣除，成品在<strong>进港结算时入舱供下回合使用</strong>，已雇工匠皆领工资。</li>
          </ul>
        </article>
        <article class="codex-step-card">
          <span class="codex-step-num">3 · 订单</span>
          <h4>海上奇遇与港口订单</h4>
          <ul>
            <li><strong>海上奇遇：</strong>按航道风险在进港前触发，附清晰花费、收益、风险与稳妥标签及结果摘要。</li>
            <li><strong>港口订单：</strong>交付货物赚取净收益与声望。<strong>热销</strong>多付25%金币，第3、5、7、8回合的<strong>精英订单</strong>需2至3份同一种原料与1份成品，额外奖25声望与1件遗物（遗物集齐则改奖35声望），且免增值税。</li>
          </ul>
        </article>
        <article class="codex-step-card">
          <span class="codex-step-num">4 · 进港</span>
          <h4>进港结算与船坞</h4>
          <ul>
            <li><strong>进港结算：</strong>工坊成品入舱并自动扣除工资，确认缴纳船只维护费后进入船坞。</li>
            <li><strong>船坞：</strong>升级旗舰等级（运费减5金，最低4金，并开1模块槽位）、<strong>免费（0金）</strong>抽取或替换船舶模块，或20金清除厄运，离港时结算所得税。</li>
          </ul>
        </article>
      </div>
      <div class="modal-section">
        <h3>${uiIcon("scale")} 核心规则与经济公式</h3>
        <ul>
          <li><strong>运费：</strong>每件货物基础2金，先减去保底前减免：每级旗舰5金、疾风快船3金，顺风顺水生效时再加4金，最低4金；随后散货索具按件数每件再减1金、超载引擎再减5金（最低0金），再乘航道与丝路顺风倍率（向下取整）。之后藤壶覆底加3金；若订单含丝绸类货物，丝绸专营将运费降为0金。</li>
          <li><strong>增值税（5%）：</strong>仅对普通成品订单的预估利润征收（售价减平均原料成本与标准工匠基础工资），原料订单与精英订单免征。</li>
          <li><strong>维护开支：</strong>工匠工资加上船只维护费（基础15金），进港不足即告破产。</li>
          <li><strong>所得税（10%）：</strong>离港时按本回合正净盈利征收，绝不会导致破产。</li>
          <li><strong>第4回合里程碑：</strong>通过第4回合免费获赠1件遗物（遗物集齐则改赠35声望）。</li>
          <li><strong>多人联机：</strong>支持双人对决与2至5人公开房间，所有船长的实时金币与声望会同步展示于船队排行与底栏。拒绝邀请触发20秒冷却，断线泊位保留60秒。</li>
          <li><strong>船长互助：</strong>多人联机中金币不足时，可在底栏向其他船长求助，由对方代付（无需偿还）或借出（不计利息，可随时在船队排行中还款，未还余款会在对局结束时于所得税之后自动扣还）。快捷消息可分享库存、工匠或卡片。</li>
        </ul>
      </div>
      <p class="modal-footnote">快捷键：Ctrl+S 保存单人进度 · Ctrl+N 推进当前阶段 · Ctrl+R 重开单人航行或离开对局 · F1 打开本手册 · Esc 关闭窗口 · 方向键切换选项。</p>
    `;
  }
  return `
    <div class="codex-goal-bar">
      <div><strong>Gold (g)</strong> pays for Cargo, Upkeep, and Upgrades so you do not go bankrupt.</div>
      <div><strong>Renown</strong> is your score across all ${MAX_ROUNDS} rounds (Gold breaks co-op ties).</div>
    </div>
    <div class="codex-flow-grid">
      <article class="codex-step-card">
        <span class="codex-step-num">1 · Route</span>
        <h4>Sea Lane &amp; Fortune</h4>
        <ul>
          <li><strong>Sea Lane:</strong> sets Shipping, order Gold or Renown bonuses, Imperial Tariffs, and Maritime Encounter odds for 1 round.</li>
          <li><strong>Fortune:</strong> free bonus lasting 1 round only with no downside (Reroll costs 5g; first reroll each round is free with Ivory Dice).</li>
        </ul>
      </article>
      <article class="codex-step-card">
        <span class="codex-step-num">2 · Cargo</span>
        <h4>Cargo Market &amp; Artisans</h4>
        <ul>
          <li><strong>Cargo Market:</strong> buy up to 5 lots, <strong>Keep</strong> 1 unbought lot for next round, Reroll for 6g (first each round free with Ivory Dice), or buy <strong>Broker's Whispers</strong> (5g; 2g with Harbor Oracle or Broker's Network) for guaranteed Port Orders.</li>
          <li><strong>Artisan Workshop:</strong> optional crafting. Raw goods leave now; Crafted goods arrive at <strong>Dock for the next round</strong>. Hired artisans always charge wages.</li>
        </ul>
      </article>
      <article class="codex-step-card">
        <span class="codex-step-num">3 · Orders</span>
        <h4>Encounter &amp; Port Orders</h4>
        <ul>
          <li><strong>Maritime Encounter:</strong> may trigger before port based on Sea Lane risk. Every choice shows colored Cost, Gain, Risk, and Safe badges plus an Outcome summary.</li>
          <li><strong>Port Orders:</strong> ship cargo for Net Gold and Renown. <strong>Surge</strong> pays +25% Gold; <strong>Elite Orders</strong> (Rounds 3, 5, 7, 8) need 2 to 3 units of one raw good and 1 crafted good, grant +25 Renown and a Relic (or +35 Renown if all 8 Relics are owned), and pay zero VAT.</li>
        </ul>
      </article>
      <article class="codex-step-card">
        <span class="codex-step-num">4 · Dock</span>
        <h4>Settlement &amp; Shipyard</h4>
        <ul>
          <li><strong>Dock Settlement:</strong> workshop goods enter your hold, Artisan wages pay automatically, then confirm Ship upkeep.</li>
          <li><strong>Shipyard:</strong> upgrade Flagship Level (cuts Shipping 5g down to a 4g floor and opens 1 module slot), draft or swap Ship Modules for <strong>free (0g)</strong>, or cleanse Banes (20g). Leaving settles Income tax.</li>
        </ul>
      </article>
    </div>
    <div class="modal-section">
      <h3>${uiIcon("scale")} Core Rules &amp; Economy</h3>
      <ul>
        <li><strong>Shipping:</strong> 2g per item, minus a discount before the floor: 5g per Flagship Level, 3g for Swift Clipper, and 4g while Favorable Tides is active, with a 4g floor. Bulk Rigging then subtracts 1g per item and Overdrive Engine subtracts 5g (both floor at 0g), followed by Sea Lane and Silk Road Tailwind multipliers (rounded down). Barnacle Hull then adds 3g unless Silk Monopoly waives a silk order's Shipping to 0g.</li>
        <li><strong>VAT (5%):</strong> charged on estimated profit (selling price minus average material cost and standard artisan base wage) of standard crafted orders only. Raw orders and Elite Orders never pay VAT.</li>
        <li><strong>Upkeep:</strong> Artisan wages plus Ship upkeep (15g base). Falling short at Dock ends your fleet in bankruptcy.</li>
        <li><strong>Income tax (10%):</strong> collected on positive net round profit when leaving the Shipyard. Cannot cause bankruptcy.</li>
        <li><strong>Round 4 Milestone:</strong> clearing Round 4 grants 1 free permanent Relic (or +35 Renown if all 8 Relics are owned).</li>
        <li><strong>Co-op:</strong> 2P Duels or 2 to 5 player Public Rooms. Live Gold and Renown appear in Fleet Standings and the bottom bar. Declining an invite sets a 20s cooldown; disconnected seats hold for 60s.</li>
        <li><strong>Captain's Aid:</strong> short of Gold in a co-op match? Ask from the bottom bar, and another captain can Pay (a gift) or Lend (no interest; repay any time from Fleet Standings, or the balance is collected after Income tax when the match ends). Quick messages share your goods, Artisans, or a card.</li>
      </ul>
    </div>
    <p class="modal-footnote">Shortcuts: Ctrl+S saves solo progress · Ctrl+N advances the stage · Ctrl+R restarts solo run or leaves match · F1 opens this Manual · Esc closes windows · Arrow keys move between options.</p>
  `;
}

function buildCodexRecipesHTML() {
  const zh = isZh();
  const guildMap = zh
    ? {
        weaver: { name: "纺织女工或纺织大师", wage: "8金或12金" },
        master: { name: "纺织大师", wage: "12金" },
        sachet_maker: { name: "香囊匠人", wage: "20金" },
      }
    : {
        weaver: { name: "Weaver or Master Weaver", wage: "8g or 12g" },
        master: { name: "Master Weaver", wage: "12g" },
        sachet_maker: { name: "Sachet Maker", wage: "20g" },
      };
  const rawCards = RESOURCES.map((r) => {
    const c = COMMODITIES[r];
    const portsStr = c.ports.map((p) => tPortShort(p)).join(zh ? "、" : " & ");
    return `<div class="codex-item-row">
      ${gameIcon(r, "art-sm")}
      <div class="codex-item-copy">
        <strong>${tGood(r)}${zh ? "（原料）" : " (Raw Good)"}</strong>
        <span>${zh ? `基础单价：${c.basePrice[0]}至${c.basePrice[1]}金 · 产港低价：${portsStr}` : `Base price: ${c.basePrice[0]}g to ${c.basePrice[1]}g · Cheaper at ${portsStr}`}</span>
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
          `<span class="codex-mat">${gameIcon(m, "art-xs")}<span>${tGoodShort(m)} ×${n}</span></span>`,
      )
      .join(`<span class="codex-plus">+</span>`);
    return `<article class="codex-recipe-card">
      <div class="codex-recipe-top">
        ${gameIcon(prod, "art-md")}
        <div>
          <strong>${tGood(prod)}</strong>
          <span>${zh ? `订单收购价：${minP}至${maxP}金` : `Order value: ${minP}g to ${maxP}g`}</span>
        </div>
      </div>
      <div class="codex-recipe-mats">${mats}</div>
      <div class="codex-recipe-foot"><span>${guild.name}</span><span>${zh ? `工资${guild.wage}` : `Wage ${guild.wage}`}</span></div>
    </article>`;
  }).join("");
  return `
    <div class="modal-section">
      <h3>${uiIcon("package")} ${zh ? "基础原料（原料订单免增值税）" : "Raw Goods (No VAT on Orders)"}</h3>
      <div class="codex-item-grid">${rawCards}</div>
    </div>
    <p class="modal-body-text">${
      zh
        ? "<strong>工坊交付时机：</strong>指派任务时原料立即扣除，成品于港口订单之后的<strong>进港结算</strong>时入舱，供下一回合交付。工匠制作2件成品后晋升为<strong>熟练</strong>（基础产出翻倍），持有苏州织机仅需1件。"
        : "<strong>Artisan Timing:</strong> raw materials leave your hold immediately when assigned. Crafted goods arrive at <strong>Dock Settlement</strong> after Port Orders, ready for the next round. Artisans promote to <strong>Skilled</strong> (double base output) after crafting 2 goods, or 1 with Loom of Suzhou."
    }</p>
    <div class="codex-recipe-grid">${cards}</div>
  `;
}

function buildCodexModifiersHTML() {
  const zh = isZh();
  return `
    <div class="codex-legend-grid">
      <div class="codex-legend-card is-jade">
        <strong>${zh ? `福缘（${BOONS.length}种）` : `Fortunes (${BOONS.length})`}</strong>
        <span>${zh ? "仅1回合 · 免费 · 纯增益" : "1 Round · Free · Pure Bonus"}</span>
        <p>${zh ? "每回合第1步抽取，无任何副作用，下一回合开始时自动失效。" : "Drafted each round in Step 1. Zero downside; expires when the next round starts."}</p>
      </div>
      <div class="codex-legend-card is-azure">
        <strong>${zh ? `船舶模块（${MODULES.length}种）` : `Ship Modules (${MODULES.length})`}</strong>
        <span>${zh ? "永久 · 免费（0金）· 占1模块槽位" : "Permanent · Free (0g) · Uses 1 Module Slot"}</span>
        <p>${zh ? "在船坞抽取或替换，通常将强力永久增益与代价或专精路线相结合。" : "Drafted or swapped at the Shipyard. Combines a permanent bonus with a tradeoff or specialty."}</p>
      </div>
      <div class="codex-legend-card is-gilt">
        <strong>${zh ? `遗物（${Object.keys(RELICS).length}件）` : `Relics (${Object.keys(RELICS).length})`}</strong>
        <span>${zh ? "永久 · 不占模块槽位 · 无副作用" : "Permanent · No Module Slot · No Downside"}</span>
        <p>${zh ? "来自船长初始携带、精英订单、第4回合里程碑及古玩行商奇遇。" : "Earned from Captains, Elite Orders, Round 4 Milestone, and Wandering Antiquarian encounters."}</p>
      </div>
      <div class="codex-legend-card is-danger">
        <strong>${zh ? `海上厄运（${Object.keys(BANES).length}项）` : `Maritime Banes (${Object.keys(BANES).length})`}</strong>
        <span>${zh ? "持久生效 · 船坞20金清除" : "Until Cleansed · 20g at Shipyard"}</span>
        <p>${zh ? "高风险奇遇引发的负面状态，可在船坞随时花费20金清除。" : "Penalties from risky encounter choices. Cleanse anytime at the Shipyard for 20g each."}</p>
      </div>
    </div>
    <div class="modal-section">
      <h3>${uiIcon("map")} ${zh ? `航道（${SEA_LANES.length}条 · 仅本回合）` : `Sea Lanes (${SEA_LANES.length} · 1 Round Each)`}</h3>
      <div class="codex-item-grid">
        ${SEA_LANES.map((raw) => {
          const l = tLane(raw);
          return `<div class="codex-item-row">
            ${gameIcon(l.id, "art-sm")}
            <div class="codex-item-copy">
              <strong>${l.name} · ${l.riskLabel}</strong>
              <span>${l.desc}</span>
            </div>
          </div>`;
        }).join("")}
      </div>
    </div>
    <div class="modal-section">
      <h3>${uiIcon("anchor")} ${zh ? `船舶模块（${MODULES.length}种 · 永久）` : `Ship Modules (${MODULES.length} · Permanent)`}</h3>
      <div class="codex-item-grid">
        ${MODULES.map((raw) => {
          const m = tModule(raw);
          return `<div class="codex-item-row">
            ${gameIcon(m.id, "art-sm")}
            <div class="codex-item-copy">
              <strong>${m.name}</strong>
              <span class="is-pos">+ ${m.gain}</span>
              ${m.tradeoff ? `<span class="is-neg">${zh ? "！" : "! "}${m.tradeoff}</span>` : `<span class="codex-item-safe">${t("mod_no_downside")}</span>`}
            </div>
          </div>`;
        }).join("")}
      </div>
    </div>
    <div class="modal-section">
      <h3>${uiIcon("sparkle")} ${zh ? `福缘（${BOONS.length}种 · 仅本回合）` : `Fortunes (${BOONS.length} · 1 Round)`}</h3>
      <div class="codex-item-grid">
        ${BOONS.map((raw) => {
          const b = tBoon(raw);
          return `<div class="codex-item-row">
            ${gameIcon(b.id, "art-sm")}
            <div class="codex-item-copy">
              <strong>${b.name}</strong>
              <span>${b.gain}</span>
            </div>
          </div>`;
        }).join("")}
      </div>
    </div>
    <div class="modal-section">
      <h3>${uiIcon("trophy")} ${zh ? "遗物与海上厄运" : "Relics & Maritime Banes"}</h3>
      <div class="codex-item-grid">
        ${Object.keys(RELICS)
          .map((id) => {
            const r = tRelic(id);
            return `<div class="codex-item-row">
              ${gameIcon(r.id, "art-sm")}
              <div class="codex-item-copy">
                <strong>${r.name}</strong>
                <span>${r.desc}</span>
              </div>
            </div>`;
          })
          .join("")}
        ${Object.keys(BANES)
          .map((id) => {
            const b = tBane(id);
            return `<div class="codex-item-row is-bane">
              ${gameIcon(b.id, "art-sm")}
              <div class="codex-item-copy">
                <strong class="is-neg">${b.name}${zh ? "（厄运）" : " (Bane)"}</strong>
                <span>${b.desc}</span>
              </div>
            </div>`;
          })
          .join("")}
      </div>
    </div>
  `;
}

function buildCodexGlossaryHTML() {
  const zh = isZh();
  const keys = Object.keys(GLOSSARY);
  const entries = keys
    .map((k) => tGlossaryEntry(k))
    .sort((a, b) => a.term.localeCompare(b.term, zh ? "zh-Hans-CN" : "en"));
  return `
    <p class="modal-body-text">${
      zh
        ? "完整收录单人与多人航程中涉及的全部术语、税费、机制与状态释义。"
        : "Complete A to Z reference for every game term, tax, fee, and status across solo and co-op voyages."
    }</p>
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
  const zh = isZh();
  return `
    <div class="modal-section">
      <h3>${uiIcon("crown")} ${zh ? `船长名录（${CAPTAINS.length}位）` : `Captains (${CAPTAINS.length})`}</h3>
      <div class="codex-item-grid">
        ${CAPTAINS.map((raw) => {
          const c = tCaptain(raw);
          return `<div class="codex-item-row">
            ${gameIcon(c.id, "art-sm")}
            <div class="codex-item-copy">
              <strong>${c.name} · ${tRank(c.unlockRank)}</strong>
              <span class="codex-item-safe">${tGold(c.startGold)} · ${tHullLevel(c.startShip)} · ${c.title}</span>
              <span>${c.desc}</span>
            </div>
          </div>`;
        }).join("")}
      </div>
    </div>
    <div class="modal-section">
      <h3>${uiIcon("ship")} ${zh ? `旗舰图鉴（${SHIP_TYPES.length}艘）` : `Flagships (${SHIP_TYPES.length})`}</h3>
      <div class="codex-item-grid">
        ${SHIP_TYPES.map((raw) => {
          const s = tShip(raw);
          return `<div class="codex-item-row">
            ${gameIcon(s.id, "art-sm")}
            <div class="codex-item-copy">
              <strong>${s.name} · ${tRank(s.unlockRank)}</strong>
              <span class="codex-item-safe">${s.effectLabel}</span>
              <span>${s.desc}</span>
            </div>
          </div>`;
        }).join("")}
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
      <div><p class="stage-eyebrow">${t("manual_eyebrow")}</p><h2 class="modal-title">${t("manual_title")}</h2></div>
      <button type="button" class="icon-btn" onclick="closeModal()" aria-label="${t("btn_close")}">${uiIcon("close")}</button>
    </div>
    <div class="codex-tabs" role="tablist" aria-label="${t("manual_title")}">
      <button type="button" class="codex-tab${safeTab === "flow" ? " is-active" : ""}" role="tab" aria-selected="${safeTab === "flow"}" onclick="showCodex('flow')">${uiIcon("map")}<span>${t("manual_tab_flow")}</span></button>
      <button type="button" class="codex-tab${safeTab === "glossary" ? " is-active" : ""}" role="tab" aria-selected="${safeTab === "glossary"}" onclick="showCodex('glossary')">${uiIcon("book")}<span>${t("manual_tab_glossary")}</span></button>
      <button type="button" class="codex-tab${safeTab === "recipes" ? " is-active" : ""}" role="tab" aria-selected="${safeTab === "recipes"}" onclick="showCodex('recipes')">${uiIcon("package")}<span>${t("manual_tab_recipes")}</span></button>
      <button type="button" class="codex-tab${safeTab === "modifiers" ? " is-active" : ""}" role="tab" aria-selected="${safeTab === "modifiers"}" onclick="showCodex('modifiers')">${uiIcon("sparkle")}<span>${t("manual_tab_modifiers")}</span></button>
      <button type="button" class="codex-tab${safeTab === "fleet" ? " is-active" : ""}" role="tab" aria-selected="${safeTab === "fleet"}" onclick="showCodex('fleet')">${uiIcon("ship")}<span>${t("manual_tab_fleet")}</span></button>
    </div>
    ${bodyHtml}
    <div class="modal-footer">
      <button type="button" class="btn btn-secondary btn-sm" onclick="showTips()">${t("btn_strategy_tips")}</button>
      <div class="modal-footer-end"><button type="button" class="btn btn-primary" onclick="closeModal()" data-autofocus>${t("btn_got_it")}</button></div>
    </div>
  `,
    { size: "lg", kind: "codex", arg: safeTab },
  );
}

function showInstructions() {
  showCodex("flow");
}

function showTips() {
  const zh = isZh();
  const list = zh
    ? [
        "第1与第2回合优先完成原料订单，先攒足稳健的金币储备再雇佣工坊工匠。",
        "在货物市场大额采买前先看绿色结余，避免进港维护开支告急。",
        "购货前先买一条牙行密语，精准锁定本回合必然出现的港口订单。",
        "尽早升级至旗舰1级，永久减免5金运费并开启首个免费模块槽位。",
        "第3、5、7、8回合刷新精英订单，需2至3份同一种原料与1份成品，完成可获25点额外声望与永久遗物（遗物集齐则改获35声望）。",
        "对任何术语有疑问时，随时点击顶栏“手册”翻阅完整术语辞典。",
      ]
    : [
        "Fill raw goods orders in Rounds 1 and 2 to build a safe Gold buffer before hiring artisans.",
        "Watch your Safe Gold balance before buying big Cargo Market lots so Dock Upkeep never catches you short.",
        "Buy a Broker's Whisper before shopping to target guaranteed Port Orders.",
        "Upgrade to Flagship Level 1 early to cut Shipping by 5g and open a free module slot.",
        "Elite Orders appear on Rounds 3, 5, 7, and 8, need 2 to 3 units of one raw good plus 1 crafted good, and award +25 Renown plus a permanent Relic (or +35 Renown if all Relics are owned).",
        "Unsure about any term? Open Manual in the header or press F1 to view the complete A to Z term dictionary.",
      ];
  showModal(
    `
    <div class="modal-head">
      <div><p class="stage-eyebrow">${zh ? "进阶心得" : "Strategy"}</p><h2 class="modal-title">${zh ? "远航经营建议" : "Tips for your next run"}</h2></div>
      <button type="button" class="icon-btn" onclick="closeModal()" aria-label="${t("btn_close")}">${uiIcon("close")}</button>
    </div>
    <div class="modal-section"><ul>${list.map((x) => `<li>${x}</li>`).join("")}</ul></div>
    <div class="modal-footer">
      <button type="button" class="btn btn-secondary btn-sm" onclick="showCodex('glossary')">${t("gloss_all_terms")}</button>
      <div class="modal-footer-end"><button type="button" class="btn btn-primary" onclick="closeModal()" data-autofocus>${t("btn_got_it")}</button></div>
    </div>
  `,
    { kind: "tips" },
  );
}

function getTutorialSteps() {
  if (isZh()) {
    return [
      {
        icon: "ship",
        title: "欢迎登船",
        content: `<p>在不破产的前提下顺利完成<strong>${MAX_ROUNDS}个回合</strong>。<strong>金币</strong>维持旗舰日常运转，<strong>声望</strong>则是决定胜负的最终得分。</p>`,
      },
      {
        icon: "map",
        title: "每回合四大阶段",
        content: `<ul><li><strong>航线：</strong>择一航道并免费抽取仅本回合生效的福缘。</li><li><strong>备货：</strong>在货物市场采买货物，也可雇佣工匠制作下回合进港入舱的成品。</li><li><strong>订单：</strong>应对海上奇遇，随后交付港口订单赢取净收益与声望。</li><li><strong>进港：</strong>结清维护开支、升级旗舰等级并免费抽取永久船舶模块。</li></ul>`,
      },
      {
        icon: "coin",
        title: "保持绿色结余",
        content: `<p>维护开支（工匠工资与船只维护费）于进港结算时扣除。顶栏与左侧旗舰账册会实时标明您的<strong>结余</strong>或<strong>缺口</strong>。</p>`,
      },
      {
        icon: "sparkle",
        title: "四类强化与状态",
        content: `<ul><li><strong>福缘：</strong>仅本回合生效的免费纯增益。</li><li><strong>船舶模块：</strong>船坞免费抽取的永久强化，占1模块槽位，多带增益与代价。</li><li><strong>遗物：</strong>无副作用的永久被动宝物。</li><li><strong>海上厄运：</strong>冒险奇遇留下的负面效果，船坞20金可清除。</li></ul>`,
      },
      {
        icon: "compass",
        title: "大副引导与游戏手册",
        content: `<p>在单人启航面板保持<strong>大副引导</strong>开启，大副将在1个回合内逐项为您提示。随时点击<strong>手册</strong>即可查阅完整规则与术语辞典。</p>`,
      },
    ];
  }
  return [
    {
      icon: "ship",
      title: "Welcome aboard",
      content: `<p>Survive <strong>${MAX_ROUNDS} rounds</strong> without going bankrupt. <strong>Gold</strong> keeps your Flagship running, while <strong>Renown</strong> is your winning score.</p>`,
    },
    {
      icon: "map",
      title: "Four stages each round",
      content: `<ul><li><strong>Route:</strong> choose a Sea Lane and a free Fortune (1 round only).</li><li><strong>Cargo:</strong> buy goods, and optionally assign Artisans (Crafted goods arrive at Dock for the next round).</li><li><strong>Orders:</strong> handle any Maritime Encounter, then ship Port Orders for Net Gold and Renown.</li><li><strong>Dock:</strong> settle Upkeep, upgrade Flagship Level, and draft permanent Ship Modules for free.</li></ul>`,
    },
    {
      icon: "coin",
      title: "Keep Safe Gold green",
      content: `<p>Upkeep (Artisan wages plus Ship upkeep) is paid at Dock Settlement. Your top bar and Flagship panel always show how much Gold is <strong>Safe</strong> to spend.</p>`,
    },
    {
      icon: "sparkle",
      title: "Four kinds of modifiers",
      content: `<ul><li><strong>Fortunes:</strong> free bonuses lasting 1 round only.</li><li><strong>Ship Modules:</strong> permanent Shipyard upgrades (free to draft, use 1 module slot, often pair a Gain with a Tradeoff).</li><li><strong>Relics:</strong> permanent passives with no downside.</li><li><strong>Maritime Banes:</strong> encounter penalties cleansed at the Shipyard for 20g.</li></ul>`,
    },
    {
      icon: "compass",
      title: "First Mate Guide & Full Manual",
      content: `<p>Keep <strong>First Mate Guide</strong> enabled in Solo Departure and your First Mate will highlight each step through one guided round. Open <strong>Manual</strong> (or press <strong>F1</strong>) anytime for the full rules and A to Z term dictionary.</p>`,
    },
  ];
}

function showTutorial(step = 0) {
  const steps = getTutorialSteps();
  const total = steps.length;
  const safeStep = Math.max(0, Math.min(step, total - 1));
  const s = steps[safeStep];
  const isLast = safeStep === total - 1;
  showModal(
    `
    <div class="modal-head">
      <div><p class="stage-eyebrow">${t("tour_eyebrow", { cur: safeStep + 1, total })}</p><h2 class="modal-title">${s.title}</h2></div>
      <button type="button" class="icon-btn" onclick="closeTutorial()" aria-label="${t("btn_close")}">${uiIcon("close")}</button>
    </div>
    <div class="tour-layout">
      <div class="tour-emblem" aria-hidden="true">${uiIcon(s.icon)}</div>
      <div class="tour-copy">${s.content}</div>
    </div>
    <div class="modal-footer tour-footer">
      <div class="tour-stepper" role="group" aria-label="${t("tour_steps_aria")}">
        ${steps.map((st, i) => `<button type="button" class="tour-step${i < safeStep ? " is-done" : ""}${i === safeStep ? " is-active" : ""}" ${i === safeStep ? 'aria-current="step"' : ""} aria-label="${escapeHtml(st.title)}" title="${escapeHtml(st.title)}" onclick="showTutorial(${i})">${i + 1}</button>`).join("")}
      </div>
      <div class="modal-footer-end tour-nav">
        ${safeStep > 0 ? `<button type="button" class="btn btn-secondary btn-sm" onclick="showTutorial(${safeStep - 1})">${uiIcon("arrowLeft")}<span>${t("btn_back")}</span></button>` : ""}
        ${isLast ? `<button type="button" class="btn btn-primary btn-sm" onclick="closeTutorial()" data-autofocus>${t("btn_done")}</button>` : `<button type="button" class="btn btn-primary btn-sm" onclick="showTutorial(${safeStep + 1})" data-autofocus><span>${t("btn_next")}</span>${uiIcon("arrowRight")}</button>`}
      </div>
    </div>
  `,
    { kind: "tutorial", arg: safeStep, size: "tour" },
  );
  const card = document.querySelector("#modal-root .modal-card.modal-tour");
  if (card) {
    card.dataset.tourStep = String(safeStep);
    card.dataset.tourTotal = String(total);
  }
}

function closeTutorial() {
  closeModal();
}
