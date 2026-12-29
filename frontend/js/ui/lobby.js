"use strict";

function formatRecordDate(iso) {
  const at = new Date(iso);
  const pad = (n) => String(n).padStart(2, "0");
  const [y, m, d] = [at.getFullYear(), at.getMonth() + 1, at.getDate()];
  const [hh, mm] = [pad(at.getHours()), pad(at.getMinutes())];
  return isZh()
    ? `${y}年${m}月${d}日 ${hh}时${mm}分`
    : `${y}.${pad(m)}.${pad(d)} ${hh}:${mm}`;
}

function renderAuthScreen(p) {
  const isReg = PM.authMode === "register";
  const errText = PM.authError ? tServerError(PM.authError) : "";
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
  const id = PM.peekCaptain || game.selectedCaptainId;
  return CAPTAINS.find((c) => c.id === id);
}

function peekLoadoutCaptain(id) {
  const open = isUnlocked(CAPTAINS.find((c) => c.id === id));
  PM.peekCaptain = open ? null : id;
  if (open) game.selectedCaptainId = id;
  onLoadoutPicked();
}

function selectLoadoutShip(id) {
  game.selectedShipTypeId = id;
  onLoadoutPicked();
}

function onLoadoutPicked() {
  if (PM.myRoom) pmSetReady(false);
  saveUiState();
  render();
}

function buildSoloBuilderHTML() {
  const shown = getShownCaptain();
  const selShip = SHIP_TYPES.find((s) => s.id === game.selectedShipTypeId);
  const cap = tCaptain(shown);
  const relics = [shown.startRelic, shown.extraRelic]
    .filter(Boolean)
    .map((id) => tRelic(id).name)
    .join(t("list_and"));
  const purse = [
    [uiIcon("coin"), shown.startGold, t("hud_gold")],
    ...RESOURCES.map((r) => [
      gameIcon(r, "art-fill"),
      shown.startInv[r],
      tGood(r),
    ]),
  ]
    .map(
      ([icon, n, label]) =>
        `<div class="purse-item"><span class="purse-ico" aria-hidden="true">${icon}</span><span><b>${n}</b><span>${label}</span></span></div>`,
    )
    .join("");
  const caps = CAPTAINS.map((raw) => {
    const open = isUnlocked(raw);
    const on = raw.id === shown.id;
    const name = tCaptain(raw).name;
    return `<button type="button" aria-pressed="${on}" class="cap-pick${on ? " is-selected" : ""}${open ? "" : " is-locked"}" data-focus-key="pick-cap-${raw.id}" aria-label="${name}${open ? "" : `${sep()}${t("unlocks_at", { rank: raw.unlockRank })}`}" title="${name}" onclick="peekLoadoutCaptain('${raw.id}')">${gameIcon(raw.id, "art-fill")}<span>${open ? uiIcon("check") : `${uiIcon("lock")}${tRank(raw.unlockRank)}`}</span></button>`;
  }).join("");
  const ships = SHIP_TYPES.map((raw) => {
    const x = tShip(raw);
    const open = isUnlocked(raw);
    const on = open && raw.id === selShip.id;
    return `<button type="button" aria-pressed="${on}" class="ship-pick${on ? " is-selected" : ""}${open ? "" : " is-locked"}" data-focus-key="pick-ship-${raw.id}" title="${x.desc}" ${open ? `onclick="selectLoadoutShip('${raw.id}')"` : "disabled"}>${gameIcon(raw.id, "art-fill")}<span class="ship-pick-copy"><strong>${x.name}</strong><span class="ship-pick-state">${on ? `${uiIcon("check")}${t("ship_aboard")}` : open ? t("ship_choose") : `${uiIcon("lock")}${tRank(raw.unlockRank)}`}</span></span></button>`;
  }).join("");

  return `
    <div class="harbor">
      <div class="poster" aria-hidden="true">${gameIcon(shown.id, "art-fill")}</div>
      <div class="harbor-main">
        <h1>${cap.name}</h1>
        <p class="harbor-role">${t("sails_with", { title: cap.title, relic: relics })}</p>
        <p class="harbor-perk">${cap.perk}</p>
        <div class="purse">${purse}</div>
        <h2>${t("solo_captains")}</h2>
        <div class="cap-row" role="group" aria-label="${t("aria_choose_cap")}">${caps}</div>
        <h2>${t("solo_flagship")}</h2>
        <div class="ship-row" role="group" aria-label="${t("aria_choose_ship")}">${ships}</div>
        <p class="ship-line">${tShip(selShip).desc}</p>
      </div>
    </div>
  `;
}

function buildPlayerRowHTML(pl, inviteHTML) {
  let action;
  const cooldown = getCdLeft(pl.user_id);
  if (pl.status !== "idle")
    action = `<span class="chip">${t(pl.status === "in_match" ? "mp_chip_sea" : "mp_chip_seated")}</span>`;
  else if (PM.outgoingInvites.some((i) => i.target_id === pl.user_id))
    action = `<span class="chip chip-gold">${t("mp_chip_invited")}</span>`;
  else action = cooldown ? buildCooldownPill(cooldown) : inviteHTML;
  return `<div class="list-row">
    ${captainMedallion("player_avatar", { size: "sm", status: pl.status })}
    <div class="row-copy"><strong>${nameHTML(pl.username)}</strong><span>${tRank(pl.rank)}${sep()}${t(`mp_status_${pl.status}`)}</span></div>
    ${action}
  </div>`;
}

function openInviteRoomModal() {
  const rows = PM.online
    .filter((pl) => pl.user_id !== PM.user.id)
    .map((pl) =>
      buildPlayerRowHTML(
        pl,
        `<button type="button" class="btn btn-primary" onclick="pmInviteRoom(${pl.user_id})">${t("mp_btn_invite")}</button>`,
      ),
    )
    .join("");
  showModal({
    kind: "invite_room",
    eyebrow: t("mp_mode_room"),
    title: t("mp_btn_invite_cap"),
    body: rows || `<p class="modal-body-text">${t("mp_no_other_caps")}</p>`,
    foot: modalCloseHTML("btn_close", "btn-flat"),
  });
}

function buildCooldownPill(secs) {
  const circ = 44;
  const offset = Math.max(0, 1 - secs / INVITE_COOLDOWN_SECONDS) * circ;
  return `<span class="cd-pill" aria-label="${t("cooldown_aria", { sec: tSeconds(secs) })}"><svg class="cd-ring" viewBox="0 0 18 18"><circle cx="9" cy="9" r="7" fill="none" stroke="rgba(20,54,66,0.16)" stroke-width="2"/><circle cx="9" cy="9" r="7" fill="none" stroke="#d63824" stroke-width="2" stroke-dasharray="${circ}" stroke-dashoffset="${offset.toFixed(1)}" stroke-linecap="round"/></svg>${tSecShort(secs)}</span>`;
}

function buildSeatHTML(m, room) {
  const isSelf = m.user_id === PM.user.id;
  const cap = tCaptain(CAPTAINS.find((c) => c.id === m.captain_id));
  const ship = tShip(SHIP_TYPES.find((x) => x.id === m.ship_id));
  const duel = room.mode === "duel";
  const settled = !duel || m.ready;
  const state = duel
    ? t(m.ready ? "mp_chip_ready" : "mp_chip_preparing")
    : t(m.user_id === room.host_id ? "mp_chip_host" : "mp_chip_aboard");
  const canRemove = room.host_id === PM.user.id && !duel && !isSelf;
  return `<section class="seat tile" data-captain="${cap.id}" aria-label="${escapeHtml(m.username)}">
    ${gameIcon(cap.id, "art-fill seat-art")}
    <div class="seat-copy">
      <b>${nameHTML(m.username)}${isSelf ? t("mp_you_tag") : ""}</b>
      <span class="seat-state${settled ? " is-good" : ""}">${settled ? uiIcon("check") : `<span class="dots" aria-hidden="true"><i></i><i></i><i></i></span>`}${state}</span>
      <span class="seat-cap">${cap.name}</span>
    </div>
    <div class="seat-foot">${gameIcon(ship.id, "art-sm")}<span>${ship.name}</span>${canRemove ? `<button type="button" class="seat-drop" data-focus-key="kick-${m.user_id}" onclick="pmKick(${m.user_id})" title="${t("mp_btn_remove")}" aria-label="${t("mp_btn_remove")} ${escapeHtml(m.username)}">${uiIcon("close")}</button>` : ""}</div>
  </section>`;
}

function buildRoomHTML(room) {
  const amHost = room.host_id === PM.user.id;
  const duel = room.mode === "duel";
  const canInvite = amHost && !duel && room.count < room.max_players;
  const seats = Array.from({ length: room.max_players }, (_, i) => {
    const m = room.members[i];
    if (m) return buildSeatHTML(m, room);
    const inner = `<span class="socket-mark" aria-hidden="true">${uiIcon("plus")}</span><b>${t("mp_open_berth")}</b><span>${t(duel ? "mp_berth_wait" : "mp_berth_any")}</span>`;
    return canInvite
      ? `<button type="button" class="seat is-open" data-focus-key="berth-${i}" onclick="openInviteRoomModal()">${inner}</button>`
      : `<div class="seat is-open">${inner}</div>`;
  }).join("");
  return `<div class="room${duel ? " is-duel" : ""}">
    <header class="lobby-head">
      <div><h1>${duel ? t("mp_duel_lobby") : escapeHtml(tFleetName(room))}</h1><p>${t(duel ? "mp_duel_seated" : "mp_room_seated", { cur: room.count, max: room.max_players })}</p></div>
      ${canInvite ? `<button type="button" class="btn btn-flat btn-lg" data-focus-key="room-invite" onclick="openInviteRoomModal()">${t("mp_btn_invite_cap")}</button>` : ""}
    </header>
    <div class="seats" style="--seats:${room.max_players}">${seats}</div>
  </div>`;
}

function buildRoomTrayHTML(room) {
  const amHost = room.host_id === PM.user.id;
  const duel = room.mode === "duel";
  const { ready } = room.members.find((m) => m.user_id === PM.user.id);
  const last = PM.chatMessages.findLast((m) => m.user_id !== PM.user.id);
  const canStart = room.count >= 2;
  const status = duel
    ? "mp_duel_foot"
    : amHost
      ? canStart
        ? "mp_room_host_ready"
        : "mp_room_host_need"
      : "mp_room_guest_wait";
  const note = last
    ? `<span class="chat-peek">${gameIcon(last.captain_id, "art-sm")}<span class="chat-peek-bubble"><b>${escapeHtml(last.username)}</b><span>${escapeHtml(chatMessageText(last))}</span></span></span>`
    : `<p class="tray-hint">${t(status)}</p>`;
  let main;
  if (duel)
    main = `<button type="button" class="btn ${ready ? "btn-done" : "btn-primary"} btn-lg tray-main" data-focus-key="room-ready" onclick="pmSetReady(${!ready})">${t(ready ? "mp_btn_ready_cancel" : "mp_btn_ready_duel")}</button>`;
  else if (amHost)
    main = `<button type="button" class="btn btn-primary btn-lg tray-main" data-focus-key="room-start" onclick="pmStartRoom()" ${canStart ? "" : "disabled"}><span>${canStart ? t("mp_btn_start_with", { n: room.count }) : t("mp_btn_need_two")}</span>${canStart ? uiIcon("arrowRight") : ""}</button>`;
  else
    main = `<span class="waiting" role="status"><span class="dots" aria-hidden="true"><i></i><i></i><i></i></span><span>${t("mp_wait_host")}</span></span>`;
  return `<div class="tray-in is-room">
    <button type="button" class="btn btn-soft" data-focus-key="room-leave" onclick="pmLeaveRoom()">${t("mp_btn_leave_room")}</button>
    <div class="tray-chat">${note}<button type="button" class="btn btn-soft" data-focus-key="room-chat" onclick="toggleChatDrawer()">${uiIcon("chat")}<span>${t(last ? "chat_reply" : "chat_btn")}</span></button></div>
    <div class="tray-act">${main}</div>
  </div>`;
}

function buildMultiLobbyHTML() {
  if (PM.myRoom) return buildRoomHTML(PM.myRoom);
  const rooms = PM.rooms
    .map((r) => {
      const full = r.count >= r.max_players;
      const pips = Array.from(
        { length: r.max_players },
        (_, i) => `<i${i < r.count ? ' class="is-on"' : ""}></i>`,
      ).join("");
      return `<div class="list-row">
        <div class="row-copy"><strong>${escapeHtml(tFleetName(r))}</strong><span>${t("mp_host_label", { name: escapeHtml(r.host_name), cur: r.count, max: r.max_players })}</span><span class="seat-pips" aria-hidden="true">${pips}</span></div>
        <button type="button" class="btn btn-tint" data-focus-key="join-room-${r.id}" onclick="pmJoinRoom('${r.id}')" ${full ? "disabled" : ""}>${t(full ? "mp_btn_full" : "mp_btn_join")}</button>
      </div>`;
    })
    .join("");
  const captains = PM.online
    .filter((pl) => pl.user_id !== PM.user.id)
    .map((pl) =>
      buildPlayerRowHTML(
        pl,
        `<button type="button" class="btn btn-tint" data-focus-key="duel-${pl.user_id}" onclick="pmInviteDirect(${pl.user_id})">${t("mp_btn_duel")}</button>`,
      ),
    )
    .join("");
  return `<div class="lobby">
    <header class="lobby-head">
      <div><h1>${t("mp_hero_title")}</h1><p>${t(PM.connected ? "mp_hero_sub" : "mp_reconnecting")}</p></div>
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
  const sizes = [2, 3, 4, 5]
    .map(
      (n) =>
        `<option value="${n}"${n === 5 ? " selected" : ""}>${t("mp_n_caps", { n })}</option>`,
    )
    .join("");
  showModal({
    kind: "host_room",
    eyebrow: t("hub_tab_multi"),
    title: t("mp_host_modal_title"),
    onSubmit: "submitHostRoom(event)",
    body: `<div class="field">
      <label for="host-room-name">${t("mp_room_name_lbl")}</label>
      <input id="host-room-name" class="text-input" type="text" maxlength="32" placeholder="${tFleetName({ host_name: PM.user.username })}" />
    </div>
    <div class="field">
      <label for="host-room-max">${t("mp_max_caps_lbl")}</label>
      <select id="host-room-max" class="text-input">${sizes}</select>
    </div>`,
    foot: `<div class="modal-footer-end">
      <button type="button" class="btn btn-flat" onclick="closeModal()">${t("btn_cancel")}</button>
      <button type="submit" class="btn btn-primary">${t("mp_btn_create_room")}</button>
    </div>`,
  });
}

function renderInviteBanners() {
  document.getElementById("invite-banner-root").innerHTML = PM.incomingInvites
    .map((inv) => {
      const pct = Math.round((inv.expires_in / INVITE_EXPIRE_SECONDS) * 100);
      const name = escapeHtml(inv.sender_name);
      const body = inv.room
        ? t("mp_inv_room_body", {
            name,
            room: escapeHtml(tFleetName(inv.room)),
          })
        : t("mp_inv_duel_body", { name });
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

const OUTCOME_TONES = {
  won: "ok",
  victory: "ok",
  draw: "gold",
  lost: "bad",
  bankrupt: "bad",
  left: "bad",
};

function buildHistoryPaneHTML() {
  const f = PM.historyFilter;
  const rows = PM.history.filter(
    (r) => f === "all" || (f === "solo") === (r.mode === "solo"),
  );
  const wins = PM.history.filter((r) =>
    ["won", "victory"].includes(r.outcome),
  ).length;
  const list = rows
    .map((r) => {
      const rivals = r.players
        .map((x) => x.username)
        .filter((name) => name !== PM.user.username);
      const title =
        r.mode === "solo"
          ? t("hist_solo_voyage")
          : t("hist_vs", { names: tJoin(rivals) });
      return `<div class="record">
        ${gameIcon(r.captain_id, "art-md")}
        <div class="row-copy">
          <strong>${escapeHtml(title)}</strong>
          <span>${t("hist_voyages_of", { done: r.rounds_cleared, max: r.max_rounds })}${sep()}${formatRecordDate(r.played_at)}</span>
        </div>
        <span class="chip chip-${OUTCOME_TONES[r.outcome]}">${t(`out_${r.outcome}`)}</span>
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
        <div><b>${PM.user.best_score}</b><span>${t("hist_best_rep")}</span></div>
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
  const n = PM.history.length;
  showModal({
    kind: "clear_history",
    eyebrow: t("menu_record"),
    title: t("hist_clear_title"),
    body: `<p class="modal-body-text">${t(n === 1 ? "hist_clear_one" : "hist_clear_many", { n, user: escapeHtml(PM.user.username) })}</p>`,
    foot: `<div class="modal-footer-end">
      <button type="button" class="btn btn-flat" onclick="closeModal()">${t("btn_cancel")}</button>
      <button type="button" class="btn btn-danger" onclick="pmClearHistory()">${t("hist_delete_all")}</button>
    </div>`,
  });
}

function getSortedMpPlayers() {
  const order = ["active", "bankrupt", "left"];
  return [...PM.match.players].sort(
    (a, b) =>
      order.indexOf(a.status) - order.indexOf(b.status) ||
      b.score - a.score ||
      b.gold - a.gold,
  );
}

function buildMpScoreboardHTML() {
  return `<section class="ledger-section">
    <div class="ledger-title"><h3>${t("mp_fleet_standings")}</h3><button type="button" class="text-link" onclick="showMpStandingsModal()">${t("mp_full_table")}</button></div>
    <div class="crew-list is-full">${getSortedMpPlayers().map(buildCrewChipHTML).join("")}</div>
    ${buildDebtChipHTML()}
  </section>`;
}

function buildMpStandingsRowsHTML() {
  return getSortedMpPlayers()
    .map((pl, idx) => {
      const isSelf = pl.user_id === PM.user.id;
      const active = pl.status === "active";
      const ship = tShip(SHIP_TYPES.find((x) => x.id === pl.ship_id));
      const tone = !active ? " chip-bad" : pl.ready ? " chip-ok" : "";
      const relics = t(pl.relics_count === 1 ? "relic_one" : "relic_many", {
        n: pl.relics_count,
      });
      return `<div class="standing${isSelf ? " is-self" : ""}">
        <span class="standing-place">${idx + 1}</span>
        ${captainMedallion(pl.captain_id, { size: "md", ready: active && pl.ready })}
        <div class="row-copy">
          <strong>${nameHTML(pl.username)}${isSelf ? t("mp_you_tag") : ""}</strong>
          <span>${ship.name}${sep()}${t("ship_level", { lv: pl.ship_level })}${sep()}${relics}</span>
        </div>
        <span class="chip${tone}">${playerStateText(pl)}</span>
        <div class="record-nums"><span>${uiIcon("star")}${pl.score}</span><span>${uiIcon("coin")}${pl.gold}</span></div>
      </div>`;
    })
    .join("");
}

function showMpStandingsModal() {
  const { round, ready_count, active_count } = PM.match;
  showModal({
    kind: "mp_standings",
    size: "lg",
    eyebrow: t("mp_standings_eyebrow", { cur: round, max: MAX_ROUNDS }),
    title: escapeHtml(tFleetName(PM.match)),
    body: `<p class="modal-body-text">${t("mp_standings_desc")}</p>
    <div data-mp-live="rows" class="standings">${buildMpStandingsRowsHTML()}</div>
    <div data-mp-live="loans">${buildLoansHTML()}</div>`,
    foot: `<span class="modal-footnote">${t("mp_standings_foot", { ready: ready_count, active: active_count })}</span>${modalCloseHTML()}`,
  });
}

function refreshMpLiveChrome() {
  if (!isMpActive()) return;
  const live = {
    ".stage-head .crew-strip": buildMpRouteRightHTML,
    '[data-mp-live="rows"]': buildMpStandingsRowsHTML,
    '[data-mp-live="loans"]': buildLoansHTML,
  };
  for (const [selector, build] of Object.entries(live))
    for (const el of document.querySelectorAll(selector))
      el.innerHTML = build();
}

function renderMpResult(p) {
  const res = PM.mpResult;
  const mine = res.standings.find((st) => st.user_id === PM.user.id);
  const rows = res.standings
    .map((st) => {
      const isSelf = st === mine;
      return `<div class="standing${isSelf ? " is-self" : ""}">
        <span class="standing-place">${st.placement}</span>
        <div class="row-copy"><strong>${nameHTML(st.username)}${isSelf ? t("mp_you_tag") : ""}</strong><span>${t(`res_lbl_${st.outcome}`)}</span></div>
        <div class="record-nums"><span>${uiIcon("star")}${st.score}</span><span>${uiIcon("coin")}${st.gold}</span></div>
      </div>`;
    })
    .join("");
  const loans = res.loan_results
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
    icon: mine.captain_id,
    badge: `${t(`mp_mode_${res.mode}`)}${sep()}${t("xp_awarded", { xp: res.xp_awarded })}`,
    tone: OUTCOME_TONES[mine.outcome],
    title: t(`res_title_${mine.outcome}`),
    extra: `<div class="standings">${rows}</div>${loans}`,
    actions: `<button type="button" class="btn btn-primary btn-lg" onclick="setHubTab('multi')">${t("res_back_lobby")}</button>
      <button type="button" class="btn btn-soft btn-lg" onclick="setHubTab('history')">${t("res_match_record")}</button>`,
  });
}
