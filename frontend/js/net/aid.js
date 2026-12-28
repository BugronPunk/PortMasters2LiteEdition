"use strict";

function flagGoldShort(reason, shortBy) {
  if (!isMpActive() || game.gameOver || shortBy <= 0) return;
  game.aidNeed = {
    reason,
    target: game.money + shortBy,
    round: game.currentRound,
    phase: getLocalMpPhaseKey(),
  };
  renderControls();
}

function getMyAidRequest() {
  return (PM.match?.aid || []).find(
    (a) => a.status === "open" && a.user_id === PM.user?.id,
  );
}

function getOthersAidRequests() {
  return (PM.match?.aid || []).filter(
    (a) => a.status === "open" && a.user_id !== PM.user?.id,
  );
}

function getMyDebt() {
  return (PM.match?.loans || [])
    .filter((l) => l.borrower_id === PM.user?.id)
    .reduce((sum, l) => sum + l.amount, 0);
}

function isFinalYard() {
  return (
    isMpActive() &&
    getLocalMpPhaseKey() === "shipyard" &&
    game.currentRound >= game.maxRounds
  );
}

function finalLoanShortage() {
  if (!isFinalYard()) return 0;
  const debt = getMyDebt();
  if (!debt) return 0;
  const afterTax = Math.max(0, game.money - getPendingObligations().tax);
  return Math.max(0, debt - afterTax);
}

function getAidNeed() {
  if (!isMpActive() || game.gameOver || PM.mpWaiting) return null;
  if (game.phase === 3) {
    const { shortage } = dockProjection();
    return !game.maintenancePaid && shortage
      ? { reason: "upkeep", amount: shortage }
      : null;
  }
  const loanShort = finalLoanShortage();
  if (loanShort) {
    const tax = getPendingObligations().tax;
    const taxGap = Math.max(0, tax - game.money);
    return { reason: "loan", amount: loanShort + taxGap };
  }
  const need = game.aidNeed;
  if (
    !need ||
    need.round !== game.currentRound ||
    need.phase !== getLocalMpPhaseKey()
  )
    return null;
  const amount = need.target - game.money;
  return amount > 0 ? { reason: need.reason, amount } : null;
}

function canSpareGold(amount, repaying = false) {
  const debt = isFinalYard() && !repaying ? getMyDebt() : 0;
  return (
    !game.gameOver &&
    game.money - amount >= getPendingObligations().total + debt
  );
}

function sendAidCommand(payload) {
  if (!wsSend(payload)) showToast(t("toast_mp_reconnecting"), "rose");
}

function requestAid() {
  const need = getAidNeed();
  if (need) sendAidCommand({ type: "aid_request", ...need });
}

function cancelAid() {
  sendAidCommand({ type: "aid_cancel" });
}

function setAidMode(id, mode) {
  PM.aidModes[id] = mode;
  const note = document.getElementById(`aid-note-${id}`);
  if (note)
    note.textContent = t(mode === "lend" ? "aid_lend_note" : "aid_pay_note");
}

function fundAid(id) {
  sendAidCommand({ type: "aid_fund", id, mode: PM.aidModes[id] || "pay" });
}

function repayLoan(id) {
  sendAidCommand({ type: "loan_repay", id });
}

function applyMatchTransfers(match) {
  const transfers = Array.isArray(match?.transfers) ? match.transfers : [];
  const myId = PM.user?.id;
  let changed = false;
  for (const tr of transfers) {
    if (tr.seq <= game.aidSeq) continue;
    game.aidSeq = tr.seq;
    if (tr.to_id !== myId && tr.from_id !== myId) continue;
    const received = tr.to_id === myId;
    const name = received ? tr.from_name : tr.to_name;
    const key = `gold_${tr.kind}_${received ? "in" : "out"}`;
    game.money += received ? tr.amount : -tr.amount;
    log(key, { name, amount: tr.amount });
    showToast(
      t(key, { name, gold: tGoldWord(tr.amount) }),
      received ? "emerald" : "teal",
    );
    changed = true;
  }
  if (changed) settleOwedWages();
  return changed;
}

function buildDockAidHTML() {
  if (!isMpActive() || game.gameOver) return "";
  const mine = getMyAidRequest();
  const need = mine ? null : getAidNeed();
  const others = getOthersAidRequests();
  if (need)
    return `<button type="button" class="btn btn-brass aid-dock-btn" data-focus-key="aid-ask" onclick="requestAid()">${uiIcon("users")}<span>${t("aid_ask", { gold: tGold(need.amount) })}</span></button>`;
  if (!mine && !others.length) return "";
  const label = mine
    ? t("aid_asked", { gold: tGold(mine.amount) })
    : others.length === 1
      ? t("aid_need_one", {
          name: `<span class="aid-dock-name">${escapeHtml(others[0].username)}</span>`,
          gold: tGold(others[0].amount),
        })
      : t("aid_need_many", { n: others.length });
  return `<button type="button" class="btn btn-secondary aid-dock-btn${mine ? "" : " is-calling"}" data-focus-key="aid-open" onclick="openChatDrawer(true)">${uiIcon("chat")}<span>${label}</span></button>`;
}

const aidCardMarkup = new Map();

function refreshAidCards() {
  for (const m of PM.chatMessages) {
    if (!m.aid) continue;
    const el = document.querySelector(
      `[data-aid-id="${CSS.escape(m.aid.id)}"]`,
    );
    const previous = aidCardMarkup.get(m.aid.id);
    if (!el) continue;
    const next = buildAidCardHTML(m.aid);
    if (next !== previous) el.outerHTML = next;
  }
}

function buildAidCardHTML(aid) {
  const request = (PM.match?.aid || []).find((a) => a.id === aid.id);
  const status = request ? request.status : "closed";
  const isSelf = request?.user_id === PM.user?.id;
  let foot = "";
  if (status === "paid" || status === "lent") {
    foot = `<span class="aid-state is-done">${uiIcon("check")}<span>${t(status === "paid" ? "aid_state_paid" : "aid_state_lent", { name: escapeHtml(request.helper_name || ""), gold: tGold(aid.amount) })}</span></span>`;
  } else if (status !== "open") {
    foot = `<span class="aid-state">${t("aid_state_closed")}</span>`;
  } else if (isSelf) {
    foot = `<div class="aid-actions"><button type="button" class="btn btn-secondary btn-sm" onclick="cancelAid()">${t("aid_cancel")}</button></div>`;
  } else if (!game.gameOver) {
    const payOnly = aid.reason === "loan";
    const mode = payOnly ? "pay" : PM.aidModes[aid.id] || "pay";
    const spare = canSpareGold(aid.amount);
    foot = `<div class="aid-actions">
        <select class="select-input aid-select" aria-label="${t("aid_mode_aria")}" onchange="setAidMode('${aid.id}', this.value)">
          <option value="pay"${mode === "pay" ? " selected" : ""}>${t("aid_pay")}</option>
          ${payOnly ? "" : `<option value="lend"${mode === "lend" ? " selected" : ""}>${t("aid_lend")}</option>`}
        </select>
        <button type="button" class="btn btn-primary btn-sm" data-aid-send onclick="fundAid('${aid.id}')" ${spare ? "" : "disabled"}>${t("aid_send", { gold: tGold(aid.amount) })}</button>
      </div>
      <small class="aid-note" id="aid-note-${aid.id}">${t(!spare ? "aid_cannot_spare" : mode === "lend" ? "aid_lend_note" : "aid_pay_note")}</small>`;
  }
  const html = `<div class="aid-card" data-aid-id="${escapeHtml(aid.id)}"><p class="chat-msg-text">${escapeHtml(aidMessageText(aid))}</p>${foot}</div>`;
  aidCardMarkup.set(aid.id, html);
  return html;
}

function aidMessageText(aid) {
  return t("aid_message", {
    gold: tGoldWord(aid.amount),
    reason: t(`aid_for_${aid.reason}`),
  });
}

function buildLoansHTML() {
  const loans = PM.match?.loans || [];
  if (!loans.length) return "";
  const myId = PM.user?.id;
  const rows = loans
    .map((l) => {
      const params = {
        borrower: escapeHtml(l.borrower_name),
        lender: escapeHtml(l.lender_name),
        gold: tGold(l.amount),
      };
      const mine = l.borrower_id === myId;
      const key = mine
        ? "loan_you_owe"
        : l.lender_id === myId
          ? "loan_owes_you"
          : "loan_between";
      const repay = mine
        ? `<button type="button" class="btn btn-primary btn-sm" onclick="repayLoan('${l.id}')" ${canSpareGold(l.amount, true) ? "" : `disabled title="${t("aid_cannot_spare")}"`}>${t("loan_repay", { gold: tGold(l.amount) })}</button>`
        : "";
      return `<div class="loan-row"><span>${t(key, params)}</span>${repay}</div>`;
    })
    .join("");
  return `<section class="loan-list"><h3>${t("loans_title")}</h3>${rows}<p class="modal-footnote">${t("loans_note")}</p></section>`;
}

function buildDebtChipHTML() {
  const debt = getMyDebt();
  return debt
    ? `<button type="button" class="loan-chip" onclick="showMpStandingsModal()">${uiIcon("alert")}<span>${t("loan_chip", { gold: tGold(debt) })}</span></button>`
    : "";
}

function reviewLoans() {
  showModal(
    `
    <div class="modal-head">
      <div><p class="stage-eyebrow">${t("loans_title")}</p><h2 class="modal-title">${t("warn_bankrupt_title")}</h2></div>
      <button type="button" class="icon-btn" onclick="closeModal()" aria-label="${t("btn_close")}">${uiIcon("close")}</button>
    </div>
    <p class="modal-body-text">${t("loan_warn_body", { debt: tGoldWord(getMyDebt()), short: tGoldWord(finalLoanShortage()) })}</p>
    <div class="modal-footer">
      <button type="button" class="btn btn-secondary" data-autofocus onclick="closeModal()">${t("warn_btn_back")}</button>
      <button type="button" class="btn btn-danger" onclick="closeModal(); nextPhase(true)">${t("loan_warn_close")}</button>
    </div>`,
    { kind: "review_loans" },
  );
}

function quickItemsText(rows) {
  const shown = rows.filter((r) => r.n > 0);
  return shown.length
    ? tJoin(shown.map((r) => `${tGood(r.good)} ×${r.n}`))
    : t("quick_none");
}

function quickMessageText(q) {
  if (q.kind === "raw" || q.kind === "crafted") {
    const order = q.kind === "raw" ? RESOURCES : PRODUCTS;
    return t(`quick_${q.kind}_text`, {
      items: quickItemsText(
        order.map((good) => ({ good, n: q.goods?.[good] || 0 })),
      ),
    });
  }
  if (q.kind === "artisans") {
    const rows = [];
    for (const type of ["weaver", "master", "sachet_maker"]) {
      const crew = q.crew?.[type] || {};
      const name = tArtisanTypeTitle(type);
      if (crew.skilled)
        rows.push(t("quick_skilled", { name, n: crew.skilled }));
      if (crew.unskilled)
        rows.push(t("quick_unskilled", { name, n: crew.unskilled }));
    }
    return t("quick_artisans_text", {
      items: rows.length ? tJoin(rows) : t("quick_none"),
    });
  }
  return t(q.elite ? "quick_elite_text" : `quick_${q.kind}_text`, {
    port: tPort(q.port),
    items: quickItemsText(q.items || []),
    gold: tGoldWord(q.gold),
  });
}

function chatMessageText(m) {
  if (m.aid) return aidMessageText(m.aid);
  if (m.quick) return quickMessageText(m.quick);
  return m.text || "";
}

function getShareableCards() {
  if (game.phase === 1)
    return game.resourceCards
      .filter((c) => !game.purchasedCards.has(c.id))
      .map((c) => ({
        kind: "cargo",
        port: c.port,
        items: c.resources.map((r) => ({ good: r.type, n: r.quantity })),
        gold: getCardFinalCost(c),
      }));
  if (game.phase === 2)
    return game.customerCards
      .filter((o) => !game.completedOrders.has(o.id))
      .map((o) => ({
        kind: "order",
        port: o.demandPort,
        items: o.resources.map((r) => ({ good: r.type, n: r.required })),
        gold: getOrderPreview(o).reward,
        elite: !!o.isElite,
      }));
  return [];
}

function buildChatQuickHTML() {
  if (!isMpActive() || game.gameOver) return "";
  const cards = getShareableCards();
  if (PM.chatPicking && cards.length) {
    return `<div class="chat-quick-bar is-picking" aria-label="${t("chat_quick_aria")}">
      <button type="button" class="chat-quick-chip" onclick="toggleCardPicker(false)">${t("btn_back")}</button>
      ${cards.map((c, i) => `<button type="button" class="chat-card-option" onclick="sendQuickCard(${i})">${escapeHtml(quickMessageText(c))}</button>`).join("")}
    </div>`;
  }
  const chips = ["raw", "crafted", "artisans"]
    .map(
      (kind) =>
        `<button type="button" class="chat-quick-chip" onclick="sendQuickHoldings('${kind}')">${t(`quick_${kind}`)}</button>`,
    )
    .join("");
  const cardLabel = t(
    game.phase === 1
      ? "quick_cargo"
      : game.phase === 2
        ? "quick_order"
        : "quick_card",
  );
  return `<div class="chat-quick-bar" aria-label="${t("chat_quick_aria")}">${chips}<button type="button" class="chat-quick-chip" onclick="toggleCardPicker(true)" title="${t("quick_card_tip")}" ${cards.length ? "" : "disabled"}>${cardLabel}</button></div>`;
}

function refreshChatQuickBar() {
  const slot = document.getElementById("chat-quick-slot");
  if (!slot) return;
  const html = buildChatQuickHTML();
  if (slot.quickMarkup === html) return;
  slot.innerHTML = html;
  slot.quickMarkup = html;
}

function toggleCardPicker(open) {
  PM.chatPicking = open;
  refreshChatQuickBar();
  document
    .querySelector("#chat-quick-slot button")
    ?.focus({ preventScroll: true });
}

function sendQuickMessage(quick) {
  if (!wsSend({ type: "chat_send", quick }))
    showToast(t("toast_mp_reconnecting"), "rose");
}

function sendQuickHoldings(kind) {
  if (!isMpActive() || game.gameOver) return;
  if (kind === "artisans") {
    const count = (list) => {
      const skilled = list.filter((w) => w.isSkilled).length;
      return { skilled, unskilled: list.length - skilled };
    };
    sendQuickMessage({
      kind,
      crew: {
        weaver: count(game.weavers),
        master: count(game.masterWeavers),
        sachet_maker: count(game.sachetMakers),
      },
    });
    return;
  }
  const goods = {};
  for (const good of kind === "raw" ? RESOURCES : PRODUCTS)
    goods[good] = game.inventory[good] || 0;
  sendQuickMessage({ kind, goods });
}

function sendQuickCard(index) {
  const card = getShareableCards()[index];
  if (card) sendQuickMessage(card);
  toggleCardPicker(false);
}
