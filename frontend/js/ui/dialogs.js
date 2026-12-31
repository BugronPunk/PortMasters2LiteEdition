"use strict";

let _activeModal = null;
let _modalTrigger = null;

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

function roundReceipt() {
  const s = game.lastSettlement;
  if (!s) return "";
  return `<details class="round-receipt">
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
    body: `<div class="log-list">${roundReceipt()}${lines}</div>`,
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
    body: `<div class="summary-card">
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

function confirmLeave() {
  const mode = isMpActive() ? "mp" : "sp";
  showModal({
    kind: "leave",
    eyebrow: t(`leave_${mode}_eyebrow`),
    title: t(`leave_${mode}_title`),
    body: `<p class="modal-body-text">${t(`leave_${mode}_body`)}</p>`,
    foot: `<div class="modal-footer-end">
      <button type="button" class="btn btn-flat" onclick="closeModal()">${t(`leave_${mode}_stay`)}</button>
      <button type="button" class="btn btn-danger" onclick="closeModal();${isMpActive() ? "pmLeaveMatch" : "returnToHarbor"}()">${t(isMpActive() ? "menu_leave_match" : "menu_abandon")}</button>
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

const TOAST_ICONS = {
  teal: "info",
  emerald: "check",
  amber: "sparkle",
  rose: "alert",
};

const _toasts = [];
let _toastTimer = null;
let _toastSince = 0;

function showToast(message, tone = "teal", avatarKey = null) {
  _toasts.push({ message, tone, avatarKey });
  if (_toasts.length > 4) _toasts.shift();
  const live = document.querySelector("#toast-root .toast");
  if (!live) nextToast();
  else if (!live.classList.contains("is-leaving")) scheduleToastExit();
}

function clearToasts() {
  clearTimeout(_toastTimer);
  _toasts.length = 0;
  document.getElementById("toast-root").replaceChildren();
}

function nextToast() {
  clearTimeout(_toastTimer);
  const item = _toasts.shift();
  if (!item) return;
  const el = document.createElement("div");
  el.className = `toast toast-${item.tone}`;
  el.setAttribute("role", "status");
  el.innerHTML = item.avatarKey
    ? gameIcon(item.avatarKey, "art-sm")
    : `<span class="toast-icon">${uiIcon(TOAST_ICONS[item.tone])}</span>`;
  const text = document.createElement("span");
  text.className = "toast-text";
  text.textContent = item.message;
  el.appendChild(text);
  document.getElementById("toast-root").replaceChildren(el);
  _toastSince = Date.now();
  scheduleToastExit();
}

function scheduleToastExit() {
  clearTimeout(_toastTimer);
  const stay = _toasts.length ? 1500 : 2900;
  _toastTimer = setTimeout(
    () => {
      const el = document.querySelector("#toast-root .toast");
      if (el) el.classList.add("is-leaving");
      _toastTimer = setTimeout(
        () => {
          if (el) el.remove();
          nextToast();
        },
        el ? 240 : 0,
      );
    },
    Math.max(0, _toastSince + stay - Date.now()),
  );
}
