// Elegant floating tooltip for truncated text and compact badges.
//
// Usage:
// - `data-tooltip` (optionally with an explicit string value): opens only when
//   the element is visually truncated (`scrollHeight > clientHeight` or
//   `scrollWidth > clientWidth`), reading the attribute value or `textContent`.
// - `data-tooltip-always`: opens regardless of overflow (e.g. icon buttons or
//   collapsed "+N" tag summaries).
//
// Also wires progressive-enhancement expansion for `[data-tags-more]` pills.
const SELECTOR = "[data-tooltip], [data-tooltip-always]";
const GAP = 10;
const MARGIN = 12;
const SHOW_DELAY = 180;
const WARM_DELAY = 40;
const WARM_WINDOW = 220;

let tip: HTMLDivElement | null = null;
let activeTarget: HTMLElement | null = null;
let showTimer = 0;
let hideTimer = 0;
let lastHiddenAt = -Infinity;

function ensureTooltip(): HTMLDivElement {
  if (tip) return tip;
  const el = document.createElement("div");
  el.id = "at-tooltip";
  el.className = "at-tooltip";
  el.setAttribute("role", "tooltip");
  el.setAttribute("aria-hidden", "true");
  if ("popover" in HTMLElement.prototype) {
    el.setAttribute("popover", "manual");
  }
  document.body.append(el);
  tip = el;
  return el;
}

function isTruncated(el: HTMLElement): boolean {
  return (
    el.scrollWidth - el.clientWidth > 1 ||
    el.scrollHeight - el.clientHeight > 1
  );
}

function tooltipText(el: HTMLElement): string {
  const explicit = el.getAttribute("data-tooltip")?.trim();
  if (explicit) return explicit;
  return el.textContent?.replace(/\s+/g, " ").trim() ?? "";
}

function shouldShow(el: HTMLElement): boolean {
  if (el.hasAttribute("data-tooltip-always")) return true;
  return isTruncated(el);
}

function position(target: HTMLElement, el: HTMLDivElement) {
  const rect = target.getBoundingClientRect();
  if (rect.width === 0 && rect.height === 0) return;

  // Measure with natural size before placing.
  const tipRect = el.getBoundingClientRect();
  const width = tipRect.width;
  const height = tipRect.height;

  const fitsAbove = rect.top - GAP - height >= MARGIN;
  const placement = fitsAbove ? "top" : "bottom";
  const rawTop = fitsAbove ? rect.top - GAP - height : rect.bottom + GAP;
  const y = Math.max(MARGIN, Math.min(window.innerHeight - height - MARGIN, rawTop));

  const center = rect.left + rect.width / 2 - width / 2;
  const x = Math.max(MARGIN, Math.min(window.innerWidth - width - MARGIN, center));

  el.dataset.placement = placement;
  el.style.setProperty("--tx", `${Math.round(x)}px`);
  el.style.setProperty("--ty", `${Math.round(y)}px`);
}

function openFor(target: HTMLElement) {
  const text = tooltipText(target);
  if (!text || !shouldShow(target)) {
    hideImmediate();
    return;
  }

  const el = ensureTooltip();
  el.textContent = text;
  el.removeAttribute("aria-hidden");

  if (typeof el.showPopover === "function" && !el.matches(":popover-open")) {
    try {
      el.showPopover();
    } catch {
      // Fallback to fixed positioning when top-layer popover is unavailable.
    }
  }

  position(target, el);
  // Trigger transition on the next frame if newly shown.
  if (!el.hasAttribute("data-open")) {
    void el.offsetWidth;
  }
  el.setAttribute("data-open", "");
  target.setAttribute("aria-describedby", el.id);
  activeTarget = target;
}

function hideImmediate() {
  window.clearTimeout(showTimer);
  window.clearTimeout(hideTimer);
  showTimer = 0;
  hideTimer = 0;

  if (activeTarget) {
    if (activeTarget.getAttribute("aria-describedby") === "at-tooltip") {
      activeTarget.removeAttribute("aria-describedby");
    }
    activeTarget = null;
  }

  if (!tip) return;
  if (tip.hasAttribute("data-open")) {
    lastHiddenAt = performance.now();
  }
  tip.removeAttribute("data-open");
  tip.setAttribute("aria-hidden", "true");

  const el = tip;
  hideTimer = window.setTimeout(() => {
    if (!el.hasAttribute("data-open") && typeof el.hidePopover === "function") {
      try {
        if (el.matches(":popover-open")) el.hidePopover();
      } catch {
        // Ignore if already closed.
      }
    }
  }, 180);
}

function scheduleOpen(target: HTMLElement, immediate = false) {
  if (!shouldShow(target)) {
    if (activeTarget === target) hideImmediate();
    return;
  }
  window.clearTimeout(showTimer);
  window.clearTimeout(hideTimer);

  const warm = activeTarget !== null || performance.now() - lastHiddenAt < WARM_WINDOW;
  const delay = immediate ? 0 : warm ? WARM_DELAY : SHOW_DELAY;

  if (delay === 0) {
    openFor(target);
    return;
  }
  showTimer = window.setTimeout(() => {
    showTimer = 0;
    openFor(target);
  }, delay);
}

function findTooltipTarget(node: EventTarget | null): HTMLElement | null {
  if (!(node instanceof Element)) return null;
  const direct = node.closest<HTMLElement>(SELECTOR);
  if (direct) return direct;
  return null;
}

document.addEventListener(
  "pointerover",
  (event) => {
    if (event.pointerType === "touch") return;
    const target = findTooltipTarget(event.target);
    if (!target) {
      if (activeTarget) hideImmediate();
      return;
    }
    if (target === activeTarget) return;
    scheduleOpen(target);
  },
  { passive: true },
);

document.addEventListener(
  "pointerout",
  (event) => {
    if (event.pointerType === "touch") return;
    const from = findTooltipTarget(event.target);
    if (!from) return;
    const to = findTooltipTarget(event.relatedTarget);
    if (to === from) return;
    if (!to) {
      hideImmediate();
    }
  },
  { passive: true },
);

document.addEventListener("focusin", (event) => {
  const el = event.target;
  if (!(el instanceof HTMLElement) || !el.matches(":focus-visible")) return;
  const candidates = el.matches(SELECTOR)
    ? [el]
    : [...el.querySelectorAll<HTMLElement>(SELECTOR)];
  const match = candidates.find(shouldShow);
  if (match) {
    scheduleOpen(match, true);
  }
});

document.addEventListener("focusout", () => {
  if (activeTarget) hideImmediate();
});

document.addEventListener(
  "pointerdown",
  () => {
    if (activeTarget) hideImmediate();
  },
  { passive: true },
);

document.addEventListener("click", (event) => {
  const more = (event.target as Element | null)?.closest<HTMLButtonElement>(
    "[data-tags-more]",
  );
  if (!more) return;
  const list = more.closest("ul");
  if (!list) return;
  for (const item of list.querySelectorAll<HTMLElement>("[data-tag-extra]")) {
    item.hidden = false;
  }
  more.closest("li")?.remove();
  if (activeTarget) hideImmediate();
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && activeTarget) {
    hideImmediate();
  }
});

window.addEventListener("scroll", () => activeTarget && hideImmediate(), {
  passive: true,
  capture: true,
});
window.addEventListener("resize", () => activeTarget && hideImmediate(), {
  passive: true,
});

export {};
