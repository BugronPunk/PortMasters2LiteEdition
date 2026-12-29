"use strict";

function formatRecordDate(isoStr) {
  if (!isoStr) return "";
  const clean = String(isoStr);
  if (isZh()) {
    const m = clean.match(/^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/);
    if (m)
      return `${m[1]}年${Number(m[2])}月${Number(m[3])}日 ${m[4]}时${m[5]}分`;
  }
  return clean.replace("T", " ").replace(/-/g, ".").slice(0, 16);
}

function renderAuthScreen(p) {
  const isReg = PM.authMode === "register";
  const errText = PM.authErrorMsg
    ? PM.authErrorMsg.localKey
      ? t(PM.authErrorMsg.localKey)
      : tServerError(PM.authErrorMsg)
    : PM.authError;
  PM.authError = errText;
  p.innerHTML = `
    <div class="auth">
      <div class="auth-hello">
        <h1 id="auth-title">${t("auth_h1")}</h1>
        <p>${t("auth_desc")}</p>
        <div class="auth-crew">${CAPTAINS.map((c) => `<span class="auth-cap" role="img" aria-label="${escapeHtml(tCaptain(c).name)}">${gameIcon(c.id, "art-fill")}</span>`).join("")}</div>
      </div>
      <form class="auth-card tile" novalidate aria-labelledby="auth-form-title" onsubmit="submitAuthForm(event)">
        <h2 id="auth-form-title">${t(isReg ? "auth_reg_title" : "auth_login_title")}</h2>
        <div class="seg" role="tablist" aria-label="${t("auth_mode_aria")}">
          <button type="button" class="seg-tab${isReg ? " is-active" : ""}" role="tab" aria-selected="${isReg}" data-focus-key="auth-tab-reg" onclick="setAuthMode('register')">${t("auth_tab_reg")}</button>
          <button type="button" class="seg-tab${!isReg ? " is-active" : ""}" role="tab" aria-selected="${!isReg}" data-focus-key="auth-tab-login" onclick="setAuthMode('login')">${t("auth_tab_login")}</button>
        </div>
        <div class="field">
          <label for="auth-username">${t("auth_user_lbl")}</label>
          <input id="auth-username" class="text-input" type="text" autocomplete="username" autocapitalize="none" spellcheck="false" minlength="3" maxlength="20" value="${escapeHtml(PM.authDraftUser)}" placeholder="${t("auth_user_ph")}" required />
        </div>
        <div class="field">
          <label for="auth-password">${t("auth_pw_lbl")}</label>
          <input id="auth-password" class="text-input" type="password" autocomplete="${isReg ? "new-password" : "current-password"}" minlength="6" maxlength="128" aria-describedby="auth-pw-hint" required />
          <small id="auth-pw-hint">${t(isReg ? "auth_pw_hint_reg" : "auth_pw_hint_login")}</small>
        </div>
        <div id="auth-error" class="auth-error" role="alert"${errText ? "" : " hidden"}>${escapeHtml(errText)}</div>
        <button type="submit" class="btn btn-primary btn-lg btn-block"><span>${t(isReg ? "auth_submit_reg" : "auth_tab_login")}</span>${uiIcon("arrowRight")}</button>
        <div class="conn"><span id="auth-conn-dot" class="conn-dot${PM.connected ? " is-on" : ""}"></span><span id="auth-conn-text">${t(PM.connected ? "auth_conn_on" : "auth_conn_wait")}</span></div>
      </form>
    </div>
  `;
}

function getShownCaptain() {
  const peek = CAPTAINS.find((c) => c.id === PM.peekCaptain);
  if (peek && !isCaptainUnlocked(peek)) return peek;
  return (
    CAPTAINS.find(
      (c) => c.id === game.selectedCaptainId && isCaptainUnlocked(c),
    ) ||
    CAPTAINS.find(isCaptainUnlocked) ||
    CAPTAINS[0]
  );
}

function peekLoadoutCaptain(id) {
  const cap = CAPTAINS.find((c) => c.id === id);
  if (!cap) return;
  if (isCaptainUnlocked(cap)) {
    PM.peekCaptain = null;
    selectLoadoutCaptain(id);
    return;
  }
  PM.peekCaptain = id;
  render();
}

function buildSoloBuilderHTML() {
  const shown = getShownCaptain();
  if (isCaptainUnlocked(shown)) game.selectedCaptainId = shown.id;
  let selShip = SHIP_TYPES.find((x) => x.id === game.selectedShipTypeId);
  if (!selShip || !isShipUnlocked(selShip)) {
    selShip = SHIP_TYPES.find(isShipUnlocked) || SHIP_TYPES[0];
    game.selectedShipTypeId = selShip.id;
  }
  const cap = tCaptain(shown);
  const relics = [shown.startRelic, shown.extraRelic]
    .filter(Boolean)
    .map((id) => tRelic(id).name)
    .join(isZh() ? "与" : " and ");
  const purse = [
    [uiIcon("coin"), shown.startGold, t("hud_gold")],
    ...RESOURCES.map((r) => [
      gameIcon(r, "art-fill"),
      shown.startInv[r] || 0,
      tGoodShort(r),
    ]),
  ]
    .map(
      ([icon, n, label]) =>
        `<div class="purse-item"><span class="purse-ico" aria-hidden="true">${icon}</span><span><b>${n}</b><span>${label}</span></span></div>`,
    )
    .join("");
  const caps = CAPTAINS.map((raw) => {
    const open = isCaptainUnlocked(raw);
    const on = raw.id === shown.id;
    const name = tCaptain(raw).name;
    return `<button type="button" aria-pressed="${on}" class="cap-pick${on ? " is-selected" : ""}${open ? "" : " is-locked"}" data-focus-key="pick-cap-${raw.id}" aria-label="${name}${open ? "" : `${isZh() ? "，" : ", "}${t("unlocks_at", { rank: raw.unlockRank })}`}" title="${name}" onclick="peekLoadoutCaptain('${raw.id}')">${gameIcon(raw.id, "art-fill")}<span>${open ? uiIcon("check") : `${uiIcon("lock")}${tRank(raw.unlockRank)}`}</span></button>`;
  }).join("");
  const ships = SHIP_TYPES.map((raw) => {
    const x = tShip(raw);
    const open = isShipUnlocked(raw);
    const on = open && raw.id === selShip.id;
    return `<button type="button" aria-pressed="${on}" class="ship-pick${on ? " is-selected" : ""}${open ? "" : " is-locked"}" data-focus-key="pick-ship-${raw.id}" title="${escapeHtml(x.desc)}" ${open ? `onclick="selectLoadoutShip('${raw.id}')"` : "disabled"}>${gameIcon(raw.id, "art-fill")}<span class="ship-pick-copy"><strong>${x.name}</strong><span class="ship-pick-state">${on ? `${uiIcon("check")}${t("ship_aboard")}` : open ? t("ship_choose") : `${uiIcon("lock")}${tRank(raw.unlockRank)}`}</span></span></button>`;
  }).join("");

  return `
    <div class="harbor">
      <div class="poster" aria-hidden="true">${gameIcon(shown.id, "art-fill")}</div>
      <div class="harbor-main">
        <h1>${escapeHtml(cap.name)}</h1>
        <p class="harbor-role">${t("sails_with", { title: escapeHtml(cap.title), relic: escapeHtml(relics) })}</p>
        <p class="harbor-perk">${escapeHtml(cap.perk || cap.desc)}</p>
        <div class="purse">${purse}</div>
        <h2>${t("solo_captains")}</h2>
        <div class="cap-row" role="group" aria-label="${t("aria_choose_cap")}">${caps}</div>
        <h2>${t("solo_flagship")}</h2>
        <div class="ship-row" role="group" aria-label="${t("aria_choose_ship")}">${ships}</div>
        <p class="ship-line">${escapeHtml(tShip(selShip).desc)}</p>
      </div>
    </div>
  `;
}

function openInviteRoomModal() {
  const others = PM.online.filter((p) => !p.is_self);
  const rows = others.length
    ? others
        .map((pl) => {
          const cd = getCdLeft(pl.user_id);
          const busy = pl.status !== "idle";
          const pending = PM.outgoingInvites.some(
            (i) => i.target_id === pl.user_id,
          );
          let act = "";
          if (busy)
            act = `<span class="chip">${t(pl.status === "in_match" ? "mp_chip_sea" : "mp_chip_seated")}</span>`;
          else if (pending)
            act = `<span class="chip chip-gold">${t("mp_chip_invited")}</span>`;
          else if (cd > 0) act = buildCooldownPill(cd);
          else
            act = `<button type="button" class="btn btn-primary" onclick="pmInviteRoom(${pl.user_id});closeModal()">${t("mp_btn_invite")}</button>`;
          const statusText =
            pl.status === "idle"
              ? t("mp_status_avail")
              : pl.status === "in_match"
                ? t("mp_status_sea")
                : t("mp_status_room");
          return `<div class="list-row">${captainMedallion("player_avatar", { size: "sm", status: pl.status })}<div class="row-copy"><strong>${nameHTML(pl.username)}</strong><span>${tRank(pl.rank)}${isZh() ? "，" : ", "}${statusText}</span></div>${act}</div>`;
        })
        .join("")
    : `<p class="modal-body-text">${t("mp_no_other_caps")}</p>`;
  showModal(
    `
    <div class="modal-head">
      <div><p class="stage-eyebrow">${t("mp_invite_modal_eyebrow")}</p><h2 class="modal-title">${t("mp_invite_modal_title")}</h2></div>
      <button type="button" class="icon-btn" onclick="closeModal()" aria-label="${t("btn_close")}">${uiIcon("close")}</button>
    </div>
    <div>${rows}</div>
    <div class="modal-footer"><div class="modal-footer-end"><button type="button" class="btn btn-flat" onclick="closeModal()">${t("btn_close")}</button></div></div>
  `,
    { kind: "invite_room" },
  );
}

function buildCooldownPill(secs) {
  const pct = Math.max(0, Math.min(1, secs / 20));
  const circ = 44;
  const offset = (1 - pct) * circ;
  return `<span class="cd-pill" aria-label="${t("cooldown_aria", { sec: tSeconds(secs) })}"><svg class="cd-ring" viewBox="0 0 18 18"><circle cx="9" cy="9" r="7" fill="none" stroke="rgba(20,54,66,0.16)" stroke-width="2"/><circle cx="9" cy="9" r="7" fill="none" stroke="#d63824" stroke-width="2" stroke-dasharray="${circ}" stroke-dashoffset="${offset.toFixed(1)}" stroke-linecap="round"/></svg>${tSecShort(secs)}</span>`;
}

function buildSeatHTML(m, i, room, amHost) {
  const isSelf = m.user_id === PM.user?.id;
  const capId = m.captain_id || CAPTAINS[0].id;
  const cap = tCaptain(CAPTAINS.find((c) => c.id === capId) || CAPTAINS[0]);
  const ship = tShip(
    SHIP_TYPES.find((x) => x.id === m.ship_id) || SHIP_TYPES[0],
  );
  const duel = room.mode === "duel";
  const settled = duel ? m.ready : true;
  const state = duel
    ? t(m.ready ? "mp_chip_ready" : "mp_chip_preparing")
    : t(m.is_host ? "mp_chip_host" : "mp_chip_aboard");
  const canRemove = amHost && !duel && !isSelf;
  return `<section class="seat tile" data-captain="${capId}" aria-label="${escapeHtml(m.username)}">
    ${gameIcon(capId, "art-fill seat-art")}
    <div class="seat-copy">
      <b>${nameHTML(m.username)}${isSelf ? t("mp_you_tag") : ""}</b>
      <span class="seat-state${settled ? " is-good" : ""}">${settled ? uiIcon("check") : `<span class="dots" aria-hidden="true"><i></i><i></i><i></i></span>`}${state}</span>
      <span class="seat-cap">${escapeHtml(cap.name)}</span>
    </div>
    <div class="seat-foot">${gameIcon(ship.id, "art-sm")}<span>${escapeHtml(ship.name)}</span>${canRemove ? `<button type="button" class="seat-drop" data-focus-key="kick-${m.user_id}" onclick="pmKick(${m.user_id})" title="${t("mp_btn_remove")}" aria-label="${t("mp_btn_remove")} ${escapeHtml(m.username)}">${uiIcon("close")}</button>` : ""}</div>
  </section>`;
}

function buildRoomHTML(room) {
  const amHost = room.host_id === PM.user?.id;
  const duel = room.mode === "duel";
  const canInvite = amHost && !duel && room.count < room.max_players;
  const seats = Array.from({ length: room.max_players }, (_, i) => {
    const m = room.members[i];
    if (m) return buildSeatHTML(m, i, room, amHost);
    const inner = `<span class="socket-mark" aria-hidden="true">${uiIcon("plus")}</span><b>${t("mp_open_berth")}</b><span>${t(duel ? "mp_berth_wait" : "mp_berth_any")}</span>`;
    return canInvite
      ? `<button type="button" class="seat is-open" data-focus-key="berth-${i}" onclick="openInviteRoomModal()">${inner}</button>`
      : `<div class="seat is-open">${inner}</div>`;
  }).join("");
  return `<div class="room${duel ? " is-duel" : ""}">
    <header class="lobby-head">
      <div><h1>${duel ? t("mp_duel_lobby") : escapeHtml(room.name)}</h1><p>${t(duel ? "mp_duel_seated" : "mp_room_seated", { cur: room.count, max: room.max_players })}</p></div>
      ${canInvite ? `<button type="button" class="btn btn-flat btn-lg" data-focus-key="room-invite" onclick="openInviteRoomModal()">${t("mp_btn_invite_cap")}</button>` : ""}
    </header>
    <div class="seats" style="--seats:${room.max_players}">${seats}</div>
  </div>`;
}

function buildRoomTrayHTML(room) {
  const amHost = room.host_id === PM.user?.id;
  const duel = room.mode === "duel";
  const me = room.members.find((m) => m.user_id === PM.user?.id);
  const last = [...PM.chatMessages]
    .reverse()
    .find((m) => m.user_id !== PM.user?.id && !m.system);
  const status = duel
    ? t("mp_duel_foot")
    : amHost
      ? t(room.count >= 2 ? "mp_room_host_ready" : "mp_room_host_need")
      : t("mp_room_guest_wait");
  const note = last
    ? `<span class="chat-peek">${gameIcon(last.captain_id || "player_avatar", "art-sm")}<span class="chat-peek-bubble"><b>${escapeHtml(last.username || "")}</b><span>${escapeHtml(chatMessageText(last))}</span></span></span>`
    : `<p class="tray-hint">${status}</p>`;
  const main = duel
    ? `<button type="button" class="btn ${me?.ready ? "btn-done" : "btn-primary"} btn-lg tray-main" data-focus-key="room-ready" onclick="wsSend({type:'room_loadout',ready:${!me?.ready},captain_id:game.selectedCaptainId||'fleet_commander',ship_id:game.selectedShipTypeId||'merchant_junk'})">${me?.ready ? t("mp_btn_ready_cancel") : t("mp_btn_ready_duel")}</button>`
    : amHost
      ? `<button type="button" class="btn btn-primary btn-lg tray-main" data-focus-key="room-start" onclick="wsSend({type:'room_start'})" ${room.count < 2 ? "disabled" : ""}><span>${room.count < 2 ? t("mp_btn_need_two") : t("mp_btn_start_with", { n: room.count })}</span>${room.count < 2 ? "" : uiIcon("arrowRight")}</button>`
      : `<span class="waiting" role="status"><span class="dots" aria-hidden="true"><i></i><i></i><i></i></span><span>${t("mp_wait_host")}</span></span>`;
  return `<div class="tray-in is-room">
    <button type="button" class="btn btn-soft" data-focus-key="room-leave" onclick="wsSend({type:'room_leave'})">${t("mp_btn_leave_room")}</button>
    <div class="tray-chat">${note}<button type="button" class="btn btn-soft" data-focus-key="room-chat" onclick="toggleChatDrawer()">${uiIcon("chat")}<span>${t(last ? "chat_reply" : "chat_btn")}</span></button></div>
    <div class="tray-act">${main}</div>
  </div>`;
}

function buildPlayerActionHTML(pl) {
  if (pl.status !== "idle")
    return `<span class="chip">${t(pl.status === "in_match" ? "mp_chip_sea" : "mp_chip_seated")}</span>`;
  if (PM.outgoingInvites.some((i) => i.target_id === pl.user_id))
    return `<span class="chip chip-gold">${t("mp_chip_invited")}</span>`;
  const cd = getCdLeft(pl.user_id);
  if (cd > 0) return buildCooldownPill(cd);
  return `<button type="button" class="btn btn-tint" data-focus-key="duel-${pl.user_id}" onclick="pmInviteDirect(${pl.user_id})">${t("mp_btn_duel")}</button>`;
}

function buildMultiLobbyHTML() {
  if (PM.myRoom) return buildRoomHTML(PM.myRoom);
  const others = PM.online.filter((p) => !p.is_self);
  const sep = isZh() ? "，" : ", ";
  const rooms = PM.rooms.length
    ? PM.rooms
        .map((r) => {
          const full = r.count >= r.max_players;
          const pips = Array.from(
            { length: r.max_players },
            (_, i) => `<i${i < r.count ? ' class="is-on"' : ""}></i>`,
          ).join("");
          return `<div class="list-row">
            <div class="row-copy"><strong>${escapeHtml(r.name)}</strong><span>${t("mp_host_label", { name: escapeHtml(r.host_name), cur: r.count, max: r.max_players })}</span><span class="seat-pips" aria-hidden="true">${pips}</span></div>
            <button type="button" class="btn btn-tint" data-focus-key="join-room-${escapeHtml(r.id)}" onclick="pmJoinRoom('${r.id}')" ${full ? "disabled" : ""}>${full ? t("mp_btn_full") : t("mp_btn_join")}</button>
          </div>`;
        })
        .join("")
    : "";
  const captains = others.length
    ? others
        .map((pl) => {
          const statusText = t(
            pl.status === "idle"
              ? "mp_status_avail"
              : pl.status === "in_match"
                ? "mp_status_sea"
                : "mp_status_room",
          );
          return `<div class="list-row">
            ${captainMedallion("player_avatar", { size: "sm", status: pl.status })}
            <div class="row-copy"><strong>${escapeHtml(pl.username)}</strong><span>${tRank(pl.rank)}${sep}${statusText}</span></div>
            ${buildPlayerActionHTML(pl)}
          </div>`;
        })
        .join("")
    : "";
  return `<div class="lobby">
    <header class="lobby-head">
      <div><h1>${t("mp_hero_title")}</h1><p>${PM.connected ? t("mp_hero_sub") : t("mp_reconnecting")}</p></div>
      <button type="button" class="btn btn-primary btn-lg" data-focus-key="room-host" onclick="openHostRoomModal()" ${!PM.connected ? "disabled" : ""}>${uiIcon("plus")}<span>${t("mp_host_room")}</span></button>
    </header>
    <div class="lobby-cols">
      <section class="tile list-tile">
        <div class="list-head"><h2>${t("mp_open_rooms")}</h2><span class="chip">${t("mp_n_open", { n: PM.rooms.length })}</span></div>
        ${rooms ? `<div class="mp-scroll">${rooms}</div>` : ""}
        <button type="button" class="slot${rooms ? "" : " is-empty"}" data-focus-key="room-host-slot" onclick="openHostRoomModal()" ${!PM.connected ? "disabled" : ""}><span class="socket-mark" aria-hidden="true">${uiIcon("plus")}</span><b>${t("mp_host_room")}</b><span>${t(rooms ? "mp_rooms_foot" : "mp_no_rooms")}</span></button>
      </section>
      <section class="tile list-tile">
        <div class="list-head"><h2>${t("mp_captains_port")}</h2><span class="chip">${t("mp_n_online", { n: PM.online.length })}</span></div>
        ${captains ? `<div class="mp-scroll">${captains}</div>` : ""}
        <div class="slot is-note${captains ? "" : " is-empty"}"><span class="socket-mark" aria-hidden="true">${uiIcon(captains ? "info" : "users")}</span><span>${t(captains ? "mp_cd_foot" : "mp_quiet_harbor")}</span></div>
      </section>
    </div>
  </div>`;
}

function openHostRoomModal() {
  showModal(
    `
    <div class="modal-head">
      <div><p class="stage-eyebrow">${t("mp_host_modal_eyebrow")}</p><h2 class="modal-title">${t("mp_host_modal_title")}</h2></div>
      <button type="button" class="icon-btn" onclick="closeModal()" aria-label="${t("btn_close")}">${uiIcon("close")}</button>
    </div>
    <form class="form-stack" onsubmit="submitHostRoom(event)">
      <div class="field">
        <label for="host-room-name">${t("mp_room_name_lbl")}</label>
        <input id="host-room-name" class="text-input" type="text" maxlength="32" placeholder="${escapeHtml(t("mp_room_name_ph", { name: PM.user?.username || t("captain_fallback") }))}" />
      </div>
      <div class="field">
        <label for="host-room-max">${t("mp_max_caps_lbl")}</label>
        <select id="host-room-max" class="text-input">
          <option value="2">${t("mp_n_caps", { n: 2 })}</option>
          <option value="3">${t("mp_n_caps", { n: 3 })}</option>
          <option value="4">${t("mp_n_caps", { n: 4 })}</option>
          <option value="5" selected>${t("mp_n_caps", { n: 5 })}</option>
        </select>
      </div>
      <div class="modal-footer"><div class="modal-footer-end">
        <button type="button" class="btn btn-flat" onclick="closeModal()">${t("btn_cancel")}</button>
        <button type="submit" class="btn btn-primary">${t("mp_btn_create_room")}</button>
      </div></div>
    </form>
  `,
    { kind: "host_room" },
  );
}

function renderInviteBanners() {
  const root = document.getElementById("invite-banner-root");
  if (!root) return;
  root.innerHTML = PM.incomingInvites
    .map((inv) => {
      const pct = Math.max(
        0,
        Math.min(100, Math.round((inv.expires_in / 45) * 100)),
      );
      const body =
        inv.kind === "room"
          ? t("mp_inv_room_body", {
              name: escapeHtml(inv.sender_name),
              room: escapeHtml(inv.room_name || t("room_fallback")),
            })
          : t("mp_inv_duel_body", { name: escapeHtml(inv.sender_name) });
      return `<div class="invite">
      <span class="invite-ico" aria-hidden="true">${uiIcon("mail")}</span>
      <p>${body}</p>
      <span class="chip">${tSecShort(inv.expires_in)}</span>
      <div class="invite-actions">
        <button type="button" class="btn btn-soft" onclick="pmRespondInvite('${inv.id}', false)">${t("mp_btn_decline")}</button>
        <button type="button" class="btn btn-gold" onclick="pmRespondInvite('${inv.id}', true)">${t("mp_btn_accept")}</button>
      </div>
      <span class="invite-fuse" aria-hidden="true"><i style="width:${pct}%"></i></span>
    </div>`;
    })
    .join("");
}

function buildHistoryPaneHTML() {
  const f = PM.historyFilter || "all";
  const rows = PM.history.filter((r) =>
    f === "all" ? true : f === "solo" ? r.mode === "solo" : r.mode !== "solo",
  );
  const wins = PM.history.filter(
    (r) => r.outcome === "won" || r.outcome === "victory",
  ).length;
  const best = PM.history.reduce(
    (m, r) => Math.max(m, r.score || 0),
    PM.user?.best_score || 0,
  );
  const tone = {
    won: "ok",
    victory: "ok",
    draw: "gold",
    lost: "bad",
    bankrupt: "bad",
  };
  const sep = isZh() ? "，" : ", ";
  const list = rows
    .map((r) => {
      const when = formatRecordDate(r.played_at);
      const others = Array.isArray(r.players)
        ? r.players
            .filter((x) => x.username !== PM.user?.username)
            .map((x) => x.username)
        : [];
      const opp =
        r.mode === "solo"
          ? t("hist_solo_voyage")
          : t("hist_vs", {
              names: tJoin(others) || t("hist_fleet_fallback"),
            });
      return `<div class="record">
        ${gameIcon(r.captain_id || "player_avatar", "art-md")}
        <div class="row-copy">
          <strong>${escapeHtml(opp)}</strong>
          <span>${t("hist_voyages_of", { done: r.rounds_cleared, max: r.max_rounds })}${when ? `${sep}${when}` : ""}</span>
        </div>
        <span class="chip${tone[r.outcome] ? ` chip-${tone[r.outcome]}` : ""}">${t(`out_${r.outcome}`)}</span>
        <div class="record-nums"><span>${uiIcon("star")}${r.score}</span><span>${uiIcon("coin")}${r.gold}</span></div>
        <button type="button" class="icon-btn is-quiet" onclick="pmDeleteRecord(${r.id})" title="${t("hist_del_title")}" aria-label="${t("hist_del_title")}">${uiIcon("trash")}</button>
      </div>`;
    })
    .join("");
  const filter = [
    ["all", "hist_all"],
    ["solo", "hub_tab_solo"],
    ["multi", "hub_tab_multi"],
  ]
    .map(
      ([id, key]) =>
        `<button type="button" class="seg-tab${f === id ? " is-active" : ""}" aria-pressed="${f === id}" onclick="setHistoryFilter('${id}')">${t(key)}</button>`,
    )
    .join("");
  return `<div class="records">
    <header class="lobby-head">
      <h1>${t("menu_record")}</h1>
      <div class="records-sums">
        <div><b>${PM.history.length}</b><span>${t("hist_logged")}</span></div>
        <div><b>${wins}</b><span>${t("hist_wins")}</span></div>
        <div><b>${best}</b><span>${t("hist_best_rep")}</span></div>
      </div>
    </header>
    <section class="tile list-tile">
      <div class="list-head"><div class="seg" role="group" aria-label="${t("menu_record")}">${filter}</div><button type="button" class="btn btn-soft" onclick="confirmClearHistory()" ${PM.history.length ? "" : "disabled"}>${uiIcon("trash")}<span>${t("hist_delete_all")}</span></button></div>
      ${list ? `<div class="record-list">${list}</div>` : ""}
      ${rows.length < 6 ? `<button type="button" class="slot${list ? "" : " is-empty"}" data-focus-key="record-next" onclick="setHubTab('solo')"><span class="socket-mark" aria-hidden="true">${uiIcon(list ? "compass" : "history")}</span><span>${t(list ? "hist_next" : "hist_empty")}</span></button>` : ""}
    </section>
  </div>`;
}

function confirmClearHistory() {
  if (!PM.history.length) return;
  const count = PM.history.length;
  const bodyHtml =
    count === 1
      ? t("hist_clear_one", { user: escapeHtml(PM.user?.username || "") })
      : t("hist_clear_many", {
          n: count,
          user: escapeHtml(PM.user?.username || ""),
        });
  showModal(
    `
    <div class="modal-head">
      <div><p class="stage-eyebrow">${t("menu_record")}</p><h2 class="modal-title">${t("hist_clear_title")}</h2></div>
      <button type="button" class="icon-btn" onclick="closeModal()" aria-label="${t("btn_close")}">${uiIcon("close")}</button>
    </div>
    <p class="modal-body-text">${bodyHtml}</p>
    <div class="modal-footer"><div class="modal-footer-end">
      <button type="button" class="btn btn-flat" onclick="closeModal()">${t("btn_cancel")}</button>
      <button type="button" class="btn btn-danger" onclick="closeModal(); wsSend({type:'history_clear'})">${t("hist_delete_all")}</button>
    </div></div>
  `,
    { kind: "clear_history" },
  );
}

function getSortedMpPlayers() {
  if (!PM.match || !Array.isArray(PM.match.players)) return [];
  const rankStatus = { active: 2, bankrupt: 1, left: 0 };
  return [...PM.match.players].sort((a, b) => {
    const sr = (rankStatus[b.status] || 0) - (rankStatus[a.status] || 0);
    if (sr !== 0) return sr;
    const sc = (b.score || 0) - (a.score || 0);
    if (sc !== 0) return sc;
    return (b.gold || 0) - (a.gold || 0);
  });
}

function buildMpScoreboardHTML() {
  if (!PM.match) return "";
  return `<section class="ledger-section">
    <div class="ledger-title"><h3>${t("mp_fleet_standings")}</h3><button type="button" class="text-link" onclick="showMpStandingsModal()">${t("mp_full_table")}</button></div>
    <div class="crew-list is-full">${getSortedMpPlayers().map(buildCrewChipHTML).join("")}</div>
    ${buildDebtChipHTML()}
  </section>`;
}

function buildMpStandingsRowsHTML() {
  if (!PM.match) return "";
  const zh = isZh();
  const sep = zh ? "，" : ", ";
  return getSortedMpPlayers()
    .map((pl, idx) => {
      const isSelf = pl.user_id === PM.user?.id;
      const cap = tCaptain(
        CAPTAINS.find((c) => c.id === pl.captain_id) || CAPTAINS[0],
      );
      const ship = tShip(
        SHIP_TYPES.find((x) => x.id === pl.ship_id) || SHIP_TYPES[0],
      );
      const statusText =
        pl.status === "left"
          ? t("mp_state_left")
          : pl.status === "bankrupt"
            ? t("mp_state_bankrupt")
            : !pl.connected
              ? t("mp_state_rejoin", {
                  sec: tSecShort(Math.max(0, pl.reconnect_left || 0)),
                })
              : pl.ready
                ? t("mp_state_ready")
                : t("mp_state_deciding");
      const tone =
        pl.status !== "active" ? " chip-bad" : pl.ready ? " chip-ok" : "";
      const rc = pl.relics_count || 0;
      return `<div class="standing${isSelf ? " is-self" : ""}">
        <span class="standing-place">${idx + 1}</span>
        ${captainMedallion(cap.id, { size: "md", ready: pl.status === "active" && pl.ready })}
        <div class="row-copy">
          <strong>${nameHTML(pl.username)}${isSelf ? t("mp_you_tag") : ""}</strong>
          <span>${escapeHtml(ship.name)}${sep}${t("ship_level", { lv: pl.ship_level || 0 })}${sep}${rc === 1 ? t("relic_one") : t("relic_many", { n: rc })}</span>
        </div>
        <span class="chip${tone}">${statusText}</span>
        <div class="record-nums"><span>${uiIcon("star")}${pl.score ?? 0}</span><span>${uiIcon("coin")}${pl.gold ?? 0}</span></div>
      </div>`;
    })
    .join("");
}

function showMpStandingsModal() {
  if (!PM.match) return;
  showModal(
    `
    <div class="modal-head">
      <div><p class="stage-eyebrow">${t("mp_standings_eyebrow", { cur: PM.match.round, max: PM.match.max_rounds })}</p><h2 class="modal-title">${escapeHtml(PM.match.name || matchModeLabel(PM.match.mode))}</h2></div>
      <button type="button" class="icon-btn" onclick="closeModal()" aria-label="${t("btn_close")}">${uiIcon("close")}</button>
    </div>
    <p class="modal-body-text">${t("mp_standings_desc")}</p>
    <div data-mp-live="rows" class="standings">${buildMpStandingsRowsHTML()}</div>
    <div data-mp-live="loans">${buildLoansHTML()}</div>
    <div class="modal-footer">
      <span class="modal-footnote">${t("mp_standings_foot", { ready: PM.match.ready_count, active: PM.match.active_count })}</span>
      <div class="modal-footer-end"><button type="button" class="btn btn-primary" onclick="closeModal()" data-autofocus>${t("btn_close")}</button></div>
    </div>
  `,
    { size: "lg", kind: "mp_standings" },
  );
}

function refreshMpLiveChrome() {
  if (!isMpActive() || !PM.match) return;
  const routeRight = document.querySelector(".folio-route-right");
  if (routeRight && typeof buildMpRouteRightHTML === "function") {
    routeRight.innerHTML = buildMpRouteRightHTML();
  }
  document.querySelectorAll('[data-mp-live="rows"]').forEach((el) => {
    el.innerHTML = buildMpStandingsRowsHTML();
  });
  document.querySelectorAll('[data-mp-live="loans"]').forEach((el) => {
    el.innerHTML = buildLoansHTML();
  });
  updateChatChrome();
}

function renderMpResult(p) {
  const res = PM.mpResult;
  const out = res.your_outcome;
  const outcomeLabel = {
    won: t("res_lbl_won"),
    draw: t("res_lbl_draw"),
    lost: t("res_lbl_lost"),
    bankrupt: t("out_bankrupt"),
    left: t("out_left"),
  };
  const statusLabel = {
    active: t("mp_status_active"),
    bankrupt: t("out_bankrupt"),
    left: t("out_left"),
  };
  const rows = (res.standings || [])
    .map((st) => {
      const isSelf = st.username === PM.user?.username;
      return `<div class="standing${isSelf ? " is-self" : ""}">
        <span class="standing-place">${st.placement}</span>
        <div class="row-copy"><strong>${nameHTML(st.username)}${isSelf ? t("mp_you_tag") : ""}</strong><span>${outcomeLabel[st.outcome] || statusLabel[st.status] || st.status}</span></div>
        <div class="record-nums"><span>${uiIcon("star")}${st.score}</span><span>${uiIcon("coin")}${st.gold}</span></div>
      </div>`;
    })
    .join("");
  const loans = (res.loan_results || [])
    .map(
      (l) =>
        `<p class="loss-reason${l.repaid ? " is-settled" : ""}">${t(
          l.repaid ? "loan_result_paid" : "loan_result_unpaid",
          {
            borrower: escapeHtml(l.borrower_name),
            lender: escapeHtml(l.lender_name),
            gold: tGold(l.amount),
          },
        )}</p>`,
    )
    .join("");
  p.innerHTML = buildResultHTML({
    badge: `${matchModeLabel(res.match?.mode)}${isZh() ? "，" : ", "}${t("xp_awarded", { xp: res.xp_awarded || 0 })}`,
    tone: out === "won" ? "ok" : out === "draw" ? "gold" : "bad",
    title: t(
      ["won", "draw", "lost", "bankrupt", "left"].includes(out)
        ? `res_title_${out}`
        : "mp_match_finished",
    ),
    text: "",
    stats: [],
    extra: `<div class="standings">${rows}</div>${loans}`,
    actions: `<button type="button" class="btn btn-primary btn-lg" onclick="PM.mpResult=null;PM.hubTab='multi';render()">${t("res_back_lobby")}</button>
      <button type="button" class="btn btn-soft btn-lg" onclick="PM.mpResult=null;PM.hubTab='history';wsSend({type:'history_list'});render()">${t("res_match_record")}</button>`,
  });
}
