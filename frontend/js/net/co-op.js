"use strict";

const CHAT_HISTORY_LIMIT = 50;
let _lastChatTrigger = null;

function matchPhaseKey() {
  return `${PM.match.round}:${PM.match.phase}`;
}

function isMatchViewCurrent() {
  const me = findMpMe();
  if (me.status !== "active") return game.phase === "bankruptcy";
  return (
    game.currentRound === PM.match.round &&
    getStep() === PM.match.phase &&
    (!me.ready || PM.mpWaiting)
  );
}

function initializeMpPlayerState() {
  const me = findMpMe();
  applyLoadoutToRun(
    CAPTAINS.find((c) => c.id === me.captain_id),
    SHIP_TYPES.find((s) => s.id === me.ship_id),
  );
  game.currentRound = PM.match.round;
}

function startMpMatchLocal(match) {
  closeModal();
  Object.assign(PM, {
    match,
    myRoom: null,
    mpResult: null,
    watching: false,
    aidModes: {},
  });
  syncChat(`match:${match.id}`, match.chat);
  initializeMpPlayerState();
  const { mode, name, host_name } = match;
  log("mp_started", { fleet: { mode, name, host_name } });
  enterMpPhase();
}

function enterMpBankruptView() {
  PM.mpWaiting = true;
  game.gameOver = true;
  game.phase = "bankruptcy";
  game.money = 0;
  render();
}

function syncMpFromMatch() {
  const { match } = PM;
  syncChat(`match:${match.id}`, match.chat);
  const me = findMpMe();
  if (me.status === "active") {
    const goldMoved = applyMatchTransfers();
    if (game.currentRound !== match.round || getStep() !== match.phase) {
      enterMpPhase();
      return;
    }
    PM.mpWaiting = PM.mpWaiting || me.ready;
    if (goldMoved) {
      checkAchievements();
      render();
      return;
    }
  } else if (game.phase !== "bankruptcy") {
    enterMpBankruptView();
    return;
  }
  renderStatus();
  renderControls();
  refreshMpLiveChrome();
}

function enterMpPhase() {
  const { round, phase } = PM.match;
  const key = matchPhaseKey();
  PM.mpWaiting = findMpMe().ready;
  if (game._mpPhaseKey === key) {
    render();
    return;
  }
  if (round > game.currentRound) settleRoundFinances();
  if (phase === "sea_lane") Object.assign(game, freshRound());
  game.currentRound = round;
  game._mpPhaseKey = key;
  STEP_OPENERS[phase]();
}

function mpProgress(phase) {
  return {
    round: PM.match.round,
    phase,
    score: game.score,
    gold: game.money,
    aid_seq: game.aidSeq,
    relics_count: game.relics.length,
    ship_level: game.shipLevel,
    snapshot: serializeState(),
  };
}

function pmScheduleSync() {
  clearTimeout(PM.syncTimer);
  PM.syncTimer = setTimeout(() => {
    if (isMpActive() && !game.gameOver)
      wsSend({ type: "mp_sync", ...mpProgress(PM.match.phase) });
  }, 120);
}

function pmSubmitReady(phase) {
  if (game.gameOver) return;
  if (phase === "shipyard" && isFinalRound() && !game._mpFinalSettled) {
    game._mpFinalSettled = true;
    settleRoundFinances();
  }
  PM.mpWaiting = sendOrWarn({ type: "mp_ready", ...mpProgress(phase) });
  render();
}

function pmLeaveMatch() {
  if (!sendOrWarn({ type: "mp_leave" })) return;
  Object.assign(PM, {
    match: null,
    mpWaiting: false,
    mpResult: null,
    hubTab: "multi",
  });
  resetChatState();
  resetGameState();
  render();
}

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
    key: `${isMatch ? "match" : "room"}:${source.id}`,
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
      ${m.aid ? buildAidCardHTML(m.aid) : `<p class="chat-msg-text">${escapeHtml(chatMessageText(m))}</p>`}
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
  refreshAidCards();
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
        <div class="chat-head-copy">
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

function drawChatDrawer(draft = "") {
  document.getElementById("chat-root").innerHTML = buildChatDrawerHTML();
  document.getElementById("chat-input").value = draft;
  const list = document.getElementById("chat-messages");
  list.scrollTop = list.scrollHeight;
}

function openChatDrawer(focusAid = false) {
  if (!isChatAvailable()) return;
  closeShipDrawer();
  _lastChatTrigger = document.activeElement;
  PM.chatUnread = 0;
  drawChatDrawer();
  updateChatChrome();
  const root = document.getElementById("chat-root");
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

setInterval(() => {
  if (!PM.authed) return;
  if (PM.hubTab === "multi" && isHubShown() && Object.keys(PM.cooldowns).length)
    refreshHubRight();
  if (PM.incomingInvites.length) {
    for (const invite of PM.incomingInvites)
      invite.expires_in = Math.max(0, invite.expires_in - 1);
    renderInviteBanners();
  }
  const away = (PM.match?.players || []).filter((p) => p.reconnect_left > 0);
  if (away.length) {
    for (const p of away) p.reconnect_left -= 1;
    renderStatus();
    refreshMpLiveChrome();
  }
}, 1000);
