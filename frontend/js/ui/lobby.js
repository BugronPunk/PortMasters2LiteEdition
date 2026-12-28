"use strict";

function renderAuthScreen(p) {
  const isReg = PM.authMode === "register";
  p.innerHTML = `
    <div class="auth-wrap">
      <section class="auth-shell" aria-labelledby="auth-title">
        <div class="auth-scenic">
          <svg class="auth-chart-svg" viewBox="0 0 560 560" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
  <defs>
    <radialGradient id="ac_glow" cx="68%" cy="66%" r="58%">
<stop offset="0%" stop-color="#D4AF6A" stop-opacity="0.14"/>
<stop offset="55%" stop-color="#3E6B64" stop-opacity="0.06"/>
<stop offset="100%" stop-color="#111C21" stop-opacity="0"/>
    </radialGradient>
    <pattern id="ac_grid" width="40" height="40" patternUnits="userSpaceOnUse">
<path d="M40 0H0v40" fill="none" stroke="#DFC798" stroke-opacity="0.055" stroke-width="0.7"/>
    </pattern>
  </defs>

  <rect width="560" height="560" fill="url(#ac_grid)"/>
  <rect width="560" height="560" fill="url(#ac_glow)"/>

  <rect x="16" y="16" width="528" height="528" fill="none" stroke="#D7BA80" stroke-opacity="0.22" stroke-width="0.8"/>
  <rect x="21" y="21" width="518" height="518" fill="none" stroke="#D7BA80" stroke-opacity="0.12" stroke-width="0.6" stroke-dasharray="2 4"/>

  <g transform="translate(388 378)" fill="none" stroke="#DFC388">

    <g stroke-opacity="0.11" stroke-width="0.7">
<line x1="-420" y1="0" x2="200" y2="0"/>
<line x1="0" y1="-420" x2="0" y2="200"/>
<line x1="-300" y1="-300" x2="180" y2="180"/>
<line x1="180" y1="-180" x2="-300" y2="300"/>
<line x1="-360" y1="-149" x2="180" y2="74"/>
<line x1="-149" y1="-360" x2="74" y2="180"/>
<line x1="-360" y1="149" x2="180" y2="-74"/>
<line x1="149" y1="-360" x2="-74" y2="180"/>
    </g>

    <circle cx="0" cy="0" r="144" stroke-opacity="0.14" stroke-width="0.8"/>
    <circle cx="0" cy="0" r="118" stroke-opacity="0.26" stroke-width="1"/>
    <circle cx="0" cy="0" r="112" stroke-opacity="0.16" stroke-width="0.7" stroke-dasharray="1.5 4.5"/>
    <circle cx="0" cy="0" r="76" stroke-opacity="0.22" stroke-width="0.8"/>
    <circle cx="0" cy="0" r="34" stroke-opacity="0.28" stroke-width="0.8"/>

    <g stroke-opacity="0.34" stroke-width="0.8">
<path d="M0 -123v10M0 113v10M-123 0h10M113 0h10"/>
<path d="M83.4 -83.4l-5 5M-83.4 83.4l5 -5M-83.4 -83.4l5 5M83.4 83.4l-5 -5"/>
<path d="M45.2 -109l-2.3 5.5M109 -45.2l-5.5 2.3M109 45.2l-5.5 -2.3M45.2 109l-2.3 -5.5M-45.2 109l2.3 -5.5M-109 45.2l5.5 -2.3M-109 -45.2l5.5 2.3M-45.2 -109l2.3 5.5"/>
    </g>

    <g fill="#DFC388" fill-opacity="0.12" stroke-opacity="0.36" stroke-width="0.75">
<polygon points="0,-16 56,-56 16,0 0,0"/>
<polygon points="16,0 56,56 0,16 0,0"/>
<polygon points="0,16 -56,56 -16,0 0,0"/>
<polygon points="-16,0 -56,-56 0,-16 0,0"/>
    </g>

    <g stroke-opacity="0.62" stroke-width="0.9">

<polygon points="0,-104 14,-14 0,0" fill="#DFC388" fill-opacity="0.44"/>
<polygon points="0,-104 -14,-14 0,0" fill="#17242A" fill-opacity="0.7"/>

<polygon points="104,0 14,14 0,0" fill="#DFC388" fill-opacity="0.34"/>
<polygon points="104,0 14,-14 0,0" fill="#17242A" fill-opacity="0.7"/>

<polygon points="0,104 -14,14 0,0" fill="#DFC388" fill-opacity="0.34"/>
<polygon points="0,104 14,14 0,0" fill="#17242A" fill-opacity="0.7"/>

<polygon points="-104,0 -14,-14 0,0" fill="#DFC388" fill-opacity="0.34"/>
<polygon points="-104,0 -14,14 0,0" fill="#17242A" fill-opacity="0.7"/>
    </g>

    <circle cx="0" cy="0" r="7.5" fill="#1B2A31" stroke="#DFC388" stroke-opacity="0.75" stroke-width="1.1"/>
    <circle cx="0" cy="0" r="3" fill="#B94B38" stroke="none"/>
  </g>

  <g fill="none">

    <path d="M22 442 C96 424 146 392 184 344 C216 304 268 278 330 264" stroke="#769E92" stroke-opacity="0.18" stroke-width="1"/>
    <path d="M22 456 C104 438 158 404 198 354 C228 316 280 292 342 278" stroke="#769E92" stroke-opacity="0.11" stroke-width="0.8"/>

    <path d="M58 430 Q124 398 164 366 T258 308 T344 252" stroke="#E0BE78" stroke-opacity="0.52" stroke-width="1.35" stroke-dasharray="3.5 5" stroke-linecap="round"/>

    <g stroke="#E0BE78" stroke-width="1.1">
<circle cx="58" cy="430" r="4.2" fill="#17242A"/><circle cx="58" cy="430" r="1.5" fill="#E0BE78" stroke="none"/>
<circle cx="122" cy="396" r="4.2" fill="#17242A"/><circle cx="122" cy="396" r="1.5" fill="#E0BE78" stroke="none"/>
<circle cx="192" cy="348" r="5.2" fill="#B94B38" stroke="#F0D8A4"/><circle cx="192" cy="348" r="1.6" fill="#F6E8C8" stroke="none"/>
<circle cx="268" cy="298" r="4.2" fill="#17242A"/><circle cx="268" cy="298" r="1.5" fill="#E0BE78" stroke="none"/>
<circle cx="344" cy="252" r="4.2" fill="#17242A"/><circle cx="344" cy="252" r="1.5" fill="#E0BE78" stroke="none"/>
    </g>

    <g stroke="#8AA8A8" stroke-opacity="0.16" stroke-width="0.85" stroke-linecap="round">
<path d="M88 476 q8 -3 16 0 q8 3 16 0"/>
<path d="M168 456 q8 -3 16 0 q8 3 16 0"/>
<path d="M236 492 q8 -3 16 0 q8 3 16 0"/>
<path d="M72 346 q7 -2.5 14 0 q7 2.5 14 0"/>
    </g>
  </g>
</svg>
          <div class="auth-scenic-fg">
            <span class="auth-eyebrow">PortMasters · Maritime Ledger</span>
            <h1 id="auth-title">Lords of the <em>Silk Road.</em></h1>
            <p>Carry silk, hemp, and tea across five old ports. Weather the tides and outtrade rival fleets over eight voyages.</p>
          </div>
          <div class="auth-highlights">
            <span class="auth-pill">Solo Voyages</span>
            <span class="auth-pill">2P Duels</span>
            <span class="auth-pill">5P Public Rooms</span>
          </div>
        </div>
        <div class="auth-form-pane">
          <div class="auth-form-head">
            <h2>${isReg ? "Open your captain’s ledger" : "Welcome back aboard"}</h2>
            <p>${isReg ? "Save your Rank, trophies, and full voyage archive." : "Sign in to return to port and inspect your fleet."}</p>
          </div>
          <div class="auth-form-mid">
            <div class="seg-tabs" role="tablist">
              <button type="button" class="seg-tab${!isReg ? " is-active" : ""}" role="tab" aria-selected="${!isReg}" onclick="setAuthMode('login')">Sign in</button>
              <button type="button" class="seg-tab${isReg ? " is-active" : ""}" role="tab" aria-selected="${isReg}" onclick="setAuthMode('register')">Create account</button>
            </div>
            <form class="form-stack" onsubmit="submitAuthForm(event)">
              <div class="field-wrap">
                <label for="auth-username">Username</label>
                <input id="auth-username" class="text-input" type="text" autocomplete="username" minlength="3" maxlength="20" pattern="[A-Za-z0-9_\\-]+" value="${escapeHtml(PM.authDraftUser)}" placeholder="e.g. harbor_fox" required />
              </div>
              <div class="field-wrap">
                <label for="auth-password">Password</label>
                <input id="auth-password" class="text-input" type="password" autocomplete="${isReg ? "new-password" : "current-password"}" minlength="6" maxlength="128" placeholder="${isReg ? "At least 6 characters" : "Enter your password"}" required />
              </div>
              <div id="auth-error" class="auth-error"${PM.authError ? "" : " hidden"}>${escapeHtml(PM.authError)}</div>
              <button type="submit" class="btn btn-primary btn-lg btn-block">${isReg ? "Create account" : "Sign in"}</button>
            </form>
          </div>
          <div class="conn-pill"><span id="auth-conn-dot" class="conn-dot${PM.connected ? " is-on" : ""}"></span><span id="auth-conn-text">${PM.connected ? "Harbor server online" : "Connecting to harbor..."}</span></div>
        </div>
      </section>
    </div>
  `;
}

function buildSoloBuilderHTML() {
  let selCap = CAPTAINS.find((c) => c.id === game.selectedCaptainId);
  if (!selCap || !isCaptainUnlocked(selCap)) {
    selCap = CAPTAINS.find(isCaptainUnlocked) || CAPTAINS[0];
    game.selectedCaptainId = selCap.id;
  }
  let selShip = SHIP_TYPES.find((s) => s.id === game.selectedShipTypeId);
  if (!selShip || !isShipUnlocked(selShip)) {
    selShip = SHIP_TYPES.find(isShipUnlocked) || SHIP_TYPES[0];
    game.selectedShipTypeId = selShip.id;
  }
  const saved = getSaveSummary();
  const captainCards = CAPTAINS.map((c) => {
    const unlocked = isCaptainUnlocked(c);
    const active = unlocked && c.id === selCap.id;
    return `<button type="button" aria-pressed="${active}" class="pick-card${active ? " is-selected" : ""}${!unlocked ? " is-locked" : ""}" data-focus-key="pick-cap-${c.id}" ${unlocked ? `onclick="selectLoadoutCaptain('${c.id}')"` : "disabled"}>
      ${gameIcon(c.id, "art-lg")}
      <span class="pick-copy">
        <span class="pick-name">${c.name}</span>
        <span class="pick-role">${unlocked ? `${c.startGold}g · ${c.title}` : `Rank ${c.unlockRank}`}</span>
      </span>
      ${unlocked ? `<span class="pick-check">${uiIcon("check")}</span>` : uiIcon("lock", "pick-lock-ico")}
    </button>`;
  }).join("");

  const shipCards = SHIP_TYPES.map((s) => {
    const unlocked = isShipUnlocked(s);
    const active = unlocked && s.id === selShip.id;
    return `<button type="button" aria-pressed="${active}" class="pick-card${active ? " is-selected" : ""}${!unlocked ? " is-locked" : ""}" data-focus-key="pick-ship-${s.id}" ${unlocked ? `onclick="selectLoadoutShip('${s.id}')"` : "disabled"}>
      ${gameIcon(s.id, "art-lg")}
      <span class="pick-copy">
        <span class="pick-name">${s.name}</span>
        <span class="pick-role">${unlocked ? s.effectLabel : `Rank ${s.unlockRank}`}</span>
      </span>
      ${unlocked ? `<span class="pick-check">${uiIcon("check")}</span>` : uiIcon("lock", "pick-lock-ico")}
    </button>`;
  }).join("");

  return `
    <div class="solo-rect">
      <div class="solo-roster-col">
        <section class="roster-box card">
          <div class="roster-head"><h2>Choose a captain</h2><span>${CAPTAINS.filter(isCaptainUnlocked).length} of ${CAPTAINS.length} unlocked</span></div>
          <div class="pick-grid-3" role="group" aria-label="Choose captain">${captainCards}</div>
        </section>
        <section class="roster-box card">
          <div class="roster-head"><h2>Choose a ship</h2><span>${SHIP_TYPES.filter(isShipUnlocked).length} of ${SHIP_TYPES.length} unlocked</span></div>
          <div class="pick-grid-2" role="group" aria-label="Choose ship">${shipCards}</div>
        </section>
      </div>
      <aside class="manifest-folio card" aria-label="Departure summary">
        <div class="folio-top">
          <div class="folio-head">
            <span class="section-label">Departure manifest</span>
            <h2>Ready to cast off</h2>
          </div>
          <div class="folio-entry">
            <div class="folio-entry-head">
              ${gameIcon(selCap.id, "art-lg")}
              <div class="folio-entry-copy">
                <strong>${escapeHtml(selCap.name)}</strong>
                <span>${selCap.startGold}g start · ${escapeHtml(selCap.title)}</span>
              </div>
            </div>
            <p>${escapeHtml(selCap.desc)}</p>
          </div>
          <div class="folio-entry">
            <div class="folio-entry-head">
              ${gameIcon(selShip.id, "art-lg")}
              <div class="folio-entry-copy">
                <strong>${escapeHtml(selShip.name)}</strong>
                <span>${escapeHtml(selShip.effectLabel)}</span>
              </div>
            </div>
            <p>${escapeHtml(selShip.desc)}</p>
          </div>
        </div>
        <div class="folio-foot">
          <div class="folio-meta"><span>Survive 8 voyages</span><span>Reputation wins</span></div>
          <button type="button" class="guide-toggle-row${shouldStartGuided() ? " is-on" : ""}" aria-pressed="${shouldStartGuided()}" onclick="toggleHubGuided()">
            <span class="guide-toggle-left">${uiIcon("compass")}<span><strong>Guided First Voyage</strong><small>First Mate highlights each step on Voyage 1</small></span></span>
            <span class="guide-toggle-pill">${shouldStartGuided() ? "On" : "Off"}</span>
          </button>
          <button type="button" class="btn btn-gilt-hero btn-lg btn-block" onclick="launchSelectedRun()"><span>Set sail</span>${uiIcon("arrowRight")}</button>
          ${saved ? `<button type="button" class="btn btn-secondary btn-block" onclick="loadGame()"><span>Resume voyage ${saved.round} · ${saved.money}g</span></button>` : ""}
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
            act = `<span class="chip">${pl.status === "in_match" ? "At sea" : "Seated"}</span>`;
          else if (pending) act = `<span class="chip chip-gilt">Invited</span>`;
          else if (cd > 0) act = buildCooldownPill(cd);
          else
            act = `<button type="button" class="btn btn-primary btn-sm" onclick="pmInviteRoom(${pl.user_id});closeModal()">Invite</button>`;
          const statusText =
            pl.status === "idle"
              ? "Available"
              : pl.status === "in_match"
                ? "At sea"
                : "In room";
          return `<div class="mp-row" style="padding:8px 2px;border-color:var(--rule-dark)"><div class="mp-row-user">${captainMedallion("fleet_commander", { rank: pl.rank, size: "sm", status: pl.status })}<div class="mp-row-left"><strong style="color:var(--chalk-1)">${escapeHtml(pl.username)}</strong><span style="color:var(--chalk-3)">Rank ${pl.rank} · ${statusText}</span></div></div>${act}</div>`;
        })
        .join("")
    : `<p class="modal-body-text">No other captains are currently in port.</p>`;
  showModal(`
    <div class="modal-head">
      <div><p class="stage-eyebrow">Public room</p><h2 class="modal-title">Invite a captain</h2></div>
      <button type="button" class="icon-btn" onclick="closeModal()" aria-label="Close">${uiIcon("close")}</button>
    </div>
    <div>${rows}</div>
    <div class="modal-footer"><div class="modal-footer-end"><button type="button" class="btn btn-secondary" onclick="closeModal()">Close</button></div></div>
  `);
}

function buildCooldownPill(secs) {
  const pct = Math.max(0, Math.min(1, secs / 20));
  const circ = 44;
  const offset = (1 - pct) * circ;
  return `<span class="cd-pill" aria-label="Cooldown ${formatSeconds(secs)}"><svg class="cd-ring" viewBox="0 0 18 18"><circle cx="9" cy="9" r="7" fill="none" stroke="rgba(29,38,41,0.16)" stroke-width="2"/><circle cx="9" cy="9" r="7" fill="none" stroke="#A13B2B" stroke-width="2" stroke-dasharray="${circ}" stroke-dashoffset="${offset.toFixed(1)}" stroke-linecap="round"/></svg>${secs}s</span>`;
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
        const capName =
          CAPTAINS.find((c) => c.id === m.captain_id)?.name || "Captain";
        const shipName =
          SHIP_TYPES.find((s) => s.id === m.ship_id)?.name || "Ship";
        const onlineMatch = PM.online.find((o) => o.user_id === m.user_id);
        const capRank = onlineMatch
          ? onlineMatch.rank
          : m.user_id === PM.user?.id
            ? getRankInfo().rank
            : 1;
        berths.push(`<article class="berth-col card${m.user_id === PM.user?.id ? " is-self" : ""}">
          <div class="berth-top">
            <span class="berth-num">0${i + 1}</span>
            ${m.is_host ? `<span class="chip chip-gilt">${uiIcon("crown")} Host</span>` : m.ready && myRoom.mode === "duel" ? `<span class="chip chip-jade">Ready</span>` : `<span class="chip">Seated</span>`}
          </div>
          <div class="berth-mid">
            ${captainMedallion(m.captain_id || CAPTAINS[0].id, { rank: capRank, size: "lg", ready: myRoom.mode === "duel" && m.ready })}
            <div class="berth-name">${escapeHtml(m.username)}${m.user_id === PM.user?.id ? " (you)" : ""}</div>
            <div class="berth-meta">${escapeHtml(capName)}<br>${escapeHtml(shipName)}</div>
          </div>
          <div class="berth-foot">
            ${
              amHost && myRoom.mode === "room" && m.user_id !== PM.user?.id
                ? `<button type="button" class="btn btn-risk-outline btn-sm" onclick="pmKick(${m.user_id})">Remove</button>`
                : `<span class="chip${myRoom.mode === "duel" && m.ready ? " chip-jade" : ""}">${myRoom.mode === "duel" ? (m.ready ? "Ready to sail" : "Preparing") : "Aboard"}</span>`
            }
          </div>
        </article>`);
      } else {
        const canInv =
          amHost && myRoom.mode === "room" && myRoom.count < myRoom.max_players;
        berths.push(`<div class="berth-col is-vacant">
          <span class="berth-num">0${i + 1}</span>
          ${uiIcon("users")}
          <span>Open berth</span>
          ${canInv ? `<button type="button" class="btn btn-secondary btn-sm" onclick="openInviteRoomModal()">Invite captain</button>` : ""}
        </div>`);
      }
    }
    const canInvFooter =
      amHost && myRoom.mode === "room" && myRoom.count < myRoom.max_players;
    const primaryRoomBtn =
      myRoom.mode === "duel"
        ? `<button type="button" class="btn ${myMember?.ready ? "btn-done" : "btn-primary"}" onclick="wsSend({type:'room_loadout',ready:${!myMember?.ready},captain_id:game.selectedCaptainId||'fleet_commander',ship_id:game.selectedShipTypeId||'merchant_junk'})">${myMember?.ready ? "Ready · Cancel" : "Ready to duel"}</button>`
        : amHost
          ? `<div style="display:flex;gap:8px;align-items:center">${canInvFooter ? `<button type="button" class="btn btn-secondary" onclick="openInviteRoomModal()">Invite</button>` : ""}<button type="button" class="btn btn-brass" onclick="wsSend({type:'room_start'})" ${myRoom.count < 2 ? "disabled" : ""}>${myRoom.count < 2 ? "Need 2 captains" : "Start match"}${uiIcon("arrowRight")}</button></div>`
          : `<span class="chip">Waiting for host</span>`;
    return `<div class="mp-shell in-room">
      <div class="mp-hero-bar slate-card">
        <div class="mp-hero-copy">
          <strong>${myRoom.mode === "duel" ? "2P Duel Lobby" : escapeHtml(myRoom.name)}</strong>
          <span>${myRoom.count} of ${myRoom.max_players} berths seated</span>
        </div>
        <div class="mp-hero-right">
          <span class="harbor-link${PM.connected ? "" : " is-off"}">${PM.connected ? "Connected" : "Reconnecting"}</span>
        </div>
      </div>
      <div class="berth-deck" style="--berths:${myRoom.max_players}">${berths.join("")}</div>
      <footer class="room-footer card">
        <button type="button" class="btn btn-secondary" onclick="wsSend({type:'room_leave'})">Leave room</button>
        <span class="room-footer-status">${myRoom.mode === "duel" ? "Both captains must ready up before departing." : amHost ? (myRoom.count >= 2 ? "Launch when ready, or wait for more captains." : "Invite another captain to open the match.") : "Your host will launch the voyage."}</span>
        ${primaryRoomBtn}
      </footer>
    </div>`;
  }

  const others = PM.online.filter((p) => !p.is_self);
  const leftPane = `<section class="mp-pane card">
    <div class="mp-pane-head">
      <h3>Open rooms</h3>
      <span class="chip chip-gilt">${PM.rooms.length} open</span>
    </div>
    <div class="mp-scroll">
      ${
        PM.rooms.length
          ? PM.rooms
              .map(
                (r) => `<div class="mp-row">
            <div class="mp-row-left">
              <strong>${escapeHtml(r.name)}</strong>
              <span>${seatPips(r.count, r.max_players)} Host: ${escapeHtml(r.host_name)} (${r.count}/${r.max_players})</span>
            </div>
            <button type="button" class="btn btn-primary btn-sm" data-focus-key="join-room-${escapeHtml(r.id)}" onclick="pmJoinRoom('${r.id}')" ${r.count >= r.max_players ? "disabled" : ""}>${r.count >= r.max_players ? "Full" : "Join"}</button>
          </div>`,
              )
              .join("")
          : `<div class="mp-empty">${uiIcon("mapPin")}<span>No public rooms open yet.<br>Host a room for up to 5 captains.</span></div>`
      }
    </div>
    <div class="mp-pane-foot">${uiIcon("info")}<span>Public rooms hold 2 to 5 captains. Hosts can invite or remove seats.</span></div>
  </section>`;

  const rightPane = `<section class="mp-pane card">
    <div class="mp-pane-head">
      <h3>Captains in port</h3>
      <span class="chip chip-jade">${PM.online.length} online</span>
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
                  act = `<span class="chip">${pl.status === "in_match" ? "At sea" : "Seated"}</span>`;
                else if (pending)
                  act = `<span class="chip chip-gilt">Invited</span>`;
                else if (cd > 0) act = buildCooldownPill(cd);
                else
                  act = `<button type="button" class="btn btn-primary btn-sm" data-focus-key="duel-${pl.user_id}" onclick="pmInviteDirect(${pl.user_id})">Duel</button>`;
                const statusText =
                  pl.status === "idle"
                    ? "Available"
                    : pl.status === "in_match"
                      ? "At sea"
                      : "In room";
                return `<div class="mp-row">
              <div class="mp-row-user">
                ${captainMedallion("fleet_commander", { rank: pl.rank, size: "sm", status: pl.status })}
                <div class="mp-row-left">
                  <strong>${escapeHtml(pl.username)}</strong>
                  <span>Rank ${pl.rank} · ${statusText}</span>
                </div>
              </div>
              ${act}
            </div>`;
              })
              .join("")
          : `<div class="mp-empty">${uiIcon("users")}<span>Quiet harbor for now.<br>Invite a friend to sail head to head.</span></div>`
      }
    </div>
    <div class="mp-pane-foot">${uiIcon("mail")}<span>A declined duel or room invite sets a 20s cooldown for that captain.</span></div>
  </section>`;

  return `<div class="mp-shell">
    <div class="mp-hero-bar slate-card">
      <div class="mp-hero-copy">
        <strong>Fleet Harbor</strong>
        <span>Challenge a captain to a 2P duel or open a room for up to five.</span>
      </div>
      <div class="mp-hero-right">
        <span class="harbor-link${PM.connected ? "" : " is-off"}">${PM.connected ? "Connected" : "Reconnecting"}</span>
        <button type="button" class="btn btn-brass" data-focus-key="room-host" onclick="openHostRoomModal()" ${!PM.connected ? "disabled" : ""}>${uiIcon("anchor")}<span>Host room</span></button>
      </div>
    </div>
    <div class="mp-grid">${leftPane}${rightPane}</div>
  </div>`;
}

function openHostRoomModal() {
  showModal(`
    <div class="modal-head">
      <div><p class="stage-eyebrow">Multiplayer</p><h2 class="modal-title">Host a public room</h2></div>
      <button type="button" class="icon-btn" onclick="closeModal()" aria-label="Close">${uiIcon("close")}</button>
    </div>
    <form class="form-stack" onsubmit="submitHostRoom(event)">
      <div class="field-wrap">
        <label for="host-room-name">Room name (optional)</label>
        <input id="host-room-name" class="text-input" type="text" maxlength="32" placeholder="${escapeHtml((PM.user?.username || "Captain") + "'s Fleet")}" />
      </div>
      <div class="field-wrap">
        <label for="host-room-max">Max captains</label>
        <select id="host-room-max" class="text-input">
          <option value="2">2 captains</option>
          <option value="3">3 captains</option>
          <option value="4">4 captains</option>
          <option value="5" selected>5 captains</option>
        </select>
      </div>
      <div class="modal-footer"><div class="modal-footer-end">
        <button type="button" class="btn btn-secondary" onclick="closeModal()">Cancel</button>
        <button type="submit" class="btn btn-primary">Create room</button>
      </div></div>
    </form>
  `);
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
      return `<div class="invite-toast">
      <div class="invite-toast-head">
        <strong>${uiIcon("mail")}<span>${inv.kind === "room" ? "Room invite" : "Duel invite"}</span></strong>
        <span class="chip chip-dark is-gold tnum">${inv.expires_in}s</span>
      </div>
      <p><strong>${escapeHtml(inv.sender_name)}</strong> invited you ${inv.kind === "room" ? `to join <strong>${escapeHtml(inv.room_name || "a room")}</strong>.` : "to a two player duel."}</p>
      <div class="invite-toast-actions">
        <button type="button" class="btn btn-primary btn-sm" onclick="pmRespondInvite('${inv.id}', true)">Accept</button>
        <button type="button" class="btn btn-danger btn-sm" onclick="pmRespondInvite('${inv.id}', false)">Decline</button>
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
    won: "Won",
    victory: "Victory",
    draw: "Draw",
    lost: "Lost",
    bankrupt: "Bankrupt",
    left: "Left",
  };
  return `
    <div class="history-wrap">
      <div class="history-kpi">
        <div class="history-kpi-tile card"><span>Voyages logged</span><strong>${PM.history.length}</strong></div>
        <div class="history-kpi-tile card"><span>Victories</span><strong class="is-pos">${wins}</strong></div>
        <div class="history-kpi-tile card"><span>Best Rep</span><strong class="is-gilt">${best}</strong></div>
      </div>
      <div class="history-toolbar card">
        <div class="seg-tabs">
          <button type="button" class="seg-tab${f === "all" ? " is-active" : ""}" onclick="setHistoryFilter('all')">All</button>
          <button type="button" class="seg-tab${f === "solo" ? " is-active" : ""}" onclick="setHistoryFilter('solo')">Solo</button>
          <button type="button" class="seg-tab${f === "multi" ? " is-active" : ""}" onclick="setHistoryFilter('multi')">Multiplayer</button>
        </div>
        <button type="button" class="btn btn-risk-outline btn-sm" onclick="confirmClearHistory()" ${PM.history.length ? "" : "disabled"}>${uiIcon("trash")}<span>Delete all</span></button>
      </div>
      <div class="history-list-shell card">
        ${
          rows.length
            ? rows
                .map((r) => {
                  const when = r.played_at
                    ? r.played_at
                        .replace("T", " ")
                        .replace(/-/g, ".")
                        .slice(0, 16)
                    : "";
                  const opp =
                    r.mode !== "solo" && Array.isArray(r.players)
                      ? `vs ${
                          r.players
                            .filter((x) => x.username !== PM.user?.username)
                            .map((x) => x.username)
                            .join(", ") || "Fleet"
                        }`
                      : "Solo voyage";
                  return `<div class="history-card">
                ${gameIcon(r.captain_id || "fleet_commander", "art-md")}
                <div class="history-meta">
                  <div class="history-top">
                    <span class="chip ${outcomeTone[r.outcome] || ""}">${outcomeText[r.outcome] || r.outcome}</span>
                    <span>${r.mode === "solo" ? "Solo" : matchModeLabel(r.mode)}</span>
                  </div>
                  <div class="history-sub">${escapeHtml(opp)} · ${r.rounds_cleared}/${r.max_rounds} voyages · ${when}</div>
                </div>
                <div class="history-score"><strong>${r.score} Rep</strong><span>${r.gold}g</span></div>
                <button type="button" class="btn-icon-del" onclick="pmDeleteRecord(${r.id})" title="Delete record" aria-label="Delete match record">${uiIcon("trash")}</button>
              </div>`;
                })
                .join("")
            : `<div class="mp-empty">${uiIcon("history")}<span>No voyages recorded yet.<br>Finish a solo or multiplayer run to fill your archive.</span></div>`
        }
      </div>
    </div>
  `;
}

function confirmClearHistory() {
  if (!PM.history.length) return;
  const count = PM.history.length;
  const recordText =
    count === 1
      ? "your <strong>1</strong> recorded match"
      : `all <strong>${count}</strong> recorded solo and multiplayer matches`;
  showModal(`
    <div class="modal-head">
      <div><p class="stage-eyebrow">Match archive</p><h2 class="modal-title">Delete all match records?</h2></div>
      <button type="button" class="icon-btn" onclick="closeModal()" aria-label="Close">${uiIcon("close")}</button>
    </div>
    <p class="modal-body-text">This permanently deletes ${recordText} for <strong>${escapeHtml(PM.user?.username || "")}</strong>.</p>
    <div class="modal-footer"><div class="modal-footer-end">
      <button type="button" class="btn btn-secondary" onclick="closeModal()">Cancel</button>
      <button type="button" class="btn btn-danger" onclick="closeModal(); wsSend({type:'history_clear'})">Delete all</button>
    </div></div>
  `);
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
  return `
    <div class="mp-board-wrap">
      <div class="rail-heading">
        <h3>Fleet standings</h3>
        <button type="button" class="rail-term-btn" onclick="showMpStandingsModal()">Full table</button>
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
                ? "Left"
                : pl.status === "bankrupt"
                  ? "Bankrupt"
                  : !pl.connected
                    ? `Rejoining ${reconnectLeft}s`
                    : pl.ready
                      ? "Ready"
                      : "Playing";
            const goldVal = Number.isFinite(pl.gold) ? pl.gold : 0;
            const repVal = Number.isFinite(pl.score) ? pl.score : 0;
            return `<button type="button" class="mp-player${isSelf ? " is-self" : ""}${pl.ready && pl.status === "active" ? " is-ready" : ""}${pl.status !== "active" ? " is-out" : ""}" onclick="showMpStandingsModal()" title="${escapeHtml(pl.username)}: ${goldVal}g Gold, ${repVal} Reputation, Hull Lv ${pl.ship_level || 0} (${stateLabel})">
            <span class="mp-player-name"><span class="mp-rank-num">#${idx + 1}</span><span class="mp-dot ${dotCls}"></span><span class="mp-uname">${escapeHtml(pl.username)}</span></span>
            <span class="mp-player-metrics"><span class="mp-metric-gold">${goldVal}g</span><span class="mp-metric-rep">${repVal}R</span></span>
          </button>`;
          })
          .join("")}
      </div>
    </div>
  `;
}

function buildMpStandingsRowsHTML() {
  if (!PM.match) return "";
  const ordered = getSortedMpPlayers();
  return ordered
    .map((pl, idx) => {
      const isSelf = pl.user_id === PM.user?.id;
      const cap = CAPTAINS.find((c) => c.id === pl.captain_id) || CAPTAINS[0];
      const ship = SHIP_TYPES.find((s) => s.id === pl.ship_id) || SHIP_TYPES[0];
      const statusText =
        pl.status === "left"
          ? "Left"
          : pl.status === "bankrupt"
            ? "Bankrupt"
            : !pl.connected
              ? `Rejoining (${Math.max(0, pl.reconnect_left || 0)}s)`
              : pl.ready
                ? "Ready"
                : "Deciding";
      const statusTone =
        pl.status !== "active"
          ? "chip-danger"
          : pl.ready
            ? "chip-jade"
            : "chip-dark";
      return `<div class="mp-live-row${isSelf ? " is-self" : ""}">
        <span class="mp-live-place">#${idx + 1}</span>
        ${captainMedallion(cap.id, { size: "sm", ready: pl.status === "active" && pl.ready })}
        <div class="mp-live-who">
          <strong>${escapeHtml(pl.username)}${isSelf ? " (you)" : ""}</strong>
          <span>${escapeHtml(cap.name)} · ${escapeHtml(ship.name)} Lv ${pl.ship_level || 0} · ${pl.relics_count || 0} ${pl.relics_count === 1 ? "Relic" : "Relics"}</span>
        </div>
        <div class="mp-live-nums">
          <span class="mp-live-gold">${pl.gold ?? 0}g</span>
          <span class="mp-live-rep">${pl.score ?? 0} Rep</span>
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
      <div><p class="stage-eyebrow">Voyage ${PM.match.round} of ${PM.match.max_rounds} · Live standings</p><h2 class="modal-title">${escapeHtml(PM.match.name || matchModeLabel(PM.match.mode))}</h2></div>
      <button type="button" class="icon-btn" onclick="closeModal()" aria-label="Close">${uiIcon("close")}</button>
    </div>
    <p class="modal-body-text">Standings update live as captains trade. Highest <strong>Reputation</strong> wins (with <strong>Gold</strong> breaking ties).</p>
    <div id="mp-standings-live" class="mp-live-list">${buildMpStandingsRowsHTML()}</div>
    <div class="modal-footer">
      <span class="modal-footnote">${PM.match.ready_count} of ${PM.match.active_count} active captains ready for next step</span>
      <div class="modal-footer-end"><button type="button" class="btn btn-primary" onclick="closeModal()" data-autofocus>Close</button></div>
    </div>
  `,
    { size: "lg" },
  );
}

function refreshMpLiveChrome() {
  if (!isMpActive() || !PM.match) return;
  const routeRight = document.querySelector(".folio-route-right");
  if (routeRight && typeof buildMpRouteRightHTML === "function") {
    routeRight.innerHTML = buildMpRouteRightHTML();
  }
  const liveBox = document.getElementById("mp-standings-live");
  if (liveBox) {
    liveBox.innerHTML = buildMpStandingsRowsHTML();
  }
}

function renderMpResult(p) {
  const res = PM.mpResult;
  const standings = res.standings || [];
  const out = res.your_outcome;
  const titleMap = {
    won: "Victory!",
    draw: "It's a draw!",
    lost: "Match complete",
    bankrupt: "Fleet bankrupt",
    left: "Match left",
  };
  const outcomeLabel = {
    won: "Winner",
    draw: "Draw",
    lost: "Runner up",
    bankrupt: "Bankrupt",
    left: "Left",
  };
  const statusLabel = {
    active: "Active",
    bankrupt: "Bankrupt",
    left: "Left",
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
        <span class="chip ${out === "won" ? "chip-pos" : out === "draw" ? "chip-gilt" : "chip-danger"}">${matchModeLabel(res.match?.mode)} · +${res.xp_awarded || 0} XP</span>
        <h1 class="stage-title">${titleMap[out] || "Match finished"}</h1>
        <div class="result-standings">
          ${standings
            .map(
              (st) => `<div class="mp-row">
            <div class="mp-row-left">
              <strong>#${st.placement} ${escapeHtml(st.username)}${st.username === PM.user?.username ? " (you)" : ""}</strong>
              <span>${outcomeLabel[st.outcome] || statusLabel[st.status] || st.status} · ${st.gold}g</span>
            </div>
            <strong class="tnum">${st.score} Rep</strong>
          </div>`,
            )
            .join("")}
        </div>
        <div class="result-actions">
          <button type="button" class="btn btn-primary btn-lg" onclick="PM.mpResult=null;PM.hubTab='multi';render()">Back to lobby</button>
          <button type="button" class="btn btn-secondary btn-lg" onclick="PM.mpResult=null;PM.hubTab='history';wsSend({type:'history_list'});render()">Match archive</button>
        </div>
      </section>
    </div>
  `;
}
