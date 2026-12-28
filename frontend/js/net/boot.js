"use strict";

function showWelcome() {
  hydrateStaticIcons();
  hydrateStaticLang();
  if (typeof loadAuthUiState === "function") loadAuthUiState();
  game.phase = 0;
  log("welcome", {});
  render();
  connectWS();
}

document.addEventListener("keydown", (e) => {
  const radioEl =
    e.target && e.target.closest ? e.target.closest('[role="radio"]') : null;
  if (
    radioEl &&
    ["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "Home", "End"].includes(
      e.key,
    )
  ) {
    const group = radioEl.closest('[role="radiogroup"]');
    const radios = group
      ? [...group.querySelectorAll('[role="radio"]')].filter(
          (el) => !el.disabled,
        )
      : [];
    if (radios.length) {
      e.preventDefault();
      const cur = radios.indexOf(radioEl);
      let next = cur;
      if (e.key === "ArrowRight" || e.key === "ArrowDown")
        next = (cur + 1) % radios.length;
      else if (e.key === "ArrowLeft" || e.key === "ArrowUp")
        next = (cur - 1 + radios.length) % radios.length;
      else if (e.key === "Home") next = 0;
      else if (e.key === "End") next = radios.length - 1;
      const key = radios[next].dataset.focusKey;
      radios[next].click();
      if (key) {
        requestAnimationFrame(() => {
          const el = document.querySelector(`[data-focus-key="${key}"]`);
          if (el) el.focus({ preventScroll: true });
        });
      }
      return;
    }
  }
  const menuEl = document.getElementById("overflow-menu");
  const menuOpen = !!(menuEl && menuEl.classList.contains("is-open"));
  if (menuOpen) {
    if (e.key === "Escape") {
      e.preventDefault();
      closeOverflowMenu(true);
      return;
    }
    if (e.key === "Tab") {
      closeOverflowMenu();
    }
    if (["ArrowDown", "ArrowUp", "Home", "End"].includes(e.key)) {
      const items = getVisibleMenuItems();
      if (items.length) {
        e.preventDefault();
        const cur = items.indexOf(document.activeElement);
        let next = cur;
        if (e.key === "ArrowDown") next = (cur + 1) % items.length;
        else if (e.key === "ArrowUp")
          next = (cur - 1 + items.length) % items.length;
        else if (e.key === "Home") next = 0;
        else if (e.key === "End") next = items.length - 1;
        items[next].focus({ preventScroll: true });
        return;
      }
    }
  }
  if (e.key === "Tab") {
    const openModal = document.querySelector(".modal-card");
    const openChat = document.querySelector(".chat-drawer");
    const openDrawer = document.querySelector(".ship-drawer");
    const trapRoot = openModal || openChat || openDrawer;
    if (trapRoot) {
      const focusables = getFocusable(trapRoot);
      if (focusables.length) {
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
          return;
        }
        if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
          return;
        }
        if (!trapRoot.contains(document.activeElement)) {
          e.preventDefault();
          first.focus();
          return;
        }
      }
    }
  }
  if (e.key === "Escape") {
    if (typeof isChatOpen === "function" && isChatOpen()) {
      closeChatDrawer();
      return;
    }
    if (isDrawerOpen()) {
      closeShipDrawer();
      return;
    }
    const modalRoot = document.getElementById("modal-root");
    if (modalRoot && modalRoot.innerHTML.trim()) {
      closeModal();
      return;
    }
  }
  const modalRootEl = document.getElementById("modal-root");
  const modalOpen = !!(modalRootEl && modalRootEl.innerHTML.trim());
  const inField = !!(
    e.target &&
    e.target.closest &&
    e.target.closest("input, textarea, select")
  );
  const tourCard = modalOpen
    ? document.querySelector("#modal-root .modal-card.modal-tour")
    : null;
  if (tourCard && !inField && !e.ctrlKey && !e.metaKey && !e.altKey) {
    const cur = Number(tourCard.dataset.tourStep);
    const total = Number(tourCard.dataset.tourTotal);
    if (e.key === "ArrowRight" && cur < total - 1) {
      e.preventDefault();
      showTutorial(cur + 1);
      return;
    }
    if (e.key === "ArrowLeft" && cur > 0) {
      e.preventDefault();
      showTutorial(cur - 1);
      return;
    }
  }
  if (e.ctrlKey && e.key.toLowerCase() === "s") {
    e.preventDefault();
    if (PM.authed) handleSaveClick();
  } else if (e.ctrlKey && e.key.toLowerCase() === "n") {
    if (inField) return;
    e.preventDefault();
    if (
      PM.authed &&
      !modalOpen &&
      !isDrawerOpen() &&
      !(typeof isChatOpen === "function" && isChatOpen()) &&
      ([1, "worker_mgmt", 2, 3, 4].includes(game.phase) ||
        (game.phase === "event" && !!game.eventOutcome))
    )
      nextPhase();
  } else if (e.ctrlKey && e.key.toLowerCase() === "r") {
    if (inField) return;
    e.preventDefault();
    if (
      PM.authed &&
      !modalOpen &&
      !isDrawerOpen() &&
      !(typeof isChatOpen === "function" && isChatOpen())
    )
      confirmRestart();
  } else if (e.key === "F1") {
    e.preventDefault();
    showInstructions();
  }
});

document.addEventListener("mouseover", (ev) => {
  const card =
    ev.target && ev.target.closest
      ? ev.target.closest(".slot-card[data-goods]")
      : null;
  document
    .querySelectorAll(".hold-slot")
    .forEach((s) => s.classList.remove("is-hl", "is-hl-warn"));
  if (!card) return;
  const goods = (card.dataset.goods || "").split(",").filter(Boolean);
  const isOrder = card.classList.contains("order-card");
  goods.forEach((g) => {
    const slot = document.querySelector(
      `.hold-slot[data-good="${CSS.escape(g)}"]`,
    );
    if (slot) slot.classList.add(isOrder ? "is-hl" : "is-hl-warn");
  });
});
document.addEventListener("mouseout", (ev) => {
  const fromCard =
    ev.target && ev.target.closest
      ? ev.target.closest(".slot-card[data-goods]")
      : null;
  if (!fromCard) return;
  const toCard =
    ev.relatedTarget && ev.relatedTarget.closest
      ? ev.relatedTarget.closest(".slot-card[data-goods]")
      : null;
  if (fromCard !== toCard) {
    document
      .querySelectorAll(".hold-slot")
      .forEach((s) => s.classList.remove("is-hl", "is-hl-warn"));
  }
});

window.addEventListener("load", () => {
  showWelcome();
});
