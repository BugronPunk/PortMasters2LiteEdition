"use strict";

function flagGoldShort(reason, shortBy) {
  if (!isMpActive() || game.gameOver || shortBy <= 0) return;
  game.aidNeed = {
    reason,
    target: game.money + shortBy,
    round: game.currentRound,
    phase: getStep(),
  };
  renderControls();
}

function openAidRequests() {
  return PM.match.aid.filter((a) => a.status === "open");
}

function getMyDebt() {
  return PM.match.loans
    .filter((l) => l.borrower_id === PM.user.id)
    .reduce((sum, l) => sum + l.amount, 0);
}

function isFinalYard() {
  return isMpActive() && isShipyardOpen() && isFinalRound();
}

function finalLoanShortage() {
  const debt = isFinalYard() ? getMyDebt() : 0;
  if (!debt) return 0;
  const afterTax = Math.max(0, game.money - getPendingObligations().tax);
  return Math.max(0, debt - afterTax);
}

function getAidNeed() {
  if (!isMpActive() || game.gameOver || PM.mpWaiting) return null;
  if (game.phase === "maintenance") {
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
  if (!need || need.round !== game.currentRound || need.phase !== getStep())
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

function requestAid() {
  const need = getAidNeed();
  if (need) sendOrWarn({ type: "aid_request", ...need });
}

function cancelAid() {
  sendOrWarn({ type: "aid_cancel" });
}

function setAidMode(id, mode) {
  PM.aidModes[id] = mode;
  const note = document.getElementById(`aid-note-${id}`);
  if (note)
    note.textContent = t(mode === "lend" ? "aid_lend_note" : "aid_pay_note");
}

function sendGold(payload) {
  if (sendOrWarn(payload)) PM.goldSending = payload.id;
  renderControls();
}

function isGoldSending() {
  const isSent = ({ id }) => id === PM.goldSending;
  return (
    isMpActive() &&
    (openAidRequests().some(isSent) || PM.match.loans.some(isSent))
  );
}

function fundAid(id) {
  sendGold({ type: "aid_fund", id, mode: PM.aidModes[id] || "pay" });
}

function repayLoan(id) {
  sendGold({ type: "loan_repay", id });
}

function applyMatchTransfers() {
  const myId = PM.user.id;
  let changed = false;
  for (const tr of PM.match.transfers) {
    if (tr.seq <= game.aidSeq) continue;
    game.aidSeq = tr.seq;
    if (tr.to_id !== myId && tr.from_id !== myId) continue;
    const received = tr.to_id === myId;
    const name = received ? tr.from_name : tr.to_name;
    const key = `gold_${tr.kind}_${received ? "in" : "out"}`;
    game.money += received ? tr.amount : -tr.amount;
    const entry = { key, params: { name, gold: tr.amount } };
    log(key, entry.params);
    showToast(tLogEntry(entry), received ? "emerald" : "teal");
    changed = true;
  }
  if (changed) {
    checkAchievements();
    settleOwedWages();
  }
  return changed;
}

function buildDockAidHTML() {
  if (!isMpActive() || game.gameOver) return "";
  const open = openAidRequests();
  const mine = open.find((a) => a.user_id === PM.user.id);
  const need = mine ? null : getAidNeed();
  const others = open.filter((a) => a !== mine);
  if (need)
    return `<button type="button" class="btn btn-gold aid-dock-btn" data-focus-key="aid-ask" onclick="requestAid()">${uiIcon("users")}<span>${t("aid_ask", { gold: tGold(need.amount) })}</span></button>`;
  if (!mine && !others.length) return "";
  const label = mine
    ? t("aid_asked", { gold: tGold(mine.amount) })
    : others.length === 1
      ? t("aid_need_one", {
          name: nameFitHTML(others[0].username),
          gold: tGold(others[0].amount),
        })
      : t("aid_need_many", { n: others.length });
  return `<button type="button" class="btn btn-flat aid-dock-btn${mine ? "" : " is-calling"}" data-focus-key="aid-open" onclick="openChatDrawer(true)">${uiIcon("chat")}<span>${label}</span></button>`;
}

function buildAidCardHTML(aid) {
  const request = (PM.match?.aid || []).find((a) => a.id === aid.id);
  const status = request ? request.status : "closed";
  const isSelf = request?.user_id === PM.user.id;
  let foot = "";
  if (status === "paid" || status === "lent") {
    foot = `<span class="aid-state is-done">${uiIcon("check")}<span>${t(status === "paid" ? "aid_state_paid" : "aid_state_lent", { name: escapeHtml(request.helper_name), gold: tGold(aid.amount) })}</span></span>`;
  } else if (status !== "open") {
    foot = `<span class="aid-state">${t("aid_state_closed")}</span>`;
  } else if (isSelf) {
    foot = `<div class="aid-actions"><button type="button" class="btn btn-flat" onclick="cancelAid()">${t("aid_cancel")}</button></div>`;
  } else if (!game.gameOver) {
    const payOnly = aid.reason === "loan";
    const mode = payOnly ? "pay" : PM.aidModes[aid.id] || "pay";
    const spare = canSpareGold(aid.amount);
    foot = `<div class="aid-actions">
        <select class="select-input aid-select" aria-label="${t("aid_mode_aria")}" onchange="setAidMode('${aid.id}', this.value)">
          <option value="pay"${mode === "pay" ? " selected" : ""}>${t("aid_pay")}</option>
          ${payOnly ? "" : `<option value="lend"${mode === "lend" ? " selected" : ""}>${t("aid_lend")}</option>`}
        </select>
        <button type="button" class="btn btn-primary" data-aid-send onclick="fundAid('${aid.id}')" ${spare ? "" : "disabled"}>${t("aid_send", { gold: tGold(aid.amount) })}</button>
      </div>
      <small class="aid-note" id="aid-note-${aid.id}">${t(!spare ? "aid_cannot_spare" : mode === "lend" ? "aid_lend_note" : "aid_pay_note")}</small>`;
  }
  return `<div class="aid-card" data-card-id="${aid.id}"><p class="chat-msg-text">${escapeHtml(aidMessageText(aid))}</p>${foot}</div>`;
}

function aidMessageText(aid) {
  return t("aid_message", {
    gold: tGoldWord(aid.amount),
    reason: t(`aid_for_${aid.reason}`),
  });
}

function buildLoansHTML() {
  const { loans } = PM.match;
  if (!loans.length) return "";
  const myId = PM.user.id;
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
        ? `<button type="button" class="btn btn-primary" onclick="repayLoan('${l.id}')" ${canSpareGold(l.amount, true) ? "" : `disabled title="${t("aid_cannot_spare")}"`}>${t("loan_repay", { gold: tGold(l.amount) })}</button>`
        : "";
      return `<div class="loan-row"><span>${t(key, params)}</span>${repay}</div>`;
    })
    .join("");
  return `<section class="loan-list"><h3>${t("loans_title")}</h3>${rows}<p class="modal-footnote">${t("loans_note")}</p></section>`;
}

function buildDebtChipHTML() {
  const debt = getMyDebt();
  return debt
    ? `<button type="button" class="loan-chip" onclick="showMpStandingsModal()">${uiIcon("alert")}<span class="wide-only">${t("loan_chip", { gold: tGold(debt) })}</span><span class="slim-only">${t("loan_chip_slim", { gold: tGold(debt) })}</span></button>`
    : "";
}
