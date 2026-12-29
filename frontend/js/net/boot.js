"use strict";

const MODAL_OPENERS = {
  codex: showCodex,
  glossary: showGlossaryModal,
  tips: showTips,
  tutorial: showTutorial,
  achievements: showAchievementsModal,
  clear_history: confirmClearHistory,
  host_room: openHostRoomModal,
  invite_room: openInviteRoomModal,
  mp_standings: showMpStandingsModal,
  leave: confirmLeave,
  new_voyage: confirmNewVoyage,
  tip: showTipModal,
  upgrades: showUpgradesModal,
  log: showLogModal,
  rumor: showRumorBoard,
  order_detail: showOrderDetailModal,
  review_dock: reviewDock,
  review_loans: reviewLoans,
};
const MODAL_PHASES = {
  rumor: ["cargo"],
  order_detail: ["orders"],
  review_dock: ["orders", "maintenance"],
  review_loans: ["shipyard"],
};

function canReopenModal(kind) {
  if (kind in MODAL_PHASES)
    return MODAL_PHASES[kind].includes(game.phase) && !PM.mpWaiting;
  if (kind === "tip") return getStageIndex() >= 0;
  if (["leave", "upgrades", "log"].includes(kind)) return !isSoloMode();
  if (kind === "mp_standings") return isMpActive();
  if (kind === "invite_room") return !!PM.myRoom;
  if (kind === "host_room") return isHubShown() && !PM.myRoom;
  if (kind === "new_voyage") return isHubShown() && !!getSaveSummary();
  return kind in MODAL_OPENERS;
}

function stepIndex(key, current, count) {
  if (key === "Home") return 0;
  if (key === "End") return count - 1;
  if (["ArrowRight", "ArrowDown"].includes(key)) return (current + 1) % count;
  if (["ArrowLeft", "ArrowUp"].includes(key))
    return (current - 1 + count) % count;
  return -1;
}

function moveRadio(key, radio) {
  const radios = [
    ...radio.closest('[role="radiogroup"]').querySelectorAll('[role="radio"]'),
  ];
  const next = radios[stepIndex(key, radios.indexOf(radio), radios.length)];
  if (!next) return false;
  const { focusKey } = next.dataset;
  next.click();
  document
    .querySelector(`[data-focus-key="${focusKey}"]`)
    .focus({ preventScroll: true });
  return true;
}

function handleMenuKey(key) {
  if (key === "Tab") closeOverflowMenu();
  if (key === "Escape") {
    closeOverflowMenu(true);
    return true;
  }
  if (!["ArrowDown", "ArrowUp", "Home", "End"].includes(key)) return false;
  const items = getVisibleMenuItems();
  const current = items.indexOf(document.activeElement);
  items[stepIndex(key, current, items.length)].focus({ preventScroll: true });
  return true;
}

function keepFocusInside(overlay, backwards) {
  const items = getFocusable(overlay);
  const first = items[0];
  const last = items[items.length - 1];
  const active = document.activeElement;
  if (backwards && active === first) last.focus();
  else if (!overlay.contains(active) || (!backwards && active === last))
    first.focus();
  else return false;
  return true;
}

function closeTopOverlay() {
  if (isModalOpen()) closeModal();
  else if (isChatOpen()) closeChatDrawer();
  else if (isDrawerOpen()) closeShipDrawer();
  else return false;
  return true;
}

function runShortcut(key) {
  if (!PM.authed) return false;
  if (key === "s") {
    saveGame();
    return true;
  }
  if (isModalOpen() || isChatOpen() || isDrawerOpen() || isSoloMode())
    return false;
  if (key === "n") nextPhase();
  else confirmLeave();
  return true;
}

function handleKey(e) {
  const overlay = document.querySelector(
    ".modal-card, .chat-drawer, .ship-drawer",
  );
  const target = e.target instanceof Element ? e.target : null;
  const inField = !!target?.matches("input, textarea, select");
  const radio = target?.closest('[role="radio"]');
  const shortcut = e.key.toLowerCase();
  if (e.ctrlKey && ["s", "n", "r"].includes(shortcut)) {
    return (!inField || shortcut === "s") && runShortcut(shortcut);
  }
  if (e.key === "F1") {
    if (PM.authed) showCodex("flow");
    return PM.authed;
  }
  if (e.ctrlKey || e.metaKey || e.altKey) return false;
  if (isMenuOpen()) return handleMenuKey(e.key);
  if (e.key === "Escape") return closeTopOverlay();
  if (e.key === "Tab") return !!overlay && keepFocusInside(overlay, e.shiftKey);
  if (radio && !overlay) return moveRadio(e.key, radio);
  const tourButton = {
    ArrowLeft: "[data-tour-back]",
    ArrowRight: "[data-tour-next]",
  }[e.key];
  const button = tourButton && document.querySelector(tourButton);
  if (!button) return false;
  button.click();
  return true;
}

function highlightHold(card) {
  for (const slot of document.querySelectorAll(".hold-slot"))
    slot.classList.remove("is-hl", "is-hl-warn");
  if (!card) return;
  const cls = card.classList.contains("order-card") ? "is-hl" : "is-hl-warn";
  for (const good of card.dataset.goods.split(","))
    document
      .querySelector(`.hold-slot[data-good="${good}"]`)
      ?.classList.add(cls);
}

document.addEventListener("keydown", (e) => {
  if (handleKey(e)) e.preventDefault();
});
document.addEventListener("mouseover", (e) =>
  highlightHold(e.target.closest(".slot-card[data-goods]")),
);
document.addEventListener("click", (e) => {
  if (isMenuOpen() && !e.target.closest(".menu-wrap")) closeOverflowMenu();
});

hydrateStaticIcons();
hydrateStaticLang();
loadAuthUiState();
render();
connectWS();
