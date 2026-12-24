const desktopQuery = window.matchMedia("(min-width: 71.5rem)");
const header = document.getElementById("hacSitenav");
const drawerBtn = document.getElementById("mobileDrawerBtn");
const primaryNav = document.getElementById("primaryNav");
const navItems = document.querySelectorAll("[data-nav-item]");

// 1. Mobile Drawer Controls (popover="manual")
drawerBtn.setAttribute("aria-controls", primaryNav.id);

primaryNav.addEventListener("toggle", (event) => {
  const isOpen = event.newState === "open";
  drawerBtn.setAttribute("aria-expanded", isOpen);
  drawerBtn.setAttribute(
    "aria-label",
    isOpen ? "Close main menu" : "Open main menu",
  );
  if (isOpen) {
    updateHeaderHeight();
  }
});

// Close open mobile accordion first on Escape, then close mobile drawer
document.addEventListener("keydown", (event) => {
  if (event.key !== "Escape" || desktopQuery.matches) return;

  const openTrigger = primaryNav.querySelector(
    '.nav-trigger[aria-expanded="true"]',
  );
  if (openTrigger) {
    const panel = document.getElementById(
      openTrigger.getAttribute("aria-controls"),
    );
    openTrigger.setAttribute("aria-expanded", "false");
    if (panel) panel.hidden = true;
    openTrigger.focus();
    return;
  }

  if (primaryNav.matches(":popover-open")) {
    primaryNav.hidePopover();
    drawerBtn.focus();
  }
});

// Close mobile drawer when tapping outside
document.addEventListener("click", (event) => {
  if (
    !desktopQuery.matches &&
    primaryNav.matches(":popover-open") &&
    !primaryNav.contains(event.target) &&
    !drawerBtn.contains(event.target)
  ) {
    primaryNav.hidePopover();
  }
});

// 2. Nav Items: Desktop Mega-Popover + Mobile Inline Accordion
navItems.forEach((item) => {
  const trigger = item.querySelector(".nav-trigger");
  const panel = item.querySelector(".mega-popover");
  let closeTimeout;

  trigger.setAttribute("aria-controls", panel.id);

  // Sync aria-expanded when native popover toggles on desktop
  panel.addEventListener("toggle", (event) => {
    if (desktopQuery.matches) {
      trigger.setAttribute("aria-expanded", event.newState === "open");
    }
  });

  // Toggle inline accordion on mobile
  trigger.addEventListener("click", (event) => {
    if (!desktopQuery.matches) {
      event.preventDefault();
      const willOpen = trigger.getAttribute("aria-expanded") !== "true";
      trigger.setAttribute("aria-expanded", willOpen);
      panel.hidden = !willOpen;
    }
  });

  // Desktop hover intent
  item.addEventListener("pointerenter", (event) => {
    if (!desktopQuery.matches || event.pointerType !== "mouse") return;
    clearTimeout(closeTimeout);
    if (!panel.matches(":popover-open")) {
      panel.showPopover();
    }
  });

  item.addEventListener("pointerleave", (event) => {
    if (!desktopQuery.matches || event.pointerType !== "mouse") return;
    closeTimeout = setTimeout(() => {
      if (panel.matches(":popover-open")) {
        panel.hidePopover();
      }
    }, 150);
  });
});

// 3. Reset attributes & states cleanly when crossing the 48rem breakpoint
function syncViewportState() {
  const isDesktop = desktopQuery.matches;

  if (isDesktop && primaryNav.matches(":popover-open")) {
    primaryNav.hidePopover();
  }

  navItems.forEach((item) => {
    const trigger = item.querySelector(".nav-trigger");
    const panel = item.querySelector(".mega-popover");
    trigger.setAttribute("aria-expanded", "false");

    if (isDesktop) {
      panel.setAttribute("popover", "auto");
      trigger.setAttribute("popovertarget", panel.id);
      panel.hidden = false;
    } else {
      if (panel.matches(":popover-open")) panel.hidePopover();
      panel.removeAttribute("popover");
      trigger.removeAttribute("popovertarget");
      panel.hidden = true;
    }
  });
}

desktopQuery.addEventListener("change", syncViewportState);
syncViewportState();

// 4. Keep --header-height accurate for mobile drawer scroll height & legacy anchor fallbacks
function updateHeaderHeight() {
  if (!header) return;
  const bottom = Math.max(0, header.getBoundingClientRect().bottom);
  document.documentElement.style.setProperty("--header-height", `${bottom}px`);
}

window.addEventListener("resize", updateHeaderHeight);
window.addEventListener("scroll", updateHeaderHeight, { passive: true });
updateHeaderHeight();
