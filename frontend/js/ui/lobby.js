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
  const zh = isZh();
  const errText = PM.authErrorMsg
    ? PM.authErrorMsg.localKey
      ? t(PM.authErrorMsg.localKey)
      : tServerError(PM.authErrorMsg)
    : PM.authError;
  PM.authError = errText;
  p.innerHTML = `
    <div class="auth-wrap">
      <section class="auth-shell" aria-labelledby="auth-title">
        <div class="auth-scenic">
          <svg class="auth-chart-svg" viewBox="0 0 560 560" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
  <defs>
    <radialGradient id="ac_glow" cx="68%" cy="66%" r="58%">
<stop offset="0%" stop-color="#35ab92" stop-opacity="0.16"/>
<stop offset="55%" stop-color="#dda944" stop-opacity="0.06"/>
<stop offset="100%" stop-color="#e9f3ef" stop-opacity="0"/>
    </radialGradient>
    <pattern id="ac_grid" width="40" height="40" patternUnits="userSpaceOnUse">
<path d="M40 0H0v40" fill="none" stroke="#1c8c76" stroke-opacity="0.07" stroke-width="0.7"/>
    </pattern>
  </defs>

  <rect width="560" height="560" fill="url(#ac_grid)"/>
  <rect width="560" height="560" fill="url(#ac_glow)"/>

  <rect x="16" y="16" width="528" height="528" fill="none" stroke="#1c8c76" stroke-opacity="0.2" stroke-width="0.8"/>
  <rect x="21" y="21" width="518" height="518" fill="none" stroke="#1c8c76" stroke-opacity="0.1" stroke-width="0.6" stroke-dasharray="2 4"/>

  <g transform="translate(388 378)" fill="none" stroke="#1c8c76">

    <g stroke-opacity="0.1" stroke-width="0.7">
<line x1="-420" y1="0" x2="200" y2="0"/>
<line x1="0" y1="-420" x2="0" y2="200"/>
<line x1="-300" y1="-300" x2="180" y2="180"/>
<line x1="180" y1="-180" x2="-300" y2="300"/>
<line x1="-360" y1="-149" x2="180" y2="74"/>
<line x1="-149" y1="-360" x2="74" y2="180"/>
<line x1="-360" y1="149" x2="180" y2="-74"/>
<line x1="149" y1="-360" x2="-74" y2="180"/>
    </g>

    <circle cx="0" cy="0" r="144" stroke-opacity="0.12" stroke-width="0.8"/>
    <circle cx="0" cy="0" r="118" stroke-opacity="0.24" stroke-width="1"/>
    <circle cx="0" cy="0" r="112" stroke-opacity="0.14" stroke-width="0.7" stroke-dasharray="1.5 4.5"/>
    <circle cx="0" cy="0" r="76" stroke-opacity="0.2" stroke-width="0.8"/>
    <circle cx="0" cy="0" r="34" stroke-opacity="0.26" stroke-width="0.8"/>

    <g stroke-opacity="0.3" stroke-width="0.8">
<path d="M0 -123v10M0 113v10M-123 0h10M113 0h10"/>
<path d="M83.4 -83.4l-5 5M-83.4 83.4l5 -5M-83.4 -83.4l5 5M83.4 83.4l-5 -5"/>
<path d="M45.2 -109l-2.3 5.5M109 -45.2l-5.5 2.3M109 45.2l-5.5 -2.3M45.2 109l-2.3 -5.5M-45.2 109l2.3 -5.5M-109 45.2l5.5 -2.3M-109 -45.2l5.5 2.3M-45.2 -109l2.3 5.5"/>
    </g>

    <g fill="#1c8c76" fill-opacity="0.09" stroke-opacity="0.3" stroke-width="0.75">
<polygon points="0,-16 56,-56 16,0 0,0"/>
<polygon points="16,0 56,56 0,16 0,0"/>
<polygon points="0,16 -56,56 -16,0 0,0"/>
<polygon points="-16,0 -56,-56 0,-16 0,0"/>
    </g>

    <g stroke-opacity="0.44" stroke-width="0.9">

<polygon points="0,-104 14,-14 0,0" fill="#1c8c76" fill-opacity="0.34"/>
<polygon points="0,-104 -14,-14 0,0" fill="#fffdf7" fill-opacity="0.86"/>

<polygon points="104,0 14,14 0,0" fill="#1c8c76" fill-opacity="0.26"/>
<polygon points="104,0 14,-14 0,0" fill="#fffdf7" fill-opacity="0.86"/>

<polygon points="0,104 -14,14 0,0" fill="#1c8c76" fill-opacity="0.26"/>
<polygon points="0,104 14,14 0,0" fill="#fffdf7" fill-opacity="0.86"/>

<polygon points="-104,0 -14,-14 0,0" fill="#1c8c76" fill-opacity="0.26"/>
<polygon points="-104,0 -14,14 0,0" fill="#fffdf7" fill-opacity="0.86"/>
    </g>

    <circle cx="0" cy="0" r="7.5" fill="#fbfaf4" stroke="#1c8c76" stroke-opacity="0.6" stroke-width="1.1"/>
    <circle cx="0" cy="0" r="3" fill="#c24b3e" stroke="none"/>
  </g>
</svg>
          <div class="auth-scenic-fg">
            <span class="auth-eyebrow">${t("auth_eyebrow")}</span>
            <h1 id="auth-title">${t("auth_h1_pre")}<em>${t("auth_h1_em")}</em></h1>
            <p>${t("auth_desc")}</p>
          </div>
          <div class="auth-highlights">
            <span class="auth-pill">${t("auth_pill_solo")}</span>
            <span class="auth-pill">${t("auth_pill_duel")}</span>
            <span class="auth-pill">${t("auth_pill_rooms")}</span>
          </div>
        </div>
        <div class="auth-form-pane">
          <div class="auth-form-top-row">
            <div class="auth-form-head">
              <h2>${t(isReg ? "auth_reg_title" : "auth_login_title")}</h2>
              <p>${t(isReg ? "auth_reg_sub" : "auth_login_sub")}</p>
            </div>
            <div class="auth-lang-switch" role="group" aria-label="${t("auth_lang_aria")}">
              <button type="button" class="auth-lang-btn${!zh ? " is-active" : ""}" aria-pressed="${!zh}" onclick="setLang('en', true)">${t("auth_lang_en")}</button>
              <button type="button" class="auth-lang-btn${zh ? " is-active" : ""}" aria-pressed="${zh}" onclick="setLang('zh', true)">${t("auth_lang_zh")}</button>
            </div>
          </div>
          <div class="auth-form-mid">
            <div class="seg-tabs" role="tablist">
              <button type="button" class="seg-tab${!isReg ? " is-active" : ""}" role="tab" aria-selected="${!isReg}" onclick="setAuthMode('login')">${t("auth_tab_login")}</button>
              <button type="button" class="seg-tab${isReg ? " is-active" : ""}" role="tab" aria-selected="${isReg}" onclick="setAuthMode('register')">${t("auth_tab_reg")}</button>
            </div>
            <form class="form-stack" novalidate onsubmit="submitAuthForm(event)">
              <div class="field-wrap">
                <label for="auth-username">${t("auth_user_lbl")}</label>
                <input id="auth-username" class="text-input" type="text" autocomplete="username" minlength="3" maxlength="20" value="${escapeHtml(PM.authDraftUser)}" placeholder="${t("auth_user_ph")}" required />
              </div>
              <div class="field-wrap">
                <label for="auth-password">${t("auth_pw_lbl")}</label>
                <input id="auth-password" class="text-input" type="password" autocomplete="${isReg ? "new-password" : "current-password"}" minlength="6" maxlength="128" placeholder="${t(isReg ? "auth_pw_ph_reg" : "auth_pw_ph_login")}" required />
              </div>
              <div id="auth-error" class="auth-error"${errText ? "" : " hidden"}>${escapeHtml(errText)}</div>
              <button type="submit" class="btn btn-primary btn-lg btn-block">${t(isReg ? "auth_tab_reg" : "auth_tab_login")}</button>
            </form>
          </div>
          <div class="conn-pill"><span id="auth-conn-dot" class="conn-dot${PM.connected ? " is-on" : ""}"></span><span id="auth-conn-text">${t(PM.connected ? "auth_conn_on" : "auth_conn_wait")}</span></div>
        </div>
      </section>
    </div>
  `;
}

function buildSoloBuilderHTML() {
  let selCapRaw = CAPTAINS.find((c) => c.id === game.selectedCaptainId);
  if (!selCapRaw || !isCaptainUnlocked(selCapRaw)) {
    selCapRaw = CAPTAINS.find(isCaptainUnlocked) || CAPTAINS[0];
    game.selectedCaptainId = selCapRaw.id;
  }
  let selShipRaw = SHIP_TYPES.find((s) => s.id === game.selectedShipTypeId);
  if (!selShipRaw || !isShipUnlocked(selShipRaw)) {
    selShipRaw = SHIP_TYPES.find(isShipUnlocked) || SHIP_TYPES[0];
    game.selectedShipTypeId = selShipRaw.id;
  }
  const selCap = tCaptain(selCapRaw);
  const selShip = tShip(selShipRaw);
  const saved = getSaveSummary();
  const captainCards = CAPTAINS.map((raw) => {
    const c = tCaptain(raw);
    const unlocked = isCaptainUnlocked(raw);
    const active = unlocked && raw.id === selCapRaw.id;
    return `<button type="button" aria-pressed="${active}" class="pick-card${active ? " is-selected" : ""}${!unlocked ? " is-locked" : ""}" data-focus-key="pick-cap-${raw.id}" ${unlocked ? `onclick="selectLoadoutCaptain('${raw.id}')"` : "disabled"}>
      ${gameIcon(raw.id, "art-lg")}
      <span class="pick-copy">
        <span class="pick-name">${c.name}</span>
        <span class="pick-role">${unlocked ? `${tGold(raw.startGold)} · ${c.title}` : tRank(raw.unlockRank)}</span>
      </span>
      ${unlocked ? `<span class="pick-check">${uiIcon("check")}</span>` : uiIcon("lock", "pick-lock-ico")}
    </button>`;
  }).join("");

  const shipCards = SHIP_TYPES.map((raw) => {
    const s = tShip(raw);
    const unlocked = isShipUnlocked(raw);
    const active = unlocked && raw.id === selShipRaw.id;
    return `<button type="button" aria-pressed="${active}" class="pick-card${active ? " is-selected" : ""}${!unlocked ? " is-locked" : ""}" data-focus-key="pick-ship-${raw.id}" ${unlocked ? `onclick="selectLoadoutShip('${raw.id}')"` : "disabled"}>
      ${gameIcon(raw.id, "art-lg")}
      <span class="pick-copy">
        <span class="pick-name">${s.name}</span>
        <span class="pick-role">${unlocked ? s.effectLabel : tRank(raw.unlockRank)}</span>
      </span>
      ${unlocked ? `<span class="pick-check">${uiIcon("check")}</span>` : uiIcon("lock", "pick-lock-ico")}
    </button>`;
  }).join("");

  return `
    <div class="solo-rect">
      <div class="solo-roster-col">
        <section class="roster-box card">
          <div class="roster-head"><h2>${t("solo_choose_cap")}</h2><span>${t("solo_unlocked_of", { n: CAPTAINS.filter(isCaptainUnlocked).length, total: CAPTAINS.length })}</span></div>
          <div class="pick-grid-3" role="group" aria-label="${t("aria_choose_cap")}">${captainCards}</div>
        </section>
        <section class="roster-box card">
          <div class="roster-head"><h2>${t("solo_choose_ship")}</h2><span>${t("solo_unlocked_of", { n: SHIP_TYPES.filter(isShipUnlocked).length, total: SHIP_TYPES.length })}</span></div>
          <div class="pick-grid-2" role="group" aria-label="${t("aria_choose_ship")}">${shipCards}</div>
        </section>
      </div>
      <aside class="manifest-folio card" aria-label="${t("aria_dep_summary")}">
        <div class="folio-top">
          <div class="folio-head">
            <span class="section-label">${t("solo_manifest_lbl")}</span>
            <h2>${t("solo_ready_title")}</h2>
          </div>
          <div class="folio-entry">
            <div class="folio-entry-head">
              ${gameIcon(selCapRaw.id, "art-lg")}
              <div class="folio-entry-copy">
                <strong>${escapeHtml(selCap.name)}</strong>
                <span>${t("solo_cap_start", { gold: tGold(selCapRaw.startGold), title: escapeHtml(selCap.title) })}</span>
              </div>
            </div>
            <p>${escapeHtml(selCap.desc)}</p>
          </div>
          <div class="folio-entry">
            <div class="folio-entry-head">
              ${gameIcon(selShipRaw.id, "art-lg")}
              <div class="folio-entry-copy">
                <strong>${escapeHtml(selShip.name)}</strong>
                <span>${escapeHtml(selShip.effectLabel)}</span>
              </div>
            </div>
            <p>${escapeHtml(selShip.desc)}</p>
          </div>
        </div>
        <div class="folio-foot">
          <div class="folio-meta"><span>${t("solo_meta_survive")}</span><span>${t("solo_meta_rep")}</span></div>
          <button type="button" class="guide-toggle-row${shouldStartGuided() ? " is-on" : ""}" aria-pressed="${shouldStartGuided()}" onclick="toggleHubGuided()">
            <span class="guide-toggle-left">${uiIcon("compass")}<span><strong>${t("solo_guided_title")}</strong><small>${t("solo_guided_sub")}</small></span></span>
            <span class="guide-toggle-pill">${shouldStartGuided() ? t("solo_on") : t("solo_off")}</span>
          </button>
          <button type="button" class="btn btn-gilt-hero btn-lg btn-block" onclick="launchSelectedRun()"><span>${t("solo_set_sail")}</span>${uiIcon("arrowRight")}</button>
          ${saved ? `<button type="button" class="btn btn-secondary btn-block" onclick="loadGame()"><span>${t("solo_resume", { round: saved.round, gold: tGold(saved.money) })}</span></button>` : ""}
        </div>
      </aside>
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
            act = `<span class="chip chip-gilt">${t("mp_chip_invited")}</span>`;
          else if (cd > 0) act = buildCooldownPill(cd);
          else
            act = `<button type="button" class="btn btn-primary btn-sm" onclick="pmInviteRoom(${pl.user_id});closeModal()">${t("mp_btn_invite")}</button>`;
          const statusText =
            pl.status === "idle"
              ? t("mp_status_avail")
              : pl.status === "in_match"
                ? t("mp_status_sea")
                : t("mp_status_room");
          return `<div class="mp-row" style="padding:8px 2px;border-color:var(--rule-dark)"><div class="mp-row-user">${captainMedallion("player_avatar", { rank: pl.rank, size: "sm", status: pl.status })}<div class="mp-row-left"><strong style="color:var(--chalk-1)">${escapeHtml(pl.username)}</strong><span style="color:var(--chalk-3)">${tRank(pl.rank)} · ${statusText}</span></div></div>${act}</div>`;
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
    <div class="modal-footer"><div class="modal-footer-end"><button type="button" class="btn btn-secondary" onclick="closeModal()">${t("btn_close")}</button></div></div>
  `,
    { kind: "invite_room" },
  );
}

function buildCooldownPill(secs) {
  const pct = Math.max(0, Math.min(1, secs / 20));
  const circ = 44;
  const offset = (1 - pct) * circ;
  return `<span class="cd-pill" aria-label="${t("cooldown_aria", { sec: tSeconds(secs) })}"><svg class="cd-ring" viewBox="0 0 18 18"><circle cx="9" cy="9" r="7" fill="none" stroke="rgba(29,38,41,0.16)" stroke-width="2"/><circle cx="9" cy="9" r="7" fill="none" stroke="#A13B2B" stroke-width="2" stroke-dasharray="${circ}" stroke-dashoffset="${offset.toFixed(1)}" stroke-linecap="round"/></svg>${tSecShort(secs)}</span>`;
}

function buildMultiLobbyHTML() {
  const myRoom = PM.myRoom;
  const amHost = myRoom && myRoom.host_id === PM.user?.id;
  const myMember =
    myRoom && myRoom.members.find((m) => m.user_id === PM.user?.id);
  const seatPips = (cur, max) =>
    `<span class="seat-pips" aria-hidden="true">${Array.from({ length: max }, (_, i) => `<span class="seat-pip${i < cur ? " is-on" : ""}"></span>`).join("")}</span>`;

  if (myRoom) {
    const berths = [];
    for (let i = 0; i < myRoom.max_players; i++) {
      const m = myRoom.members[i];
      if (m) {
        const capRaw = CAPTAINS.find((c) => c.id === m.captain_id);
        const shipRaw = SHIP_TYPES.find((s) => s.id === m.ship_id);
        const capName = capRaw ? tCaptain(capRaw).name : t("captain_fallback");
        const shipName = shipRaw ? tShip(shipRaw).name : t("ship_fallback");
        const onlineMatch = PM.online.find((o) => o.user_id === m.user_id);
        const capRank = onlineMatch
          ? onlineMatch.rank
          : m.user_id === PM.user?.id
            ? getRankInfo().rank
            : 1;
        berths.push(`<article class="berth-col card${m.user_id === PM.user?.id ? " is-self" : ""}">
          <div class="berth-top">
            <span class="berth-num">0${i + 1}</span>
            ${m.is_host ? `<span class="chip chip-gilt">${uiIcon("crown")} ${t("mp_chip_host")}</span>` : m.ready && myRoom.mode === "duel" ? `<span class="chip chip-jade">${t("mp_chip_ready")}</span>` : `<span class="chip">${t("mp_chip_seated")}</span>`}
          </div>
          <div class="berth-mid">
            ${captainMedallion(m.captain_id || CAPTAINS[0].id, { rank: capRank, size: "lg", ready: myRoom.mode === "duel" && m.ready })}
            <div class="berth-name">${escapeHtml(m.username)}${m.user_id === PM.user?.id ? t("mp_you_tag") : ""}</div>
            <div class="berth-meta">${escapeHtml(capName)}<br>${escapeHtml(shipName)}</div>
          </div>
          <div class="berth-foot">
            ${
              amHost && myRoom.mode === "room" && m.user_id !== PM.user?.id
                ? `<button type="button" class="btn btn-risk-outline btn-sm" onclick="pmKick(${m.user_id})">${t("mp_btn_remove")}</button>`
                : `<span class="chip${myRoom.mode === "duel" && m.ready ? " chip-jade" : ""}">${myRoom.mode === "duel" ? (m.ready ? t("mp_chip_ready_sail") : t("mp_chip_preparing")) : t("mp_chip_aboard")}</span>`
            }
          </div>
        </article>`);
      } else {
        const canInv =
          amHost && myRoom.mode === "room" && myRoom.count < myRoom.max_players;
        berths.push(`<div class="berth-col is-vacant">
          <span class="berth-num">0${i + 1}</span>
          ${uiIcon("users")}
          <span>${t("mp_open_berth")}</span>
          ${canInv ? `<button type="button" class="btn btn-secondary btn-sm" onclick="openInviteRoomModal()">${t("mp_btn_invite_cap")}</button>` : ""}
        </div>`);
      }
    }
    const canInvFooter =
      amHost && myRoom.mode === "room" && myRoom.count < myRoom.max_players;
    const primaryRoomBtn =
      myRoom.mode === "duel"
        ? `<button type="button" class="btn ${myMember?.ready ? "btn-done" : "btn-primary"}" onclick="wsSend({type:'room_loadout',ready:${!myMember?.ready},captain_id:game.selectedCaptainId||'fleet_commander',ship_id:game.selectedShipTypeId||'merchant_junk'})">${myMember?.ready ? t("mp_btn_ready_cancel") : t("mp_btn_ready_duel")}</button>`
        : amHost
          ? `<div style="display:flex;gap:8px;align-items:center">${canInvFooter ? `<button type="button" class="btn btn-secondary" onclick="openInviteRoomModal()">${t("mp_btn_invite")}</button>` : ""}<button type="button" class="btn btn-brass" onclick="wsSend({type:'room_start'})" ${myRoom.count < 2 ? "disabled" : ""}>${myRoom.count < 2 ? t("mp_btn_need_two") : t("mp_btn_start_match")}${uiIcon("arrowRight")}</button></div>`
          : `<span class="chip">${t("mp_wait_host")}</span>`;
    const chatUnread = PM.chatUnread || 0;
    const chatBadgeTxt = chatUnread > 99 ? "99+" : String(chatUnread);
    return `<div class="mp-shell in-room">
      <div class="mp-hero-bar slate-card">
        <div class="mp-hero-copy">
          <strong>${myRoom.mode === "duel" ? t("mp_duel_lobby") : escapeHtml(myRoom.name)}</strong>
          <span>${t("mp_berths_seated", { cur: myRoom.count, max: myRoom.max_players })}</span>
        </div>
        <div class="mp-hero-right">
          <button type="button" class="btn btn-secondary btn-sm mp-room-chat-btn" onclick="toggleChatDrawer()">${uiIcon("chat")}<span>${t("chat_btn")}</span><span class="chat-inline-badge"${chatUnread > 0 ? "" : " hidden"}>${chatBadgeTxt}</span></button>
          <span class="harbor-link${PM.connected ? "" : " is-off"}">${t(PM.connected ? "mp_connected" : "mp_reconnecting")}</span>
        </div>
      </div>
      <div class="berth-deck" style="--berths:${myRoom.max_players}">${berths.join("")}</div>
      <footer class="room-footer card">
        <button type="button" class="btn btn-secondary" onclick="wsSend({type:'room_leave'})">${t("mp_btn_leave_room")}</button>
        <span class="room-footer-status">${myRoom.mode === "duel" ? t("mp_duel_foot") : amHost ? (myRoom.count >= 2 ? t("mp_room_host_ready") : t("mp_room_host_need")) : t("mp_room_guest_wait")}</span>
        ${primaryRoomBtn}
      </footer>
    </div>`;
  }

  const others = PM.online.filter((p) => !p.is_self);
  const leftPane = `<section class="mp-pane card">
    <div class="mp-pane-head">
      <h3>${t("mp_open_rooms")}</h3>
      <span class="chip chip-gilt">${t("mp_n_open", { n: PM.rooms.length })}</span>
    </div>
    <div class="mp-scroll">
      ${
        PM.rooms.length
          ? PM.rooms
              .map(
                (r) => `<div class="mp-row">
            <div class="mp-row-left">
              <strong>${escapeHtml(r.name)}</strong>
              <span>${seatPips(r.count, r.max_players)} ${t("mp_host_label", { name: escapeHtml(r.host_name), cur: r.count, max: r.max_players })}</span>
            </div>
            <button type="button" class="btn btn-primary btn-sm" data-focus-key="join-room-${escapeHtml(r.id)}" onclick="pmJoinRoom('${r.id}')" ${r.count >= r.max_players ? "disabled" : ""}>${r.count >= r.max_players ? t("mp_btn_full") : t("mp_btn_join")}</button>
          </div>`,
              )
              .join("")
          : `<div class="mp-empty">${uiIcon("mapPin")}<span>${t("mp_no_rooms")}</span></div>`
      }
    </div>
    <div class="mp-pane-foot">${uiIcon("info")}<span>${t("mp_rooms_foot")}</span></div>
  </section>`;

  const rightPane = `<section class="mp-pane card">
    <div class="mp-pane-head">
      <h3>${t("mp_captains_port")}</h3>
      <span class="chip chip-jade">${t("mp_n_online", { n: PM.online.length })}</span>
    </div>
    <div class="mp-scroll">
      ${
        others.length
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
                  act = `<span class="chip chip-gilt">${t("mp_chip_invited")}</span>`;
                else if (cd > 0) act = buildCooldownPill(cd);
                else
                  act = `<button type="button" class="btn btn-primary btn-sm" data-focus-key="duel-${pl.user_id}" onclick="pmInviteDirect(${pl.user_id})">${t("mp_btn_duel")}</button>`;
                const statusText =
                  pl.status === "idle"
                    ? t("mp_status_avail")
                    : pl.status === "in_match"
                      ? t("mp_status_sea")
                      : t("mp_status_room");
                return `<div class="mp-row">
              <div class="mp-row-user">
                ${captainMedallion("player_avatar", { rank: pl.rank, size: "sm", status: pl.status })}
                <div class="mp-row-left">
                  <strong>${escapeHtml(pl.username)}</strong>
                  <span>${tRank(pl.rank)} · ${statusText}</span>
                </div>
              </div>
              ${act}
            </div>`;
              })
              .join("")
          : `<div class="mp-empty">${uiIcon("users")}<span>${t("mp_quiet_harbor")}</span></div>`
      }
    </div>
    <div class="mp-pane-foot">${uiIcon("mail")}<span>${t("mp_cd_foot")}</span></div>
  </section>`;

  return `<div class="mp-shell">
    <div class="mp-hero-bar slate-card">
      <div class="mp-hero-copy">
        <strong>${t("mp_hero_title")}</strong>
        <span>${t("mp_hero_sub")}</span>
      </div>
      <div class="mp-hero-right">
        <span class="harbor-link${PM.connected ? "" : " is-off"}">${t(PM.connected ? "mp_connected" : "mp_reconnecting")}</span>
        <button type="button" class="btn btn-brass" data-focus-key="room-host" onclick="openHostRoomModal()" ${!PM.connected ? "disabled" : ""}>${uiIcon("anchor")}<span>${t("mp_host_room")}</span></button>
      </div>
    </div>
    <div class="mp-grid">${leftPane}${rightPane}</div>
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
      <div class="field-wrap">
        <label for="host-room-name">${t("mp_room_name_lbl")}</label>
        <input id="host-room-name" class="text-input" type="text" maxlength="32" placeholder="${escapeHtml(t("mp_room_name_ph", { name: PM.user?.username || t("captain_fallback") }))}" />
      </div>
      <div class="field-wrap">
        <label for="host-room-max">${t("mp_max_caps_lbl")}</label>
        <select id="host-room-max" class="text-input">
          <option value="2">${t("mp_n_caps", { n: 2 })}</option>
          <option value="3">${t("mp_n_caps", { n: 3 })}</option>
          <option value="4">${t("mp_n_caps", { n: 4 })}</option>
          <option value="5" selected>${t("mp_n_caps", { n: 5 })}</option>
        </select>
      </div>
      <div class="modal-footer"><div class="modal-footer-end">
        <button type="button" class="btn btn-secondary" onclick="closeModal()">${t("btn_cancel")}</button>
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
  if (!PM.incomingInvites.length) {
    root.innerHTML = "";
    return;
  }
  root.innerHTML = PM.incomingInvites
    .map((inv) => {
      const pct = Math.max(
        0,
        Math.min(100, Math.round((inv.expires_in / 45) * 100)),
      );
      const bodyHtml =
        inv.kind === "room"
          ? t("mp_inv_room_body", {
              name: escapeHtml(inv.sender_name),
              room: escapeHtml(inv.room_name || t("room_fallback")),
            })
          : t("mp_inv_duel_body", { name: escapeHtml(inv.sender_name) });
      return `<div class="invite-toast">
      <div class="invite-toast-head">
        <strong>${uiIcon("mail")}<span>${t(inv.kind === "room" ? "mp_inv_room" : "mp_inv_duel")}</span></strong>
        <span class="chip chip-dark is-gold tnum">${tSecShort(inv.expires_in)}</span>
      </div>
      <p>${bodyHtml}</p>
      <div class="invite-toast-actions">
        <button type="button" class="btn btn-primary btn-sm" onclick="pmRespondInvite('${inv.id}', true)">${t("mp_btn_accept")}</button>
        <button type="button" class="btn btn-danger btn-sm" onclick="pmRespondInvite('${inv.id}', false)">${t("mp_btn_decline")}</button>
      </div>
      <div class="invite-fuse" aria-hidden="true"><div class="invite-fuse-bar" style="width:${pct}%"></div></div>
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
  const outcomeTone = {
    won: "chip-pos",
    victory: "chip-pos",
    draw: "chip-gilt",
    lost: "chip-danger",
    bankrupt: "chip-danger",
    left: "",
  };
  const outcomeText = {
    won: t("out_won"),
    victory: t("out_victory"),
    draw: t("out_draw"),
    lost: t("out_lost"),
    bankrupt: t("out_bankrupt"),
    left: t("out_left"),
  };
  return `
    <div class="history-wrap">
      <div class="history-kpi">
        <div class="history-kpi-tile card"><span>${t("hist_logged")}</span><strong>${PM.history.length}</strong></div>
        <div class="history-kpi-tile card"><span>${t("hist_wins")}</span><strong class="is-pos">${wins}</strong></div>
        <div class="history-kpi-tile card"><span>${t("hist_best_rep")}</span><strong class="is-gilt">${best}</strong></div>
      </div>
      <div class="history-toolbar card">
        <div class="seg-tabs">
          <button type="button" class="seg-tab${f === "all" ? " is-active" : ""}" onclick="setHistoryFilter('all')">${t("hist_all")}</button>
          <button type="button" class="seg-tab${f === "solo" ? " is-active" : ""}" onclick="setHistoryFilter('solo')">${t("hub_tab_solo")}</button>
          <button type="button" class="seg-tab${f === "multi" ? " is-active" : ""}" onclick="setHistoryFilter('multi')">${t("hub_tab_multi")}</button>
        </div>
        <button type="button" class="btn btn-risk-outline btn-sm" onclick="confirmClearHistory()" ${PM.history.length ? "" : "disabled"}>${uiIcon("trash")}<span>${t("hist_delete_all")}</span></button>
      </div>
      <div class="history-list-shell card">
        ${
          rows.length
            ? rows
                .map((r) => {
                  const when = formatRecordDate(r.played_at);
                  const opp =
                    r.mode !== "solo" && Array.isArray(r.players)
                      ? t("hist_vs", {
                          names:
                            tJoin(
                              r.players
                                .filter((x) => x.username !== PM.user?.username)
                                .map((x) => x.username),
                            ) || t("hist_fleet_fallback"),
                        })
                      : t("hist_solo_voyage");
                  return `<div class="history-card">
                ${gameIcon(r.captain_id || "player_avatar", "art-md")}
                <div class="history-meta">
                  <div class="history-top">
                    <span class="chip ${outcomeTone[r.outcome] || ""}">${outcomeText[r.outcome] || r.outcome}</span>
                    <span>${r.mode === "solo" ? t("hub_tab_solo") : matchModeLabel(r.mode)}</span>
                  </div>
                  <div class="history-sub">${escapeHtml(opp)} · ${t("hist_voyages_of", { done: r.rounds_cleared, max: r.max_rounds })}${when ? ` · ${when}` : ""}</div>
                </div>
                <div class="history-score"><strong>${tRep(r.score)}</strong><span>${tGold(r.gold)}</span></div>
                <button type="button" class="btn-icon-del" onclick="pmDeleteRecord(${r.id})" title="${t("hist_del_title")}" aria-label="${t("hist_del_title")}">${uiIcon("trash")}</button>
              </div>`;
                })
                .join("")
            : `<div class="mp-empty">${uiIcon("history")}<span>${t("hist_empty")}</span></div>`
        }
      </div>
    </div>
  `;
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
      <button type="button" class="btn btn-secondary" onclick="closeModal()">${t("btn_cancel")}</button>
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
  const ordered = getSortedMpPlayers();
  const zh = isZh();
  return `
    <div class="mp-board-wrap">
      <div class="rail-heading">
        <h3>${t("mp_fleet_standings")}</h3>
        <button type="button" class="rail-term-btn" onclick="showMpStandingsModal()">${t("mp_full_table")}</button>
      </div>
      <div class="mp-board">
        ${ordered
          .map((pl, idx) => {
            const isSelf = pl.user_id === PM.user?.id;
            const dotCls =
              pl.status !== "active"
                ? "is-out"
                : !pl.connected
                  ? "is-disc"
                  : pl.ready
                    ? "is-ready"
                    : "";
            const reconnectLeft = Number.isFinite(pl.reconnect_left)
              ? Math.max(0, pl.reconnect_left)
              : 0;
            const stateLabel =
              pl.status === "left"
                ? t("mp_state_left")
                : pl.status === "bankrupt"
                  ? t("mp_state_bankrupt")
                  : !pl.connected
                    ? t("mp_state_rejoin", { sec: tSecShort(reconnectLeft) })
                    : pl.ready
                      ? t("mp_state_ready")
                      : t("mp_state_deciding");
            const goldVal = Number.isFinite(pl.gold) ? pl.gold : 0;
            const repVal = Number.isFinite(pl.score) ? pl.score : 0;
            const tip = t("mp_player_tip", {
              name: pl.username,
              gold: tGold(goldVal),
              rep: tRep(repVal),
              lv: tLevel(pl.ship_level || 0),
              state: stateLabel,
            });
            return `<button type="button" class="mp-player${isSelf ? " is-self" : ""}${pl.ready && pl.status === "active" ? " is-ready" : ""}${pl.status !== "active" ? " is-out" : ""}" onclick="showMpStandingsModal()" title="${escapeHtml(tip)}">
            <span class="mp-player-name"><span class="mp-rank-num">${zh ? `第${idx + 1}` : `#${idx + 1}`}</span><span class="mp-dot ${dotCls}"></span><span class="mp-uname">${escapeHtml(pl.username)}</span></span>
            <span class="mp-player-metrics"><span class="mp-metric-gold">${tGold(goldVal)}</span><span class="mp-metric-rep">${tRep(repVal)}</span></span>
          </button>`;
          })
          .join("")}
      </div>
      ${buildDebtChipHTML()}
    </div>
  `;
}

function buildMpStandingsRowsHTML() {
  if (!PM.match) return "";
  const ordered = getSortedMpPlayers();
  const zh = isZh();
  return ordered
    .map((pl, idx) => {
      const isSelf = pl.user_id === PM.user?.id;
      const cap = tCaptain(
        CAPTAINS.find((c) => c.id === pl.captain_id) || CAPTAINS[0],
      );
      const ship = tShip(
        SHIP_TYPES.find((s) => s.id === pl.ship_id) || SHIP_TYPES[0],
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
      const statusTone =
        pl.status !== "active"
          ? "chip-danger"
          : pl.ready
            ? "chip-jade"
            : "chip-dark";
      const rc = pl.relics_count || 0;
      const relicLabel = rc === 1 ? t("relic_one") : t("relic_many", { n: rc });
      const shipPart = zh
        ? `${escapeHtml(ship.name)}${tLevel(pl.ship_level || 0)}`
        : `${escapeHtml(ship.name)} ${tLevel(pl.ship_level || 0)}`;
      return `<div class="mp-live-row${isSelf ? " is-self" : ""}">
        <span class="mp-live-place">${zh ? `第${idx + 1}名` : `#${idx + 1}`}</span>
        ${captainMedallion(cap.id, { size: "sm", ready: pl.status === "active" && pl.ready })}
        <div class="mp-live-who">
          <strong>${escapeHtml(pl.username)}${isSelf ? t("mp_you_tag") : ""}</strong>
          <span>${escapeHtml(cap.name)} · ${shipPart} · ${relicLabel}</span>
        </div>
        <div class="mp-live-nums">
          <span class="mp-live-gold">${tGold(pl.gold ?? 0)}</span>
          <span class="mp-live-rep">${tRep(pl.score ?? 0)}</span>
        </div>
        <span class="chip ${statusTone}">${statusText}</span>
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
    <div data-mp-live="rows" class="mp-live-list">${buildMpStandingsRowsHTML()}</div>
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
  const standings = res.standings || [];
  const out = res.your_outcome;
  const zh = isZh();
  const titleMap = {
    won: t("res_title_won"),
    draw: t("res_title_draw"),
    lost: t("res_title_lost"),
    bankrupt: t("res_title_bankrupt"),
    left: t("res_title_left"),
  };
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
  const iconKey =
    out === "won"
      ? "first_win"
      : out === "bankrupt"
        ? "bankrupt"
        : "tycoon_300";
  p.innerHTML = `
    <div class="result-wrap">
      <section class="result-card card">
        ${gameIcon(iconKey, "art-2xl")}
        <span class="chip ${out === "won" ? "chip-pos" : out === "draw" ? "chip-gilt" : "chip-danger"}">${matchModeLabel(res.match?.mode)} · ${t("xp_awarded", { xp: res.xp_awarded || 0 })}</span>
        <h1 class="stage-title">${titleMap[out] || t("mp_match_finished")}</h1>
        <div class="result-standings">
          ${standings
            .map(
              (st) => `<div class="mp-row">
            <div class="mp-row-left">
              <strong>${zh ? `第${st.placement}名` : `#${st.placement}`} ${escapeHtml(st.username)}${st.username === PM.user?.username ? t("mp_you_tag") : ""}</strong>
              <span>${outcomeLabel[st.outcome] || statusLabel[st.status] || st.status} · ${tGold(st.gold)}</span>
            </div>
            <strong class="tnum">${tRep(st.score)}</strong>
          </div>`,
            )
            .join("")}
        </div>
        ${(res.loan_results || [])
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
          .join("")}
        <div class="result-actions">
          <button type="button" class="btn btn-primary btn-lg" onclick="PM.mpResult=null;PM.hubTab='multi';render()">${t("res_back_lobby")}</button>
          <button type="button" class="btn btn-secondary btn-lg" onclick="PM.mpResult=null;PM.hubTab='history';wsSend({type:'history_list'});render()">${t("res_match_record")}</button>
        </div>
      </section>
    </div>
  `;
}
