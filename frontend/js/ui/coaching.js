"use strict";

const STAGES = [
  {
    labelKey: "stage_route",
    subKey: "stage_route_sub",
    phases: ["sea_lane", "boon"],
  },
  {
    labelKey: "stage_cargo",
    subKey: "stage_cargo_sub",
    phases: ["cargo", "artisans"],
  },
  {
    labelKey: "stage_orders",
    subKey: "stage_orders_sub",
    phases: ["event", "orders"],
  },
  {
    labelKey: "stage_dock",
    subKey: "stage_dock_sub",
    phases: ["maintenance", "shipyard", "module_draft", "module_swap"],
  },
];

let _activeModal = null;
let _modalTrigger = null;

function isSoloMode() {
  return !isMpActive() && ["hub", "endgame", "bankruptcy"].includes(game.phase);
}

function getStageIndex() {
  return isSoloMode()
    ? -1
    : STAGES.findIndex((s) => s.phases.includes(game.phase));
}

function markGuidedDone() {
  writeStored(accountKey("guided_done"), 1);
}

function shouldStartGuided() {
  if (PM.guidedPref !== null) return PM.guidedPref;
  return !readStored(accountKey("guided_done")) && !PM.user.runs_cleared;
}

function toggleHubGuided() {
  PM.guidedPref = !shouldStartGuided();
  saveUiState();
  render();
}

function toggleGuidedDuringRun() {
  game.guidedMode = !game.guidedMode;
  if (game.guidedMode) showToast(t("toast_guided_show"), "emerald");
  else {
    markGuidedDone();
    showToast(t("toast_guided_hide"), "teal");
  }
  render();
}

function silkStock() {
  return SILK_GOODS.reduce((sum, good) => sum + game.inventory[good], 0);
}

function getBoonFit(boon) {
  const fit = (tone, key, params) => ({ tone, label: t(key, params) });
  const crew = allArtisans().length;
  const silk = silkStock();
  switch (boon.id) {
    case "emergency_loan":
      return game.money < 65
        ? fit("jade", "fit_low_gold")
        : fit("gilt", "fit_flex_gold");
    case "silk_wind":
      return silk >= 4
        ? fit("jade", "fit_silk_match", { n: silk })
        : fit("muted", "fit_silk_need");
    case "hemp_monopoly":
      return game.inventory["Hemp Cloth"] < 6 || game.weavers.length
        ? fit("jade", "fit_hemp_good")
        : fit("muted", "fit_hemp_have");
    case "artisan_inspiration":
    case "master_apprentice":
      if (!crew) return fit("warn", "fit_crew_zero");
      return fit("jade", crew === 1 ? "fit_crew_one" : "fit_crew_many", {
        n: crew,
      });
    case "merchant_charm":
      return game.money >= 55
        ? fit("jade", "fit_gold_strong")
        : fit("muted", "fit_buy_lots");
    case "golden_manifest":
      return fit("jade", "fit_all_round");
    case "favorable_tides":
      return fit("jade", "fit_every_order");
    case "tax_shelter":
      return game.currentRound >= 3
        ? fit("gilt", "fit_tax_big")
        : fit("muted", "fit_tax_early");
  }
}

function getModuleFit(mod) {
  const fit = (tone, key) => ({ tone, label: t(key) });
  const crew = allArtisans().length;
  switch (mod.id) {
    case "smugglers_hold":
      return fit("jade", "fit_econ_strong");
    case "bulk_hauler":
      return game.shipLevel >= MAX_SHIP_LEVEL
        ? fit("jade", "fit_lv3_free")
        : fit("gilt", "fit_upg_early");
    case "artisans_workshop":
      if (!crew) return fit("warn", "fit_crew_zero_yet");
      return fit("jade", crew === 1 ? "fit_boost_one" : "fit_boost_many");
    case "tax_evasion":
      return fit("gilt", "fit_risky_save");
    case "silk_monopoly":
      return fit(
        "jade",
        silkStock() >= 3 ? "fit_silk_synergy" : "fit_specialty",
      );
    case "brokers_network":
      return fit("jade", "fit_smart_rumors");
    case "salvage_crane":
      return fit("jade", "fit_free_refunds");
    case "overdrive_engine":
      return game.money >= 60
        ? fit("gilt", "fit_maint_warn")
        : fit("warn", "fit_maint_heavy");
  }
}

function getGuidedBrief() {
  if (!game.guidedMode || game.gameOver) return null;
  const zh = isZh();
  const reserve = getPendingObligations();
  const safe = game.money >= reserve.total;
  const spendable = game.money - reserve.total;
  const brief = (n, en, cn, targetFocusKey, codexTab) => ({
    stepLabel: t("coach_step", { n }),
    text: zh ? cn : en,
    targetFocusKey,
    codexTab,
  });
  switch (game.phase) {
    case "sea_lane":
      return brief(
        1,
        "Every round starts with a Sea Lane. Calm Tradewinds is the gentle pick, and rougher lanes pay more.",
        "每回合先选航道。顺风商道最为平稳，凶险航道回报更丰厚。",
        "stage-continue",
        "flow",
      );
    case "boon":
      return brief(
        2,
        "Fortunes are free and last one round. The note on each card tells you how well it suits your fleet.",
        "福缘免费领取，仅本回合有效。卡片上的标签会告诉您是否契合当前船队。",
        "stage-continue",
        "modifiers",
      );
    case "cargo":
      if (game.purchasedCards.size === 0) {
        return brief(
          3,
          safe
            ? `Stock up for the Port Orders ahead. ${spendable} Gold is safe to spend, and a Broker's Whisper shows you an order before you buy.`
            : "Gold is tight for Upkeep. Buy only what lets you ship an order this round.",
          safe
            ? `为接下来的港口订单备货。您有${tGold(spendable)}可放心使用，也可先买条牙行密语，提前得知一笔订单。`
            : "金币距维护开支较紧，请只采买本回合能交付订单的货物。",
          game.demandTags.length && safe ? "market-rumors" : "stage-continue",
          "flow",
        );
      }
      return brief(
        3,
        safe
          ? `Good haul. You still have ${spendable} Gold to spare, so buy more or head to the Artisans.`
          : "Buying more would leave you short of Upkeep. Head to the Artisans next.",
        safe
          ? `备货不错。您仍有${tGold(spendable)}可用，可继续采买，或前往工坊。`
          : "再买就不够支付维护开支了，请前往工坊。",
        "stage-continue",
        "flow",
      );
    case "artisans": {
      const artisans = allArtisans();
      if (isFinalRound())
        return brief(
          4,
          "This is the last round, so anything crafted now arrives too late to ship. Sail on to Port Orders.",
          "这是最后一回合，此时制作的成品已赶不上交付，请直接前往港口订单。",
          "stage-continue",
          "recipes",
        );
      if (!artisans.length) {
        return brief(
          4,
          "Artisans turn raw goods into crafted goods that arrive at Dock for the next round. They charge wages, so skipping is fine.",
          "工匠会把原料制成成品，进港时入舱，供下一回合交付。雇佣需付工资，本回合跳过也无妨。",
          "stage-continue",
          "recipes",
        );
      }
      if (artisans.some((w) => !w.task)) {
        return brief(
          4,
          "Idle artisans still collect wages. Give them a craft if you have the goods, or sail on.",
          "空闲工匠同样领取工资。若有原料可安排制作，也可直接启航。",
          "stage-continue",
          "recipes",
        );
      }
      return brief(
        4,
        "All set. Crafted goods reach your hold at Dock, ready for the next round.",
        "安排妥当。成品将在进港时入舱，供下一回合交付。",
        "stage-continue",
        "recipes",
      );
    }
    case "event":
      if (game.eventOutcome) {
        return brief(
          5,
          "That is settled. See what changed, then carry on to Port Orders.",
          "奇遇已结算。看看船队有何变化，然后前往港口订单。",
          "stage-continue",
          "flow",
        );
      }
      return brief(
        5,
        "Something stirs at sea. Read the cost, gain and risk tags on each choice before you decide.",
        "海上突发状况。抉择前先看清各选项的花费、收益与风险标签。",
        "",
        "modifiers",
      );
    case "orders": {
      const firstReady = game.customerCards.find(canShipOrder);
      if (firstReady) {
        return brief(
          6,
          "Ship what you can. Gold pays your Upkeep, and Renown wins the voyage.",
          "尽量交付订单。金币支付维护开支，声望决定最终胜负。",
          `order-complete-${firstReady.id}`,
          "flow",
        );
      }
      return brief(
        6,
        "Nothing left to ship. Sail to dock to settle Upkeep.",
        "暂无可交付的订单，可驶向港口结算维护开支。",
        "stage-continue",
        "flow",
      );
    }
    case "maintenance":
      return brief(
        7,
        "Crafted goods have landed. Pay Ship upkeep to enter the Shipyard.",
        "成品已入舱。缴纳船只维护费后即可进入船坞。",
        "stage-continue",
        "flow",
      );
    case "shipyard": {
      const openBay = getMaxModuleSlots() > game.equippedModules.length;
      const canUpgrade =
        game.shipLevel < MAX_SHIP_LEVEL && game.money >= getShipUpgradeCost();
      if (openBay) {
        return brief(
          8,
          "You have an open slot, and drafting a module is free. Fit one before you leave.",
          "您有空闲槽位，抽取模块完全免费，离港前请装上一个。",
          "ship-draft",
          "modifiers",
        );
      }
      if (canUpgrade) {
        return brief(
          8,
          "Upgrading cuts Shipping by up to 5 Gold and opens another slot. Do it if you can spare the Gold.",
          "升级可让运费最多减5金并开启新槽位，资金充裕时值得一试。",
          "ship-upgrade",
          "modifiers",
        );
      }
      return brief(
        8,
        "That is the whole loop. Start the next round whenever you are ready.",
        "完整流程到此结束，准备好即可开启下一回合。",
        "stage-continue",
        "flow",
      );
    }
    case "module_draft":
      return brief(
        8,
        "Modules are permanent. Weigh the bonus against any drawback, then install one.",
        "模块永久生效。请权衡增益与代价，再选一项安装。",
        "stage-continue",
        "modifiers",
      );
    case "module_swap":
      return brief(
        8,
        "Every slot is full. Choose a module to remove, and its bonus and drawback go with it.",
        "槽位已满，请选择要替换的模块，其增益与代价会一并移除。",
        "",
        "modifiers",
      );
  }
}

function renderCoachStripHTML() {
  const brief = getGuidedBrief();
  if (!brief) return "";
  return `<div class="coach"><p><b>${brief.stepLabel}</b> ${brief.text}</p><span class="coach-links"><button type="button" class="text-link" onclick="showCodex('${brief.codexTab}')">${t("btn_manual")}</button><button type="button" class="text-link" onclick="toggleGuidedDuringRun()">${t("coach_hide")}</button></span></div>`;
}

function getSaveSummary() {
  const saved = readSavedVoyage();
  return saved && { round: saved.currentRound, money: saved.money };
}

function getCoaching() {
  const zh = isZh();
  const reserve = getPendingObligations();
  const safe = game.money >= reserve.total;
  const spendable = game.money - reserve.total;
  const taxRate = getShownTaxRate();
  switch (game.phase) {
    case "sea_lane":
      return zh
        ? {
            title: "选择航道",
            codexTab: "flow",
            body: "决定本回合的运费倍率、订单加成、御税与海上奇遇概率。",
            steps: [
              "对比每条航道的效果与奇遇概率。",
              "点击选中一条航道，再在底栏确认启航。",
              "顺风商道适合稳健起步，凶险航道回报更高。",
            ],
            terms: [
              "运费：每交付一笔港口订单扣除的运输费。",
              "奇遇概率：进入港口订单前触发海上奇遇的概率。",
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
              "Compare each Sea Lane's effects with its encounter chance.",
              "Select a Sea Lane card, then confirm in the bottom bar.",
              "Calm Tradewinds is the safest route to start; riskier lanes can pay more.",
            ],
            terms: [
              "Shipping: fee deducted from every completed Port Order.",
              "Encounter chance: probability of a Maritime Encounter before Port Orders.",
            ],
            tip:
              game.currentRound === 1
                ? "Calm Tradewinds is the safest route for your first voyage."
                : "Higher risk lanes pay more when your Gold reserve is healthy.",
          };
    case "boon":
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
    case "cargo":
      return zh
        ? {
            title: "货物市场",
            codexTab: "flow",
            body: "预先采买港口订单所需货物。原料成本低且免增值税，成品报酬更高。",
            steps: [
              "留意标题旁的热销提示，匹配该港口或货物的订单多付25%金币。",
              "购买牙行密语可提前锁定保底港口订单，避免盲目采买。",
              ...(isFinalRound()
                ? []
                : ["点击书签可将1份未购货批保留至下一回合。"]),
              "花钱前先看底栏的可放心使用金额，确保能覆盖进港维护开支。",
            ],
            terms: [
              "原料：麻布、丝绸、茶叶。成品：麻衣、布衣、锦缎、香囊。",
              "维护开支：进港结算时缴纳的工匠工资与船只维护费总和。",
            ],
            tip: safe
              ? `您最多可花费${tGold(spendable)}且仍能覆盖${tGold(reserve.total)}维护开支。`
              : `当前金币距离维护开支尚缺${tGold(Math.abs(spendable))}。`,
          }
        : {
            title: "Cargo Market",
            codexTab: "flow",
            body: "Buy goods the ports will request in Port Orders. Raw goods are affordable and pay no VAT; crafted goods bring bigger rewards.",
            steps: [
              "Read the Surge note beside the title. Orders matching that port or good pay +25% Gold this round.",
              "Buy a Broker's Whisper to reveal guaranteed Port Orders before spending.",
              ...(isFinalRound()
                ? []
                : [
                    "Select the bookmark to keep 1 unbought lot for the next round.",
                  ]),
              "Check Safe to spend in the bottom bar so you keep enough Gold for Dock Upkeep.",
            ],
            terms: [
              "Raw goods: Hemp Cloth, Silk, and Tea Leaves. Crafted goods: Hemp Garb, Cloth Tunic, Fine Brocade, and Scented Sachet.",
              "Upkeep: Artisan wages plus Ship upkeep, paid at Dock Settlement.",
            ],
            tip: safe
              ? `You can spend up to ${spendable}g and still cover ${reserve.total}g Upkeep.`
              : `You are ${Math.abs(spendable)}g short of Upkeep.`,
          };
    case "artisans":
      return zh
        ? {
            title: "工坊工匠（可选）",
            codexTab: "recipes",
            body: "将原料加工为高价成品。原料立即扣除，成品于进港结算时入舱，供下一回合使用。",
            steps: [
              "按需雇佣工匠，每名已雇工匠进港时无论闲忙均会领工资。",
              "点击配方按钮即可向空闲工匠指派制作任务。",
              "成品会在港口订单之后的进港结算时入舱，用于下一回合。",
              "带星标的熟练工匠基础产出翻倍。",
            ],
            terms: [
              `纺织女工（${tGold(getWorkerWage("weaver"))}）：麻衣、布衣。`,
              `纺织大师（${tGold(getWorkerWage("master"))}）：麻衣、布衣、锦缎。`,
              `香囊匠人（${tGold(getWorkerWage("sachet_maker"))}）：香囊。`,
              "遣散费：遣散空闲工匠需支付1回合工资。",
            ],
            tip: isFinalRound()
              ? "这是最后一回合，此时制作的成品已赶不上交付。"
              : "金币尚紧时跳过工坊可保持低开支，先稳步积累金币。",
          }
        : {
            title: "Artisan Workshop (Optional)",
            codexTab: "recipes",
            body: "Convert raw goods into higher value crafted goods. Raw goods leave now; crafted goods arrive at Dock for the next round.",
            steps: [
              "Hire artisans only if you plan to assign them; every hired artisan collects wages at Dock.",
              "Click a craft recipe button to assign an idle artisan.",
              "Crafted goods arrive at Dock Settlement after Port Orders, ready for the next round.",
              "Skilled artisans (marked with a star) double base craft output.",
            ],
            terms: [
              `Weaver (${tGold(getWorkerWage("weaver"))}): Hemp Garb or Cloth Tunic.`,
              `Master Weaver (${tGold(getWorkerWage("master"))}): Hemp Garb, Cloth Tunic, or Fine Brocade.`,
              `Sachet Maker (${tGold(getWorkerWage("sachet_maker"))}): Scented Sachet.`,
              "Severance: dismissing an idle artisan pays 1 round of wages.",
            ],
            tip: isFinalRound()
              ? "This is the last round, so anything crafted now arrives too late to ship."
              : "Skipping artisans keeps Upkeep low while you build Gold.",
          };
    case "event":
      return zh
        ? {
            title: "海上奇遇",
            codexTab: "modifiers",
            body: "前往港口订单途中触发的突发事件，需择一方案应对。",
            steps: [
              "查看每个选项下的花费、收益、风险与稳妥彩色标签。",
              "选定方案后先查看结果明细。",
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
            body: "A sea event interrupts the round before Port Orders and asks for one decision.",
            steps: [
              "Read the colored Cost, Gain, Risk, and Safe badges on each choice.",
              "Select one option to see exactly what changed in your fleet.",
              "Click Continue to Port Orders in the bottom bar once you have reviewed the outcome.",
            ],
            terms: [
              "Maritime Bane: lingering penalty from risky choices. Cleanse it at the Shipyard for 20g.",
              "Relic: permanent passive treasure with no downside.",
            ],
            tip: "Protect your Gold reserve if you are close to Dock Upkeep.",
          };
    case "orders":
      return zh
        ? {
            title: "港口订单",
            codexTab: "flow",
            body: "交付货物赚取净收益（保障开支与扩张）以及声望（最终胜负得分）。",
            steps: [
              "可交付订单优先排在前列，并标明净收益与声望。",
              "点击“交付订单”立即出货结算。",
              "点击报酬与运费一行，可核对订单报酬、运费、增值税与声望构成。",
              `完成后点击底栏“${t(isMpActive() ? "dock_ready_dock" : "dock_sail_dock")}”。`,
            ],
            terms: [
              "净收益：报酬减去运费与增值税，再加固定加成。",
              "声望：决定单人评级与多人胜负的核心得分。",
              "热销订单：额外支付25%金币。",
              "精英订单：需2至3份同一种原料与1份成品，奖25声望与1件遗物（遗物集齐则改奖35声望），免增值税。",
            ],
            tip: "金色的交付按钮标出当前货舱能交付的最高收益组合。",
          }
        : {
            title: "Port Orders",
            codexTab: "flow",
            body: "Deliver cargo for Net Gold (to pay Upkeep and grow) and Renown (your winning score).",
            steps: [
              "Ready orders sort first. Check both Net Gold and Renown on each ticket.",
              "Click Ship order to deliver cargo immediately.",
              "Select the payout line to inspect Reward, Shipping, VAT, Net Gold, and Renown.",
              `Click ${t(isMpActive() ? "dock_ready_dock" : "dock_sail_dock")} in the bottom bar when finished.`,
            ],
            terms: [
              "Net Gold: Order Reward minus Shipping and VAT, plus fixed bonuses.",
              "Renown: your score for victory and co-op standings.",
              "Surge order: pays +25% Gold.",
              "Elite Order: needs 2 to 3 units of one raw good and 1 crafted good, pays +25 Renown and a Relic (or +35 Renown if all Relics are owned), with no VAT.",
            ],
            tip: "Gold ship buttons mark the most profitable set your cargo hold can ship right now.",
          };
    case "maintenance":
      return zh
        ? {
            title: "进港结算",
            codexTab: "flow",
            body: "工坊成品入舱并自动结清工匠工资，确认缴纳船只维护费即可进入船坞。",
            steps: [
              "查看“工坊进港成品”，确认新入舱的成品货物。",
              game.money >= getEffectiveMaintCost()
                ? "点击底栏确认缴纳船只维护费，进入船坞。"
                : "点击底栏“核查缺口”查看最终账目。",
            ],
            terms: [
              "维护开支：工匠工资加上船只维护费。",
              `所得税：按回合净盈利征收${taxRate}%，仅在离开船坞时结算。`,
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
            body: "Crafted goods arrive in your hold and Artisan wages are paid. Confirm Ship upkeep to enter the Shipyard.",
            steps: [
              "Check Workshop deliveries to see the crafted goods added for the next round.",
              game.money >= getEffectiveMaintCost()
                ? "Confirm Ship upkeep in the bottom bar to enter the Shipyard."
                : "Select Review shortfall in the bottom bar to inspect your final Gold balance.",
            ],
            terms: [
              "Upkeep: Artisan wages plus Ship upkeep.",
              `Income tax: ${taxRate}% on net round profit, paid only when leaving the Shipyard.`,
            ],
            tip:
              game.money >= getEffectiveMaintCost()
                ? "Remaining Gold carries into the Shipyard for upgrades or into the next round."
                : isMpActive()
                  ? "Falling short of Upkeep marks your fleet bankrupt for this match."
                  : "Falling short of Upkeep ends the voyage, but you keep your Captain Rank and XP.",
          };
    case "shipyard":
      return zh
        ? {
            title: "船坞",
            codexTab: "modifiers",
            body: "旗舰等级与船舶模块整局永久生效。抽取或替换船舶模块始终免费（0金）。",
            steps: [
              "升级旗舰可永久减免5金运费（最低4金）并解锁1个新模块槽位。",
              "只要有空闲模块槽位，点击“免费抽取模块”即可免费安装永久模块。",
              "若身负海上厄运，可每项花费20金在此清除。",
              isFinalRound()
                ? "整备完毕后点击底栏合上账册，并结算所得税。"
                : "整备完毕后点击底栏开启下一回合，并结算所得税。",
            ],
            terms: [
              "船舶模块：占用1个模块槽位的永久强化，抽取与替换均为0金。",
              `所得税：按本回合净盈利征收${taxRate}%，离港时自动扣缴，不会导致破产。`,
            ],
            tip:
              getMaxModuleSlots() > game.equippedModules.length
                ? "您当前有空闲模块槽位，请记得点击“免费抽取模块”领取永久强化。"
                : "未花完的金币会结转至下一回合用于采购与支付开支。",
          }
        : {
            title: "Shipyard",
            codexTab: "modifiers",
            body: "Flagship Levels and Ship Modules last for the entire voyage. Drafting or swapping a Ship Module is always free (0g).",
            steps: [
              "Upgrade your Flagship to raise Flagship Level, cutting Shipping by 5g (minimum 4g) and opening a module slot.",
              "Click Draft for free whenever a module slot is open.",
              "Cleanse any active Maritime Banes for 20g each.",
              isFinalRound()
                ? "Close the ledger when ready. Income tax is settled as you leave."
                : "Start the next round when ready. Income tax is settled as you leave.",
            ],
            terms: [
              "Ship Module: permanent upgrade filling 1 module slot, free to draft or swap.",
              `Income tax: ${taxRate}% on net round profit, settled automatically as you leave. It never causes bankruptcy.`,
            ],
            tip:
              getMaxModuleSlots() > game.equippedModules.length
                ? "You have an open module slot. Click Draft for free to add a permanent upgrade."
                : "Unspent Gold carries over to cover Upkeep on the next round.",
          };
    case "module_draft":
      return zh
        ? {
            title: "抽取船舶模块",
            codexTab: "modifiers",
            body: "免费永久强化，整局有效。请权衡每张卡的增益与代价。",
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
            body: "Free permanent upgrade for the rest of the voyage. Weigh each bonus against any tradeoff.",
            steps: [
              "Inspect all three Ship Module cards and their live fit badges.",
              "Select one card, then click Install in the bottom bar.",
              "Free reroll replaces the batch once per Shipyard visit.",
            ],
            terms: [
              "If all module slots are full, you will choose which installed Ship Module to replace next.",
            ],
            tip: "Specialty modules with no downside are strong safe picks on your first voyage.",
          };
    case "module_swap":
      return zh
        ? {
            title: "替换船舶模块",
            codexTab: "modifiers",
            body: "移除旧模块会同时取消其永久增益与代价。",
            steps: [
              "将新模块与当前已安装的模块逐一比对。",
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
              "Compare your installed Ship Modules against the incoming one.",
              "Select Replace on the module you want to remove.",
            ],
            terms: [],
            tip: "Swap out the module that least fits your current strategy.",
          };
  }
}

function getFocusable(container) {
  return [
    ...container.querySelectorAll(
      "button:not([disabled]), input, select, summary",
    ),
  ].filter((el) => el.offsetParent !== null);
}

function isModalOpen() {
  return !!document.querySelector("#modal-root .modal-card");
}

function showModal({
  kind,
  arg,
  size = "",
  eyebrow,
  title,
  body,
  foot,
  onSubmit,
}) {
  const root = document.getElementById("modal-root");
  if (!isModalOpen()) _modalTrigger = document.activeElement;
  _activeModal = { kind, arg };
  const content = `<div class="modal-body">${body}</div><div class="modal-footer">${foot}</div>`;
  root.innerHTML = `<div class="modal-backdrop" onclick="if(event.target===this)closeModal()"><div class="modal-card${size && ` modal-${size}`}" role="dialog" aria-modal="true" aria-labelledby="modal-title">
    <div class="modal-head">
      <div><p class="stage-eyebrow">${eyebrow}</p><h2 class="modal-title" id="modal-title">${title}</h2></div>
      <button type="button" class="icon-btn" onclick="closeModal()" aria-label="${t("btn_close")}">${uiIcon("close")}</button>
    </div>
    ${onSubmit ? `<form class="form-stack" onsubmit="${onSubmit}">${content}</form>` : content}
  </div></div>`;
  const focus =
    root.querySelector("[data-autofocus]") || root.querySelector(".icon-btn");
  focus.focus({ preventScroll: true });
  saveUiState();
}

function closeModal() {
  if (!isModalOpen()) return;
  _activeModal = null;
  document.getElementById("modal-root").innerHTML = "";
  saveUiState();
  _modalTrigger?.focus();
  _modalTrigger = null;
}

function modalCloseHTML(labelKey = "btn_close", cls = "btn-primary") {
  return `<div class="modal-footer-end"><button type="button" class="btn ${cls}" onclick="closeModal()">${t(labelKey)}</button></div>`;
}

function showGlossaryModal(key) {
  const entry = tGlossaryEntry(key);
  showModal({
    kind: "glossary",
    arg: key,
    eyebrow: t("gloss_eyebrow"),
    title: entry.term,
    body: `<div class="modal-section">
      <h3>${uiIcon("info")} ${entry.short}</h3>
      <p>${entry.body}</p>
    </div>`,
    foot: `<button type="button" class="btn btn-flat" onclick="showCodex('glossary')">${t("gloss_all_terms")}</button>${modalCloseHTML("btn_got_it")}`,
  });
}

function showTipModal() {
  const c = getCoaching();
  const list = (tag, rows) =>
    `<${tag}>${rows.map((x) => `<li>${x}</li>`).join("")}</${tag}>`;
  const section = (icon, titleKey, html) =>
    `<div class="modal-section"><h3>${uiIcon(icon)} ${t(titleKey)}</h3>${html}</div>`;
  showModal({
    kind: "tip",
    eyebrow: t("tips_eyebrow"),
    title: c.title,
    body: [
      section("info", "tips_overview", `<p>${c.body}</p>`),
      section("map", "tips_steps", list("ol", c.steps)),
      c.terms.length ? section("book", "tips_terms", list("ul", c.terms)) : "",
      section("lightbulb", "tips_advice", `<p>${c.tip}</p>`),
    ].join(""),
    foot: `${
      isMpActive()
        ? ""
        : `<button type="button" class="btn btn-flat" onclick="closeModal();toggleGuidedDuringRun()">${t(game.guidedMode ? "menu_guided_hide" : "menu_guided_show")}</button>`
    }
      <div class="modal-footer-end">
        <button type="button" class="btn btn-flat" onclick="showCodex('${c.codexTab}')">${t("tips_full_manual")}</button>
        <button type="button" class="btn btn-primary" onclick="closeModal()">${t("btn_got_it")}</button>
      </div>`,
  });
}

function showUpgradesModal() {
  const section = (title, items, cls = "") =>
    items.length
      ? `<div class="modal-section"><h3>${title}</h3>${items
          .map(
            (x) =>
              `<div class="line-row"><span class="line-left">${gameIcon(x.id, "art-md")}<div><strong${cls}>${x.name}</strong><div class="item-desc">${x.desc}</div></div></span></div>`,
          )
          .join("")}</div>`
      : "";
  const { equippedModules, relics, banes } = game;
  const body = [
    section(
      t("loadout_mod_head", {
        used: equippedModules.length,
        max: getMaxModuleSlots(),
      }),
      equippedModules.map(tModule),
    ),
    section(t("loadout_relic_head", { n: relics.length }), relics.map(tRelic)),
    section(
      t("loadout_bane_head", { n: banes.length }),
      banes.map(tBane),
      ' class="is-neg"',
    ),
  ].join("");
  showModal({
    kind: "upgrades",
    eyebrow: t("loadout_eyebrow"),
    title: t("loadout_title"),
    body: body || `<p class="modal-body-text">${t("loadout_empty")}</p>`,
    foot: `<button type="button" class="btn btn-flat" onclick="showCodex('modifiers')">${t("loadout_mod_manual")}</button>${modalCloseHTML()}`,
  });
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
  const lines = logEntries
    .slice(-80)
    .map((e) => `<div class="log-line">${escapeHtml(tLogEntry(e))}</div>`)
    .join("");
  showModal({
    kind: "log",
    eyebrow: t("log_eyebrow", { cur: game.currentRound, max: MAX_ROUNDS }),
    title: t("log_title"),
    body: `<div class="log-list">${voyageReceipt()}${lines}</div>`,
    foot: modalCloseHTML(),
  });
}

function showOrderDetailModal(id) {
  const order = game.customerCards[id];
  const {
    reward,
    transport,
    totalVat,
    bonus,
    netProfit,
    repGain,
    grantsRelic,
  } = getOrderPreview(order);
  const row = (label, value, tone = "", cls = "") =>
    `<div class="summary-row${cls}"><span>${label}</span><span class="val ${tone}">${value}</span></div>`;
  showModal({
    kind: "order_detail",
    arg: id,
    eyebrow: tPort(order.demandPort),
    title: t("order_modal_title"),
    body: `<div class="summary-card card">
      ${row(t("order_modal_reward"), tGold(reward))}
      ${row(t("order_modal_freight"), tSignedGold(-transport), transport ? "is-neg" : "")}
      ${totalVat ? row(t("order_modal_vat", { rate: shownPercent(getVatRate()) }), tSignedGold(-totalVat), "is-neg") : ""}
      ${bonus ? row(tRelic("jade_abacus").name, tSignedGold(bonus), "is-pos") : ""}
      ${row(t("order_modal_net"), tSignedGold(netProfit), netProfit < 0 ? "is-neg" : "is-pos", " is-total")}
      ${row(t("order_modal_rep"), `+${tRep(repGain)}${grantsRelic ? t("order_relic_suffix") : ""}`, "is-gilt")}
    </div>
    <p class="modal-footnote">${t("order_modal_note")}</p>`,
    foot: modalCloseHTML(),
  });
}

function getPendingObligations() {
  const inYard = isShipyardOpen();
  const docked = inYard || game.phase === "maintenance";
  const wages = docked && !game.wagesOwed ? 0 : wageBill();
  const maint = inYard || game.maintenancePaid ? 0 : getEffectiveMaintCost();
  const tax =
    inYard && !game._mpFinalSettled
      ? calcIncomeTax(game.roundRevenue - game.roundCosts)
      : 0;
  return { wages, maint, tax, total: wages + maint + tax };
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
  const atOrders = game.phase === "orders";
  showModal({
    kind: "review_dock",
    eyebrow: t("warn_eyebrow", { round: game.currentRound }),
    title: t(atOrders ? "warn_orders_title" : "warn_bankrupt_title"),
    body: `<p class="modal-body-text">${t("warn_body", {
      money: tGoldWord(game.money),
      wagesPart: wages ? t("warn_wages_part", { wages: tGoldWord(wages) }) : "",
      maint: tGoldWord(maint),
      shortage: tGoldWord(shortage),
      phasePart: t(atOrders ? "warn_phase_orders" : "warn_phase_dock"),
      modePart: t(isMpActive() ? "warn_mode_mp" : "warn_mode_sp"),
    })}</p>`,
    foot: `<button type="button" class="btn btn-flat" onclick="closeModal()">${t(atOrders ? "warn_btn_orders" : "warn_btn_back")}</button>
      <button type="button" class="btn btn-danger" onclick="closeModal();nextPhase(true)">${t(atOrders ? "warn_btn_dock" : "warn_btn_end")}</button>`,
  });
}

function reviewLoans() {
  showModal({
    kind: "review_loans",
    eyebrow: t("loans_title"),
    title: t("warn_bankrupt_title"),
    body: `<p class="modal-body-text">${t("loan_warn_body", { debt: tGoldWord(getMyDebt()), short: tGoldWord(finalLoanShortage()) })}</p>`,
    foot: `<button type="button" class="btn btn-flat" onclick="closeModal()">${t("warn_btn_back")}</button>
      <button type="button" class="btn btn-danger" onclick="closeModal();nextPhase(true)">${t("loan_warn_close")}</button>`,
  });
}

function confirmRestart() {
  const mode = isMpActive() ? "mp" : "sp";
  showModal({
    kind: "restart",
    eyebrow: t(`restart_${mode}_eyebrow`),
    title: t(`restart_${mode}_title`),
    body: `<p class="modal-body-text">${t(`restart_${mode}_body`)}</p>`,
    foot: `<div class="modal-footer-end">
      <button type="button" class="btn btn-flat" onclick="closeModal()">${t(`restart_${mode}_stay`)}</button>
      <button type="button" class="btn btn-danger" onclick="closeModal();${isMpActive() ? "pmLeaveMatch" : "restartGameNow"}()">${t(isMpActive() ? "menu_leave_match" : "menu_restart")}</button>
    </div>`,
  });
}

function confirmNewVoyage() {
  const { round, money } = getSaveSummary();
  showModal({
    kind: "new_voyage",
    eyebrow: t("menu_voyage"),
    title: t("new_voyage_title"),
    body: `<p class="modal-body-text">${t("new_voyage_body", { round, gold: tGoldWord(money) })}</p>`,
    foot: `<div class="modal-footer-end">
      <button type="button" class="btn btn-flat" onclick="closeModal()">${t("new_voyage_stay")}</button>
      <button type="button" class="btn btn-danger" onclick="closeModal();launchSelectedRun()">${t("solo_set_sail")}</button>
    </div>`,
  });
}

function showRumorBoard() {
  const cost = getEffectiveIntelCost();
  const count = whispersPerPurchase();
  const canAfford = game.money >= cost;
  const plural = count === 1 ? "one" : "many";
  const label = !count
    ? t("rumor_none_btn")
    : canAfford
      ? t(`rumor_buy_${plural}`, { cost: tGold(cost) })
      : t("need_gold", { gold: tGold(cost) });
  const known = game.revealedIntel
    .map(
      (i) =>
        `<div class="line-row"><span class="line-left">${gameIcon(i.item, "art-xs")}<span>${tPort(i.port)}</span></span><span class="line-right">${t("rumor_wants", { good: tGood(i.item) })}</span></div>`,
    )
    .join("");
  showModal({
    kind: "rumor",
    eyebrow: t("task_cargo"),
    title: t("rumor_title"),
    body: `<p class="modal-body-text">${count ? t(`rumor_desc_${plural}`, { n: count, cost: tGold(cost) }) : t("rumor_none_left")}</p>
    <button type="button" class="btn btn-primary btn-block" onclick="purchaseIntel();${canAfford ? "showRumorBoard()" : "closeModal()"}" ${count && (canAfford || isMpActive()) ? "" : "disabled"}>${label}</button>
    <div class="modal-section">
      <h3>${uiIcon("sparkle")} ${t("rumor_known_head", { n: game.revealedIntel.length })}</h3>
      ${known || `<p>${t("rumor_none_yet")}</p>`}
    </div>`,
    foot: modalCloseHTML("btn_close", "btn-flat"),
  });
}

function showAchievementsModal() {
  const info = getRankInfo();
  const { best_score, runs_cleared, unlocked } = PM.user;
  const fleet = [...CAPTAINS.map(tCaptain), ...SHIP_TYPES.map(tShip)].sort(
    (a, b) => a.unlockRank - b.unlockRank || a.name.localeCompare(b.name),
  );
  const next = fleet.find((f) => !isUnlocked(f));
  showModal({
    kind: "achievements",
    size: "lg",
    eyebrow: t("ach_eyebrow"),
    title: t("ach_title"),
    body: `<div class="modal-section">
      <div class="rank-row"><span>${t("ach_cap_rank", { rank: info.rank })}</span><span>${t("xp_of", { cur: info.totalXp, next: info.nextFloor })}</span></div>
      <div class="progress-track"><div class="progress-fill" style="width:${info.pct}%"></div></div>
      <p class="rank-sub">${t("ach_sub", { best: best_score, runs: runs_cleared, next: next ? t("ach_next", { rank: next.unlockRank }) : "" })}</p>
    </div>
    <span class="section-label">${t("ach_unlocks_lbl")}</span>
    <div class="fleet-grid">
      ${fleet
        .map((f) => {
          const open = isUnlocked(f);
          return `<div class="fleet-row${open ? "" : " is-locked"}"><span class="fleet-row-left">${gameIcon(f.id, "art-sm")}<span>${f.name}</span></span><span class="chip${open ? " chip-ok" : ""}">${open ? t("ach_unlocked") : tRank(f.unlockRank)}</span></div>`;
        })
        .join("")}
    </div>
    <span class="section-label">${t("hub_trophies")}</span>
    <div class="trophy-grid">
      ${ACHIEVEMENTS.map(tAchievement)
        .map(
          (a) =>
            `<div class="trophy-card${unlocked.includes(a.id) ? " is-unlocked" : ""}">${gameIcon(a.id, "art-lg")}<div><div class="trophy-name">${a.name}</div><div class="trophy-desc">${a.desc}</div></div></div>`,
        )
        .join("")}
    </div>`,
    foot: modalCloseHTML(),
  });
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
          <span class="codex-step-num"><b>1</b>航线</span>
          <h4>航道与福缘</h4>
          <ul>
            <li><strong>航道：</strong>决定本回合的运费倍率、订单加成、御税与海上奇遇概率。</li>
            <li><strong>福缘：</strong>仅限本回合生效的免费临时增益，无副作用（刷新需5金，象牙骰子每回合首次免费）。</li>
          </ul>
        </article>
        <article class="codex-step-card">
          <span class="codex-step-num"><b>2</b>备货</span>
          <h4>货物市场与工坊工匠</h4>
          <ul>
            <li><strong>货物市场：</strong>最多购入5份货批，可<strong>保留</strong>1份留待下回合，6金刷新（象牙骰子每回合首次免费），或5金购买<strong>牙行密语</strong>（港口先知或牙行网络仅需2金）锁定保底订单。</li>
            <li><strong>工坊工匠：</strong>可选制作。原料立即扣除，成品在<strong>进港结算时入舱供下回合使用</strong>，已雇工匠皆领工资。</li>
          </ul>
        </article>
        <article class="codex-step-card">
          <span class="codex-step-num"><b>3</b>订单</span>
          <h4>海上奇遇与港口订单</h4>
          <ul>
            <li><strong>海上奇遇：</strong>按航道风险在进港前触发，附清晰花费、收益、风险与稳妥标签及结果摘要。</li>
            <li><strong>港口订单：</strong>交付货物赚取净收益与声望。<strong>热销</strong>多付25%金币，第3、5、7、8回合的<strong>精英订单</strong>需2至3份同一种原料与1份成品，额外奖25声望与1件遗物（遗物集齐则改奖35声望），且免增值税。</li>
          </ul>
        </article>
        <article class="codex-step-card">
          <span class="codex-step-num"><b>4</b>进港</span>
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
          <li><strong>声望：</strong>每笔订单的基础声望等于报酬减去运费与增值税，最低为5。先计算各项百分比加成，再加上精英订单的${ELITE_RENOWN}声望与金印货单的10声望。所有百分比效果均向下取整。</li>
          <li><strong>维护开支：</strong>工匠工资加上船只维护费（基础${SHIP_UPKEEP}金），进港不足即告破产。</li>
          <li><strong>所得税（10%）：</strong>离港时按本回合正净盈利征收，绝不会导致破产。</li>
          <li><strong>第4回合里程碑：</strong>通过第4回合免费获赠1件遗物（遗物集齐则改赠35声望）。</li>
          <li><strong>多人联机：</strong>支持双人对决与2至5人公开房间，所有船长的实时金币与声望会同步展示于船队排行与每个阶段顶部。已破产或离场的船长排在仍在航行的船长之后，仅剩一位船长时对局提前结束。拒绝邀请触发20秒冷却，断线泊位保留60秒。</li>
          <li><strong>船长互助：</strong>多人联机中金币不足时，可在底栏向其他船长求助，由对方代付（无需偿还）或借出（不计利息，可随时在船队排行中还款，未还余款会在对局结束时于所得税之后自动扣还）。快捷消息可分享库存、工匠或卡片。</li>
        </ul>
      </div>
      <p class="modal-footnote">快捷键：Ctrl+S 保存单人进度 · Ctrl+N 推进当前阶段 · Ctrl+R 重开单人航行或离开对局 · F1 打开本手册 · Esc 关闭窗口 · 方向键切换选项。</p>
    `;
  }
  return `
    <div class="codex-goal-bar">
      <div><strong>Gold (g)</strong> pays for cargo, Upkeep, and upgrades so you do not go bankrupt.</div>
      <div><strong>Renown</strong> is your score across all ${MAX_ROUNDS} rounds (Gold breaks co-op ties).</div>
    </div>
    <div class="codex-flow-grid">
      <article class="codex-step-card">
        <span class="codex-step-num"><b>1</b>Route</span>
        <h4>Sea Lane &amp; Fortune</h4>
        <ul>
          <li><strong>Sea Lane:</strong> sets Shipping, order Gold or Renown bonuses, Imperial Tariffs, and Maritime Encounter odds for 1 round.</li>
          <li><strong>Fortune:</strong> free bonus lasting 1 round only with no downside (rerolls cost 5g; the first each round is free with Ivory Dice).</li>
        </ul>
      </article>
      <article class="codex-step-card">
        <span class="codex-step-num"><b>2</b>Cargo</span>
        <h4>Cargo Market &amp; Artisans</h4>
        <ul>
          <li><strong>Cargo Market:</strong> buy up to 5 lots, <strong>keep</strong> 1 unbought lot for the next round, reroll for 6g (the first each round is free with Ivory Dice), or buy <strong>Broker's Whispers</strong> (5g; 2g with Harbor Oracle or Broker's Network) for guaranteed Port Orders.</li>
          <li><strong>Artisan Workshop:</strong> optional crafting. Raw goods leave now; crafted goods arrive at <strong>Dock for the next round</strong>. Hired artisans always charge wages.</li>
        </ul>
      </article>
      <article class="codex-step-card">
        <span class="codex-step-num"><b>3</b>Orders</span>
        <h4>Encounter &amp; Port Orders</h4>
        <ul>
          <li><strong>Maritime Encounter:</strong> may trigger before port based on Sea Lane risk. Every choice shows colored Cost, Gain, Risk, and Safe badges plus an outcome summary.</li>
          <li><strong>Port Orders:</strong> ship cargo for Net Gold and Renown. <strong>Surge</strong> pays +25% Gold; <strong>Elite Orders</strong> (Rounds 3, 5, 7, 8) need 2 to 3 units of one raw good and 1 crafted good, grant +25 Renown and a Relic (or +35 Renown if all 8 Relics are owned), and pay zero VAT.</li>
        </ul>
      </article>
      <article class="codex-step-card">
        <span class="codex-step-num"><b>4</b>Dock</span>
        <h4>Settlement &amp; Shipyard</h4>
        <ul>
          <li><strong>Dock Settlement:</strong> crafted goods enter your hold, Artisan wages are paid automatically, then you confirm Ship upkeep.</li>
          <li><strong>Shipyard:</strong> upgrade Flagship Level (cuts Shipping 5g down to a 4g floor and opens 1 module slot), draft or swap Ship Modules for <strong>free (0g)</strong>, or cleanse Banes (20g). Leaving settles Income tax.</li>
        </ul>
      </article>
    </div>
    <div class="modal-section">
      <h3>${uiIcon("scale")} Core Rules &amp; Economy</h3>
      <ul>
        <li><strong>Shipping:</strong> 2g per item, minus a discount before the floor: 5g per Flagship Level, 3g for Swift Clipper, and 4g while Favorable Tides is active, with a 4g floor. Bulk Rigging then subtracts 1g per item and Overdrive Engine subtracts 5g (both floor at 0g), followed by Sea Lane and Silk Road Tailwind multipliers (rounded down). Barnacle Hull then adds 3g unless Silk Monopoly waives a silk order's Shipping to 0g.</li>
        <li><strong>VAT (5%):</strong> charged on estimated profit (selling price minus average material cost and standard artisan base wage) of standard crafted orders only. Raw orders and Elite Orders never pay VAT.</li>
        <li><strong>Renown:</strong> each order's base Renown equals its Reward minus Shipping and VAT, and is never below 5. Percentage bonuses apply first, then Elite Orders add ${ELITE_RENOWN} and Golden Manifest adds 10. All percentage effects round down.</li>
        <li><strong>Upkeep:</strong> Artisan wages plus Ship upkeep (${SHIP_UPKEEP}g base). Falling short at Dock ends your fleet in bankruptcy.</li>
        <li><strong>Income tax (10%):</strong> collected on positive net round profit when leaving the Shipyard. Cannot cause bankruptcy.</li>
        <li><strong>Round 4 Milestone:</strong> clearing Round 4 grants 1 free permanent Relic (or +35 Renown if all 8 Relics are owned).</li>
        <li><strong>Co-op:</strong> 2P Duels or 2 to 5 player Public Rooms. Live Gold and Renown appear in Fleet Standings and at the top of every stage. Captains who go bankrupt or leave rank below those still sailing, and the match ends early once one captain remains. Declining an invite sets a 20s cooldown; disconnected seats are held for 60s.</li>
        <li><strong>Captain's Aid:</strong> short of Gold in a co-op match? Ask from the bottom bar, and another captain can Pay (a gift) or Lend (no interest; repay any time from Fleet Standings, or the balance is collected after Income tax when the match ends). Quick messages share your goods, artisans, or a card.</li>
      </ul>
    </div>
    <p class="modal-footnote">Shortcuts: Ctrl+S saves solo progress · Ctrl+N advances the stage · Ctrl+R restarts a solo voyage or leaves a match · F1 opens this Manual · Esc closes windows · Arrow keys move between options.</p>
  `;
}

function codexItemHTML(icon, title, lines, cls = "") {
  return `<div class="codex-item-row${cls}">
    ${gameIcon(icon, "art-sm")}
    <div class="codex-item-copy"><strong${cls ? ' class="is-neg"' : ""}>${title}</strong>${lines}</div>
  </div>`;
}

function codexSectionHTML(icon, title, items) {
  return `<div class="modal-section">
    <h3>${uiIcon(icon)} ${title}</h3>
    <div class="codex-item-grid">${items.join("")}</div>
  </div>`;
}

function buildCodexRecipesHTML() {
  const zh = isZh();
  const rawCards = RESOURCES.map((good) => {
    const { ports, basePrice } = COMMODITIES[good];
    const [min, max] = basePrice;
    const cheapAt = ports.map(tPortShort).join(zh ? "、" : " &amp; ");
    return codexItemHTML(
      good,
      zh ? `${tGood(good)}（原料）` : `${tGood(good)} (raw good)`,
      `<span>${zh ? `基础单价：${min}至${max}金 · 产港低价：${cheapAt}` : `Base price: ${min}g to ${max}g · Cheaper at ${cheapAt}`}</span>`,
    );
  });
  const cards = PRODUCTS.map((product) => {
    const [min, max] = PRODUCT_PRICES[product];
    const guilds = Object.keys(WORKER_TASKS).filter((type) =>
      WORKER_TASKS[type].includes(product),
    );
    const either = (rows) => rows.join(zh ? "或" : " or ");
    const wage = either(guilds.map((type) => tGold(WAGES[type])));
    const mats = Object.entries(RECIPES[product].materials)
      .map(
        ([good, n]) =>
          `<span class="codex-mat">${gameIcon(good, "art-xs")}<span>${tGood(good)} ×${n}</span></span>`,
      )
      .join(`<span class="codex-plus">+</span>`);
    return `<article class="codex-recipe-card">
      <div class="codex-recipe-top">
        ${gameIcon(product, "art-md")}
        <div>
          <strong>${tGood(product)}</strong>
          <span>${zh ? `订单收购价：${min}至${max}金` : `Order value: ${min}g to ${max}g`}</span>
        </div>
      </div>
      <div class="codex-recipe-mats">${mats}</div>
      <div class="codex-recipe-foot"><span>${either(guilds.map(tArtisanType))}</span><span>${zh ? `工资${wage}` : `Wage ${wage}`}</span></div>
    </article>`;
  }).join("");
  return `
    ${codexSectionHTML("package", zh ? "基础原料（原料订单免增值税）" : "Raw goods (no VAT on orders)", rawCards)}
    <p class="modal-body-text">${
      zh
        ? "<strong>工坊交付时机：</strong>指派任务时原料立即扣除，成品于港口订单之后的<strong>进港结算</strong>时入舱，供下一回合交付。工匠制作2件成品后晋升为<strong>熟练</strong>（基础产出翻倍），持有苏州织机仅需1件。"
        : "<strong>Artisan timing:</strong> raw goods leave your hold as soon as a craft is assigned. Crafted goods arrive at <strong>Dock Settlement</strong> after Port Orders, ready for the next round. Artisans become <strong>Skilled</strong> (double base output) after crafting 2 goods, or 1 with Loom of Suzhou."
    }</p>
    <div class="codex-recipe-grid">${cards}</div>
  `;
}

function buildCodexModifiersHTML() {
  const zh = isZh();
  const relics = Object.keys(RELICS).map(tRelic);
  const banes = Object.keys(BANES).map(tBane);
  const legend = (tone, title, scope, text) =>
    `<div class="codex-legend-card is-${tone}"><strong>${title}</strong><span>${scope}</span><p>${text}</p></div>`;
  return `
    <div class="codex-legend-grid">
      ${legend(
        "jade",
        zh ? `福缘（${BOONS.length}种）` : `Fortunes (${BOONS.length})`,
        zh ? "仅1回合 · 免费 · 纯增益" : "1 round · Free · Pure bonus",
        zh
          ? "每回合第1步抽取，无任何副作用，下一回合开始时自动失效。"
          : "Drafted each round in Step 1. No downside; expires when the next round starts.",
      )}
      ${legend(
        "azure",
        zh
          ? `船舶模块（${MODULES.length}种）`
          : `Ship Modules (${MODULES.length})`,
        zh
          ? "永久 · 免费（0金）· 占1模块槽位"
          : "Permanent · Free (0g) · Uses 1 module slot",
        zh
          ? "在船坞抽取或替换，通常将强力永久增益与代价或专精路线相结合。"
          : "Drafted or swapped at the Shipyard. Combines a permanent bonus with a tradeoff or specialty.",
      )}
      ${legend(
        "gilt",
        zh ? `遗物（${relics.length}件）` : `Relics (${relics.length})`,
        zh
          ? "永久 · 不占模块槽位 · 无副作用"
          : "Permanent · No module slot · No downside",
        zh
          ? "来自船长初始携带、精英订单、第4回合里程碑及古玩行商奇遇。"
          : "Earned from captains, Elite Orders, the Round 4 Milestone, and Wandering Antiquarian encounters.",
      )}
      ${legend(
        "danger",
        zh
          ? `海上厄运（${banes.length}项）`
          : `Maritime Banes (${banes.length})`,
        zh ? "持久生效 · 船坞20金清除" : "Until cleansed · 20g at the Shipyard",
        zh
          ? "高风险奇遇引发的负面状态，可在船坞随时花费20金清除。"
          : "Penalties from risky encounter choices. Cleanse any time at the Shipyard for 20g each.",
      )}
    </div>
    ${codexSectionHTML(
      "map",
      zh
        ? `航道（${SEA_LANES.length}条 · 仅本回合）`
        : `Sea Lanes (${SEA_LANES.length} · 1 round each)`,
      SEA_LANES.map(tLane).map((l) =>
        codexItemHTML(
          l.id,
          `${l.name} · ${l.riskLabel}`,
          `<span>${l.desc}</span>`,
        ),
      ),
    )}
    ${codexSectionHTML(
      "anchor",
      zh
        ? `船舶模块（${MODULES.length}种 · 永久）`
        : `Ship Modules (${MODULES.length} · Permanent)`,
      MODULES.map(tModule).map((m) =>
        codexItemHTML(
          m.id,
          m.name,
          `<span class="is-pos">+ ${m.gain}</span>${m.tradeoff ? `<span class="is-neg">${t("lbl_tradeoff")} ${m.tradeoff}</span>` : `<span class="codex-item-safe">${t("mod_no_downside")}</span>`}`,
        ),
      ),
    )}
    ${codexSectionHTML(
      "sparkle",
      zh
        ? `福缘（${BOONS.length}种 · 仅本回合）`
        : `Fortunes (${BOONS.length} · 1 round)`,
      BOONS.map(tBoon).map((b) =>
        codexItemHTML(b.id, b.name, `<span>${b.gain}</span>`),
      ),
    )}
    ${codexSectionHTML(
      "trophy",
      zh ? "遗物与海上厄运" : "Relics &amp; Maritime Banes",
      [
        ...relics.map((r) =>
          codexItemHTML(r.id, r.name, `<span>${r.desc}</span>`),
        ),
        ...banes.map((b) =>
          codexItemHTML(
            b.id,
            `${b.name}${zh ? "（厄运）" : " (Bane)"}`,
            `<span>${b.desc}</span>`,
            " is-bane",
          ),
        ),
      ],
    )}
  `;
}

function buildCodexGlossaryHTML() {
  const zh = isZh();
  const entries = Object.keys(GLOSSARY)
    .map(tGlossaryEntry)
    .sort((a, b) => a.term.localeCompare(b.term, zh ? "zh-Hans-CN" : "en"));
  return `
    <p class="modal-body-text">${
      zh
        ? "完整收录单人与多人航程中涉及的全部术语、税费、机制与状态释义。"
        : "Every game term, tax, fee, and status across solo and co-op voyages."
    }</p>
    <div class="codex-glossary-grid">
      ${entries
        .map(
          (g) => `<article class="codex-gloss-card">
        <div class="codex-gloss-head"><strong>${g.term}</strong><span>${g.short}</span></div>
        <p>${g.body}</p>
      </article>`,
        )
        .join("")}
    </div>
  `;
}

function buildCodexFleetHTML() {
  const zh = isZh();
  return `
    ${codexSectionHTML(
      "crown",
      zh ? `船长名录（${CAPTAINS.length}位）` : `Captains (${CAPTAINS.length})`,
      CAPTAINS.map(tCaptain).map((c) =>
        codexItemHTML(
          c.id,
          `${c.name} · ${tRank(c.unlockRank)}`,
          `<span class="codex-item-safe">${tGold(c.startGold)} · ${tHullLevel(c.startShip)} · ${c.title}</span><span>${c.desc}</span>`,
        ),
      ),
    )}
    ${codexSectionHTML(
      "ship",
      zh
        ? `旗舰图鉴（${SHIP_TYPES.length}艘）`
        : `Flagships (${SHIP_TYPES.length})`,
      SHIP_TYPES.map(tShip).map((s) =>
        codexItemHTML(
          s.id,
          `${s.name} · ${tRank(s.unlockRank)}`,
          `<span class="codex-item-safe">${s.effectLabel}</span><span>${s.desc}</span>`,
        ),
      ),
    )}
  `;
}

const CODEX_TABS = {
  flow: { icon: "map", build: buildCodexFlowHTML },
  glossary: { icon: "book", build: buildCodexGlossaryHTML },
  recipes: { icon: "package", build: buildCodexRecipesHTML },
  modifiers: { icon: "sparkle", build: buildCodexModifiersHTML },
  fleet: { icon: "ship", build: buildCodexFleetHTML },
};

function showCodex(tab) {
  const tabs = Object.entries(CODEX_TABS)
    .map(
      ([id, { icon }]) =>
        `<button type="button" class="codex-tab${id === tab ? " is-active" : ""}" role="tab" aria-selected="${id === tab}" onclick="showCodex('${id}')">${uiIcon(icon)}<span>${t(`manual_tab_${id}`)}</span></button>`,
    )
    .join("");
  showModal({
    kind: "codex",
    arg: tab,
    size: "lg",
    eyebrow: t("manual_eyebrow"),
    title: t("manual_title"),
    body: `<div class="codex-tabs" role="tablist" aria-label="${t("manual_title")}">${tabs}</div>${CODEX_TABS[tab].build()}`,
    foot: `<button type="button" class="btn btn-flat" onclick="showTips()">${t("menu_tips")}</button>${modalCloseHTML("btn_got_it")}`,
  });
  const strip = document.querySelector(".codex-tabs");
  const active = strip.querySelector(".is-active");
  strip.scrollLeft =
    active.offsetLeft - (strip.clientWidth - active.offsetWidth) / 2;
}

function showTips() {
  const list = isZh()
    ? [
        "第1与第2回合优先完成原料订单，先攒足稳健的金币储备再雇佣工匠。",
        "在货物市场大额采买前，先看底栏的可放心使用金额，避免进港维护开支告急。",
        "购货前先买一条牙行密语，精准锁定本回合必然出现的港口订单。",
        "尽早升级至旗舰1级，永久减免最多5金运费并开启首个免费模块槽位。",
        "第3、5、7、8回合刷新精英订单，需2至3份同一种原料与1份成品，完成可获25点额外声望与永久遗物（遗物集齐则改获35声望）。",
        "对任何术语有疑问时，随时点击顶栏的手册按钮翻阅完整术语辞典。",
      ]
    : [
        "Fill raw goods orders in Rounds 1 and 2 to build a safe Gold buffer before hiring artisans.",
        "Check Safe to spend in the bottom bar before buying big market lots so Dock Upkeep never catches you short.",
        "Buy a Broker's Whisper before shopping to target guaranteed Port Orders.",
        "Upgrade to Flagship Level 1 early to cut Shipping by up to 5g and open a free module slot.",
        "Elite Orders appear in Rounds 3, 5, 7, and 8, need 2 to 3 units of one raw good plus 1 crafted good, and award +25 Renown plus a permanent Relic (or +35 Renown if all Relics are owned).",
        "Unsure about any term? Open the Manual in the header or press F1 to browse every term.",
      ];
  showModal({
    kind: "tips",
    eyebrow: t("menu_tips"),
    title: t("tips_title"),
    body: `<div class="modal-section"><ul>${list.map((x) => `<li>${x}</li>`).join("")}</ul></div>`,
    foot: `<button type="button" class="btn btn-flat" onclick="showCodex('glossary')">${t("gloss_all_terms")}</button>${modalCloseHTML("btn_got_it")}`,
  });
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
        title: "花钱心中有数",
        content: `<p>维护开支（工匠工资与船只维护费）于进港结算时扣除。底栏始终标明您<strong>可放心使用</strong>的金币，若不足则显示<strong>开支缺口</strong>。</p>`,
      },
      {
        icon: "sparkle",
        title: "四类强化与状态",
        content: `<ul><li><strong>福缘：</strong>仅本回合生效的免费纯增益。</li><li><strong>船舶模块：</strong>船坞免费抽取的永久强化，占1模块槽位，多带增益与代价。</li><li><strong>遗物：</strong>无副作用的永久被动宝物。</li><li><strong>海上厄运：</strong>冒险奇遇留下的负面效果，船坞20金可清除。</li></ul>`,
      },
      {
        icon: "compass",
        title: "大副引导与游戏手册",
        content: `<p>启航前保持<strong>大副引导</strong>开启，大副将陪您走完第一个回合。随时点击<strong>手册</strong>即可查阅完整规则与术语辞典。</p>`,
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
      content: `<ul><li><strong>Route:</strong> choose a Sea Lane and a free Fortune (1 round only).</li><li><strong>Cargo:</strong> buy goods, and optionally assign artisans (crafted goods arrive at Dock for the next round).</li><li><strong>Orders:</strong> handle any Maritime Encounter, then ship Port Orders for Net Gold and Renown.</li><li><strong>Dock:</strong> settle Upkeep, upgrade Flagship Level, and draft permanent Ship Modules for free.</li></ul>`,
    },
    {
      icon: "coin",
      title: "Know what you can spend",
      content: `<p>Upkeep (Artisan wages plus Ship upkeep) is paid at Dock Settlement. The bottom bar always shows how much Gold is <strong>safe to spend</strong>, or how far you are <strong>short of Upkeep</strong>.</p>`,
    },
    {
      icon: "sparkle",
      title: "Four kinds of modifiers",
      content: `<ul><li><strong>Fortunes:</strong> free bonuses lasting 1 round only.</li><li><strong>Ship Modules:</strong> permanent Shipyard upgrades (free to draft, use 1 module slot, often pair a bonus with a tradeoff).</li><li><strong>Relics:</strong> permanent passives with no downside.</li><li><strong>Maritime Banes:</strong> encounter penalties cleansed at the Shipyard for 20g.</li></ul>`,
    },
    {
      icon: "compass",
      title: "First Mate Guide and Manual",
      content: `<p>Keep <strong>First Mate Guide</strong> on before you set sail, and your First Mate will walk you through the first round. Open <strong>Manual</strong> (or press <strong>F1</strong>) any time for the full rules and every term.</p>`,
    },
  ];
}

function showTutorial(step = 0) {
  const steps = getTutorialSteps();
  const current = steps[step];
  const dots = steps
    .map(
      (s, i) =>
        `<button type="button" class="tour-step${i < step ? " is-done" : ""}${i === step ? " is-active" : ""}" ${i === step ? 'aria-current="step"' : ""} aria-label="${s.title}" title="${s.title}" onclick="showTutorial(${i})">${i + 1}</button>`,
    )
    .join("");
  const back = step
    ? `<button type="button" class="btn btn-flat" data-tour-back onclick="showTutorial(${step - 1})">${uiIcon("arrowLeft")}<span>${t("btn_back")}</span></button>`
    : "";
  const next =
    step === steps.length - 1
      ? `<button type="button" class="btn btn-primary" onclick="closeModal()" data-autofocus>${t("btn_done")}</button>`
      : `<button type="button" class="btn btn-primary" data-tour-next onclick="showTutorial(${step + 1})" data-autofocus><span>${t("btn_next")}</span>${uiIcon("arrowRight")}</button>`;
  showModal({
    kind: "tutorial",
    arg: step,
    size: "tour",
    eyebrow: t("tour_eyebrow", { cur: step + 1, total: steps.length }),
    title: current.title,
    body: `<div class="tour-layout">
      <div class="tour-emblem" aria-hidden="true">${uiIcon(current.icon)}</div>
      <div class="tour-copy">${current.content}</div>
    </div>`,
    foot: `<div class="tour-stepper" role="group" aria-label="${t("tour_steps_aria")}">${dots}</div>
      <div class="modal-footer-end tour-nav">${back}${next}</div>`,
  });
}
