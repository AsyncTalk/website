// Shared motion for every page: entrances below the fold, icons and brush letters
// that play once, and the pointer position that cards, covers and the Listen button
// light up or tilt from. The looks and timings are in src/motion.css.
const calm = matchMedia("(prefers-reduced-motion: reduce)");

// Entrances already play on load in CSS. Hold the ones below the fold until they
// first scroll into view.
if (!calm.matches && document.documentElement.dataset.arrival !== "back") {
  const observer = new IntersectionObserver((entries) => {
    for (const { isIntersecting, target } of entries) {
      if (isIntersecting) {
        observer.unobserve(target);
        target.removeAttribute("data-wait");
      }
    }
  });

  for (const element of document.querySelectorAll("[data-in]")) {
    if (element.getBoundingClientRect().top >= innerHeight) {
      element.setAttribute("data-wait", "");
      observer.observe(element);
    }
  }
}

/** Sets `name` on the element until the animations this starts have ended. */
function playOnce(element: HTMLElement | SVGElement, name: string) {
  element.setAttribute(name, "");
  const playing = element.getAnimations({ subtree: true });
  void Promise.allSettled(playing.map((animation) => animation.finished)).then(
    () => element.removeAttribute(name),
  );
}

// Icons in headings have no link or button to play for: they play when first seen.
if (!calm.matches && document.documentElement.dataset.arrival !== "back") {
  const observer = new IntersectionObserver((entries) => {
    for (const { isIntersecting, target } of entries) {
      if (isIntersecting) {
        observer.unobserve(target);
        setTimeout(() => playOnce(target as HTMLElement, "data-play"), 250);
      }
    }
  });
  for (const element of document.querySelectorAll("[data-icons]")) {
    observer.observe(element);
  }
}

// A letter of the wordmark is painted again when the pointer reaches it, and always
// finishes. The home page listens for `at:paint` to send a ripple from it.
document.addEventListener(
  "pointerover",
  (event) => {
    const letter = (event.target as Element).closest<SVGGElement>(".at-letter");
    if (
      !letter ||
      calm.matches ||
      event.pointerType === "touch" ||
      letter.contains(event.relatedTarget as Node | null) ||
      letter.hasAttribute("data-paint") ||
      letter.closest("[data-opening]")
    ) {
      return;
    }
    playOnce(letter, "data-paint");
    letter.dispatchEvent(new CustomEvent("at:paint", { bubbles: true }));
  },
  { passive: true },
);

let tilted: HTMLElement | null = null;

function untilt() {
  if (!tilted) return;
  tilted.removeAttribute("data-on");
  tilted.style.removeProperty("--rx");
  tilted.style.removeProperty("--ry");
  tilted = null;
}

function setPointer(element: HTMLElement, event: PointerEvent) {
  const box = element.getBoundingClientRect();
  element.style.setProperty("--mx", `${event.clientX - box.left}px`);
  element.style.setProperty("--my", `${event.clientY - box.top}px`);
}

// The button's fill opens from where the pointer came in, so set it once.
document.addEventListener(
  "pointerover",
  (event) => {
    const button = (event.target as Element).closest<HTMLElement>(".at-play");
    if (button && !button.contains(event.relatedTarget as Node | null)) {
      setPointer(button, event);
    }
  },
  { passive: true },
);

document.addEventListener(
  "pointermove",
  (event) => {
    if (event.pointerType === "touch") return;
    const target = event.target as Element;

    const card = target.closest<HTMLElement>(".at-card");
    if (card) setPointer(card, event);

    const tilt = calm.matches ? null : target.closest<HTMLElement>(".at-tilt");
    if (tilt !== tilted) untilt();
    if (tilt) {
      const box = tilt.getBoundingClientRect();
      const x = (event.clientX - box.left) / box.width;
      const y = (event.clientY - box.top) / box.height;
      tilt.setAttribute("data-on", "");
      tilt.style.setProperty("--ry", `${(x - 0.5) * 13}deg`);
      tilt.style.setProperty("--rx", `${(0.5 - y) * 11}deg`);
      tilt.style.setProperty("--gx", `${x * 100}%`);
      tilt.style.setProperty("--gy", `${y * 100}%`);
      tilted = tilt;
    }
  },
  { passive: true },
);

document.documentElement.addEventListener("pointerleave", untilt);

export {};
