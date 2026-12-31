"use strict";

const MAX_SWAP_CARDS = 2;
let _promisedShown = "";

function openTrades() {
  return PM.match.trades.filter((x) => x.status === "open");
}

function myAnswer(trade) {
  return trade.answers.find((x) => x.user_id === PM.user.id);
}

function confirmedSlots() {
  return openTrades()
    .flatMap((x) => [x, ...x.answers])
    .filter((side) => side.user_id === PM.user.id)
    .flatMap((side) => side.cards.map((card) => card.slot));
}

function promisedSlots() {
  return isMpActive() ? [...confirmedSlots(), ...PM.tradeSending] : [];
}

function isOrderPromised(order) {
  return promisedSlots().includes(order.id);
}

function getFreeOrders() {
  if (game.phase !== "orders" || PM.mpWaiting) return [];
  return game.customerCards.filter(
    (o) => !game.completedOrders.has(o.id) && !isOrderPromised(o),
  );
}

function cardFromOrder(order) {
  return {
    slot: order.id,
    port: order.demandPort,
    items: order.resources.map((r) => ({ good: r.type, n: r.required })),
    gold: order.reward,
    elite: !!order.isElite,
    surge: !!order.isSurge,
  };
}

function orderFromCard(card) {
  return {
    demandPort: card.port,
    resources: card.items.map((r) => ({ type: r.good, required: r.n })),
    reward: card.gold,
    totalItems: card.items.reduce((sum, r) => sum + r.n, 0),
    isElite: card.elite,
    isSurge: card.surge,
  };
}

function swapOrders({ cards }, other) {
  cards.forEach(({ slot }, i) => {
    if (game.customerCards[slot])
      game.customerCards[slot] = {
        ...orderFromCard(other.cards[i]),
        id: slot,
      };
  });
  log("order_swap", { name: other.username });
  showToast(tLogEntry(logEntries[logEntries.length - 1]), "emerald");
}

function applyMatchTrades() {
  const myId = PM.user.id;
  const mine = PM.match.trades.filter(
    (x) =>
      x.status === "done" &&
      x.round === game.currentRound &&
      !game.swapsDone.includes(x.id) &&
      [x.user_id, x.partner.user_id].includes(myId),
  );
  for (const trade of mine) {
    game.swapsDone.push(trade.id);
    if (trade.user_id === myId) swapOrders(trade, trade.partner);
    else swapOrders(trade.partner, trade);
  }
  if (!mine.length) return false;
  if (_activeModal?.kind === "order_detail") closeModal();
  playSound();
  return true;
}

function noticeTradeAnswers() {
  for (const trade of openTrades()) {
    if (trade.user_id !== PM.user.id) continue;
    for (const { user_id, username } of trade.answers) {
      const key = `${trade.id}:${user_id}`;
      if (PM.tradeSeen.includes(key)) continue;
      PM.tradeSeen.push(key);
      if (isChatOpen()) continue;
      PM.chatUnread++;
      showToast(t("toast_trade_answer", { name: username }), "teal");
    }
  }
}

function refreshPromisedOrders() {
  const promised = promisedSlots().join();
  if (promised === _promisedShown) return;
  _promisedShown = promised;
  if (game.phase !== "orders") return;
  renderPhase();
  placeSay();
}

function syncTrades() {
  if (confirmedSlots().includes(PM.tradeSending[0])) PM.tradeSending = [];
  const swapped = applyMatchTrades();
  noticeTradeAnswers();
  refreshPromisedOrders();
  updateChatChrome();
  return swapped;
}

function dropTradeSending() {
  PM.tradeSending = [];
  if (isMpActive()) refreshPromisedOrders();
}

function currentTradePick() {
  const pick = PM.tradePick;
  const free = getFreeOrders();
  const trade = pick?.id && openTrades().find((x) => x.id === pick.id);
  const usable = pick?.id ? trade && !myAnswer(trade) : !!pick;
  if (!usable || !free.length) return null;
  return {
    trade,
    free,
    slots: pick.slots.filter((slot) => free.some((o) => o.id === slot)),
    max: trade ? trade.cards.length : MAX_SWAP_CARDS,
  };
}

function startTradePick(id = null) {
  PM.tradePick = { id, slots: [] };
  refreshChatQuickBar();
  document
    .querySelector("#chat-quick-slot .swap-option")
    ?.focus({ preventScroll: true });
}

function stopTradePick() {
  PM.tradePick = null;
  refreshChatQuickBar();
}

function toggleTradeSlot(slot) {
  const { slots, max } = currentTradePick();
  PM.tradePick.slots = slots.includes(slot)
    ? slots.filter((x) => x !== slot)
    : [...slots, slot].slice(-max);
  refreshChatQuickBar();
}

function sendTradePick() {
  const { trade, slots } = currentTradePick();
  const cards = slots.map((slot) => cardFromOrder(game.customerCards[slot]));
  const payload = trade
    ? { type: "trade_answer", id: trade.id, cards }
    : { type: "trade_offer", cards };
  if (!sendOrWarn(payload)) return;
  PM.tradeSending = slots;
  stopTradePick();
  refreshPromisedOrders();
  updateChatChrome();
}

function acceptTrade(id, userId) {
  sendOrWarn({ type: "trade_accept", id, user_id: userId });
}

function cancelTrade(id) {
  sendOrWarn({ type: "trade_cancel", id });
}

function buildSwapCardHTML(card) {
  const { reward } = getOrderPreview(orderFromCard(card));
  const goods = tJoin(card.items.map((r) => `${tGood(r.good)} ×${r.n}`));
  return `<span class="swap-card"><b>${tPort(card.port)}${card.elite ? ` <span class="flag">${t("chip_elite")}</span>` : ""}</b><span class="swap-pay" aria-label="${tGoldWord(reward)}">${uiIcon("coin")}${reward}</span><span class="swap-goods">${goods}</span></span>`;
}

function buildSwapCardsHTML(cards) {
  return `<div class="swap-cards">${cards.map(buildSwapCardHTML).join("")}</div>`;
}

function buildTradePickerHTML({ trade, free, slots, max }) {
  const hint = trade
    ? t(max === 1 ? "trade_pick_answer_one" : "trade_pick_answer_two", {
        name: nameHTML(trade.username),
      })
    : t("trade_pick_offer");
  const ready = trade ? slots.length === max : slots.length > 0;
  return `<div class="swap-picker" role="group" aria-label="${t("quick_order")}">
    <p>${hint}</p>
    <div class="swap-options">${free
      .map((o) => {
        const active = slots.includes(o.id);
        return `<button type="button" class="swap-option${active ? " is-selected" : ""}" aria-pressed="${active}" data-focus-key="swap-${o.id}" onclick="toggleTradeSlot(${o.id})">${buildSwapCardHTML(cardFromOrder(o))}<span class="swap-mark" aria-hidden="true">${uiIcon("check")}</span></button>`;
      })
      .join("")}</div>
    <div class="aid-actions">
      <button type="button" class="btn btn-flat" onclick="stopTradePick()">${t("btn_back")}</button>
      <button type="button" class="btn btn-primary" data-focus-key="swap-send" onclick="sendTradePick()" ${ready ? "" : "disabled"}>${t(trade ? "trade_send_answer" : "trade_send_offer")}</button>
    </div>
  </div>`;
}

function buildTradeFootHTML(trade) {
  const button = (action, label, tone) =>
    `<button type="button" class="btn ${tone}" onclick="${action}">${label}</button>`;
  if (!trade || trade.status === "closed")
    return `<span class="aid-state">${t("trade_closed")}</span>`;
  if (trade.status === "done")
    return `${buildSwapCardsHTML(trade.partner.cards)}<span class="aid-state is-done">${uiIcon("check")}<span>${t("trade_done", { name: nameHTML(trade.username), partner: nameHTML(trade.partner.username) })}</span></span>`;
  const cancel = (key) =>
    `<div class="aid-actions">${button(`cancelTrade('${trade.id}')`, t(key), "btn-flat")}</div>`;
  if (trade.user_id === PM.user.id) {
    const answers = trade.answers
      .map(
        (x) =>
          `<div class="swap-answer"><strong>${t("trade_gives", { name: nameHTML(x.username) })}</strong>${buildSwapCardsHTML(x.cards)}<div class="aid-actions">${button(`acceptTrade('${trade.id}',${x.user_id})`, t("trade_accept"), "btn-primary")}</div></div>`,
      )
      .join("");
    return `${answers || `<small class="aid-note">${t("trade_no_answer")}</small>`}${cancel("trade_withdraw")}`;
  }
  const mine = myAnswer(trade);
  if (mine)
    return `<div class="swap-answer"><strong>${t("trade_you_give")}</strong>${buildSwapCardsHTML(mine.cards)}<small class="aid-note">${t("trade_wait", { name: nameHTML(trade.username) })}</small></div>${cancel("trade_take_back")}`;
  if (game.gameOver || PM.mpWaiting) return "";
  const need = trade.cards.length;
  if (getFreeOrders().length < need)
    return `<small class="aid-note">${t(need === 1 ? "trade_need_one" : "trade_need_two")}</small>`;
  return `<div class="aid-actions">${button(`startTradePick('${trade.id}')`, t("trade_answer"), "btn-primary")}</div>`;
}

function buildTradeCardHTML({ id, cards }) {
  const trade = PM.match?.trades.find((x) => x.id === id);
  return `<div class="aid-card" data-card-id="${id}"><p class="chat-msg-text">${tradeMessageText({ cards })}</p>${buildSwapCardsHTML(cards)}${buildTradeFootHTML(trade)}</div>`;
}

function tradeMessageText({ cards }) {
  return t(cards.length === 1 ? "trade_ask_one" : "trade_ask_two");
}
