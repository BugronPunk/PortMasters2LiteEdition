"use strict";

const CHAT_HISTORY_LIMIT = 50;
let _lastChatTrigger = null;
const chatCardMarkup = new Map();

function isChatAvailable() {
  return isMpActive() || !!PM.myRoom;
}

function getChatChannelInfo() {
  const source = PM.match || PM.myRoom;
  const isMatch = !!PM.match;
  const count = isMatch
    ? source.players.filter((p) => p.status !== "left").length
    : source.count;
  return {
    title:
      !isMatch && source.mode === "duel"
        ? t("mp_duel_lobby")
        : tFleetName(source),
    sub: t(count === 1 ? "chat_sub_captain" : "chat_sub_captains", {
      n: count,
    }),
  };
}

function resetChatState() {
  PM.chatChannelKey = null;
  PM.chatMessages = [];
  PM.chatUnread = 0;
  closeChatDrawer(false);
  updateChatChrome();
}

function syncChat(channelKey, history) {
  const newestId = (list) => list[list.length - 1]?.id;
  const switched = PM.chatChannelKey !== channelKey;
  const changed = switched || newestId(PM.chatMessages) !== newestId(history);
  const roomBecameMatch =
    PM.chatChannelKey?.startsWith("room:") && channelKey.startsWith("match:");
  if (switched && !roomBecameMatch) PM.chatUnread = 0;
  PM.chatChannelKey = channelKey;
  PM.chatMessages = history;
  updateChatChrome();
  if (changed && isChatOpen()) refreshChatHeaderAndList();
}

function formatChatTime(ts) {
  const at = new Date(ts * 1000);
  return [at.getHours(), at.getMinutes()]
    .map((n) => String(n).padStart(2, "0"))
    .join(":");
}

function buildChatMessageHTML(m) {
  const isSelf = m.user_id === PM.user.id;
  return `<div class="chat-msg${isSelf ? " is-self" : ""}">
    ${isSelf ? "" : `<span class="chat-msg-av">${gameIcon(m.captain_id, "art-xs")}</span>`}
    <div class="chat-msg-bubble">
      <div class="chat-msg-meta">
        <strong>${escapeHtml(m.username)}</strong>
        <time>${formatChatTime(m.ts)}</time>
      </div>
      ${m.aid || m.trade ? buildChatCardHTML(m) : `<p class="chat-msg-text">${escapeHtml(chatMessageText(m))}</p>`}
    </div>
  </div>`;
}

function buildChatListHTML() {
  return PM.chatMessages.length
    ? PM.chatMessages.map(buildChatMessageHTML).join("")
    : `<div class="chat-empty">${uiIcon("chat")}<span>${t("chat_empty")}</span></div>`;
}

function onChatMessage(msg) {
  const entry = msg.message;
  if (
    PM.chatChannelKey !== `${msg.channel}:${msg.channel_id}` ||
    PM.chatMessages.some((m) => m.id === entry.id)
  )
    return;
  PM.chatMessages = [...PM.chatMessages, entry].slice(-CHAT_HISTORY_LIMIT);
  if (isChatOpen()) {
    const list = document.getElementById("chat-messages");
    list.querySelector(".chat-empty")?.remove();
    list.insertAdjacentHTML("beforeend", buildChatMessageHTML(entry));
    list.scrollTop = list.scrollHeight;
  } else if (entry.user_id !== PM.user.id) {
    PM.chatUnread++;
    const text = chatMessageText(entry);
    const preview = text.length > 48 ? `${text.slice(0, 48)}…` : text;
    showToast(
      t("chat_toast_preview", { name: entry.username, text: preview }),
      "teal",
      entry.captain_id,
    );
  }
  updateChatChrome();
}

function isChatOpen() {
  return !!document.querySelector("#chat-root .chat-drawer");
}

function updateChatChrome() {
  const available = isChatAvailable();
  refreshChatCards();
  refreshChatQuickBar();
  document.body.classList.toggle("has-chat", available);
  if (!available) closeChatDrawer(false);
  for (const badge of document.querySelectorAll(
    "#chat-unread-badge, .chat-inline-badge",
  )) {
    badge.textContent = PM.chatUnread > 99 ? "99+" : PM.chatUnread;
    badge.hidden = !PM.chatUnread;
  }
}

function buildChatDrawerHTML() {
  const info = getChatChannelInfo();
  return `
    <div class="drawer-backdrop" onclick="closeChatDrawer()"></div>
    <aside class="chat-drawer" role="dialog" aria-modal="true" aria-labelledby="chat-drawer-title">
      <div class="drawer-head">
        <div>
          <h2 class="modal-title" id="chat-drawer-title">${escapeHtml(info.title)}</h2>
          <span class="chat-head-sub" id="chat-drawer-sub">${info.sub}</span>
        </div>
        <button type="button" class="icon-btn" onclick="closeChatDrawer()" aria-label="${t("btn_close")}">${uiIcon("close")}</button>
      </div>
      <div class="chat-messages" id="chat-messages" role="log" aria-live="polite">${buildChatListHTML()}</div>
      <div id="chat-quick-slot">${buildChatQuickHTML()}</div>
      <form class="chat-form" onsubmit="sendChatMessage(event)">
        <input type="text" id="chat-input" class="text-input chat-input" maxlength="240" autocomplete="off" placeholder="${t("chat_placeholder")}" aria-label="${t("chat_placeholder")}" />
        <button type="submit" class="btn btn-primary chat-send-btn">${uiIcon("send")}<span>${t("chat_send")}</span></button>
      </form>
    </aside>
  `;
}

function refreshChatHeaderAndList() {
  const info = getChatChannelInfo();
  document.getElementById("chat-drawer-title").textContent = info.title;
  document.getElementById("chat-drawer-sub").textContent = info.sub;
  const list = document.getElementById("chat-messages");
  list.innerHTML = buildChatListHTML();
  list.scrollTop = list.scrollHeight;
}

function openChatDrawer(focusAid = false) {
  if (!isChatAvailable()) return;
  closeShipDrawer();
  clearToasts();
  _lastChatTrigger = document.activeElement;
  PM.chatUnread = 0;
  const root = document.getElementById("chat-root");
  root.innerHTML = buildChatDrawerHTML();
  const list = document.getElementById("chat-messages");
  list.scrollTop = list.scrollHeight;
  updateChatChrome();
  const aidButtons = root.querySelectorAll("[data-aid-send]:not([disabled])");
  const target = focusAid
    ? aidButtons[aidButtons.length - 1] ||
      root.querySelector(".drawer-head .icon-btn")
    : document.getElementById("chat-input");
  target.focus({ preventScroll: true });
  saveUiState();
}

function closeChatDrawer(returnFocus = true) {
  if (!isChatOpen()) return;
  document.getElementById("chat-root").innerHTML = "";
  PM.chatPicking = false;
  PM.tradePick = null;
  saveUiState();
  if (returnFocus) _lastChatTrigger?.focus({ preventScroll: true });
  _lastChatTrigger = null;
}

function toggleChatDrawer() {
  if (isChatOpen()) closeChatDrawer();
  else openChatDrawer();
}

function sendChatMessage(ev) {
  ev.preventDefault();
  const input = document.getElementById("chat-input");
  const text = input.value.trim();
  if (!text || !sendOrWarn({ type: "chat_send", text })) return;
  input.value = "";
  input.focus({ preventScroll: true });
}

function buildChatCardHTML(m) {
  const card = m.aid || m.trade;
  const html = m.aid ? buildAidCardHTML(card) : buildTradeCardHTML(card);
  chatCardMarkup.set(card.id, html);
  return html;
}

function refreshChatCards() {
  for (const m of PM.chatMessages) {
    const id = (m.aid || m.trade)?.id;
    const el =
      id && document.querySelector(`[data-card-id="${CSS.escape(id)}"]`);
    if (!el) continue;
    const previous = chatCardMarkup.get(id);
    const next = buildChatCardHTML(m);
    if (next !== previous) el.outerHTML = next;
  }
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
      items: quickItemsText(order.map((good) => ({ good, n: q.goods[good] }))),
    });
  }
  if (q.kind === "artisans") {
    const rows = [];
    for (const type of Object.keys(CREW_LISTS)) {
      const crew = q.crew[type];
      const name = tArtisanType(type);
      if (crew.skilled)
        rows.push(t("quick_skilled", { name, n: crew.skilled }));
      if (crew.unskilled)
        rows.push(t("quick_unskilled", { name, n: crew.unskilled }));
    }
    return t("quick_artisans_text", {
      items: rows.length ? tJoin(rows) : t("quick_none"),
    });
  }
  return t("quick_cargo_text", {
    port: tPort(q.port),
    items: quickItemsText(q.items),
    gold: tGoldWord(q.gold),
  });
}

function chatMessageText(m) {
  if (m.aid) return aidMessageText(m.aid);
  if (m.trade) return tradeMessageText(m.trade);
  if (m.quick) return quickMessageText(m.quick);
  return m.text;
}

function getShareableCards() {
  if (game.phase !== "cargo") return [];
  return game.resourceCards
    .filter((c) => !game.purchasedCards.has(c.id))
    .map((c) => ({
      kind: "cargo",
      port: c.port,
      items: c.resources.map((r) => ({ good: r.type, n: r.quantity })),
      gold: getCardFinalCost(c),
    }));
}

function buildChatQuickHTML() {
  if (!isMpActive() || game.gameOver) return "";
  const pick = currentTradePick();
  if (pick) return buildTradePickerHTML(pick);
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
  const trading = game.phase === "orders";
  const hasOffer = openTrades().some((x) => x.user_id === PM.user.id);
  const ready = trading ? getFreeOrders().length && !hasOffer : cards.length;
  const cardLabel = t(
    trading
      ? "quick_order"
      : game.phase === "cargo"
        ? "quick_cargo"
        : "quick_card",
  );
  return `<div class="chat-quick-bar" aria-label="${t("chat_quick_aria")}">${chips}<button type="button" class="chat-quick-chip" onclick="${trading ? "startTradePick()" : "toggleCardPicker(true)"}" title="${t("quick_card_tip")}" ${ready ? "" : "disabled"}>${cardLabel}</button></div>`;
}

function refreshChatQuickBar() {
  const slot = document.getElementById("chat-quick-slot");
  if (!slot) return;
  const html = buildChatQuickHTML();
  if (slot.quickMarkup === html) return;
  const { focusKey } = document.activeElement.dataset;
  const scroll = slot.querySelector(".swap-options")?.scrollTop || 0;
  slot.innerHTML = html;
  slot.quickMarkup = html;
  const options = slot.querySelector(".swap-options");
  if (options) options.scrollTop = scroll;
  if (focusKey)
    slot
      .querySelector(`[data-focus-key="${CSS.escape(focusKey)}"]`)
      ?.focus({ preventScroll: true });
}

function toggleCardPicker(open) {
  PM.chatPicking = open;
  refreshChatQuickBar();
  document
    .querySelector("#chat-quick-slot button")
    ?.focus({ preventScroll: true });
}

function sendQuickMessage(quick) {
  sendOrWarn({ type: "chat_send", quick });
}

function sendQuickHoldings(kind) {
  if (kind === "artisans") {
    const crew = {};
    for (const type of Object.keys(CREW_LISTS)) {
      const skilled = crewOf(type).filter((w) => w.isSkilled).length;
      crew[type] = { skilled, unskilled: crewOf(type).length - skilled };
    }
    sendQuickMessage({ kind, crew });
    return;
  }
  const goods = {};
  for (const good of kind === "raw" ? RESOURCES : PRODUCTS)
    goods[good] = game.inventory[good];
  sendQuickMessage({ kind, goods });
}

function sendQuickCard(index) {
  const card = getShareableCards()[index];
  if (card) sendQuickMessage(card);
  toggleCardPicker(false);
}
