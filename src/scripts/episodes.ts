// Episode list: a small cover runs beside the rows and rolls to the episode under
// the pointer. It has a lane of its own between the excerpt and the date, so it
// never covers text. src/motion.css hides it on narrow or touch screens.
const calm = matchMedia("(prefers-reduced-motion: reduce)");
const reel = document.querySelector<HTMLElement>("[data-reel]");
const list = reel?.parentElement;
const rows = list?.querySelector<HTMLElement>(".at-rows");

const LANE = 198; // from the list's right edge to the middle of the reel, in px
const REEL_HALF = 88; // half of the 176px reel height

if (reel && list) {
  const at = { x: 0, y: 0, toX: 0, toY: 0, tilt: 0 };
  let frame = 0;

  const move = () => {
    const dx = at.toX - at.x;
    const dy = at.toY - at.y;
    at.x += dx * 0.16;
    at.y += dy * 0.16;
    at.tilt += (Math.min(6, Math.max(-6, dy * 0.07)) - at.tilt) * 0.14;
    reel.style.transform = `translate(${at.x}px, ${at.y}px) rotate(${at.tilt}deg)`;

    const moving = Math.abs(dx) + Math.abs(dy) + Math.abs(at.tilt) > 0.3;
    frame = moving ? requestAnimationFrame(move) : 0;
  };

  const hide = () => {
    reel.removeAttribute("data-on");
    reel.removeAttribute("data-cover-for");
  };

  list.addEventListener("pointermove", (event) => {
    const row = (event.target as Element).closest<HTMLElement>("[data-row]");
    if (!row || calm.matches || event.pointerType === "touch") {
      hide();
      return;
    }

    const box = list.getBoundingClientRect();
    const minY = (rows?.offsetTop ?? 0) + REEL_HALF;
    const drift = ((event.clientX - box.left) / box.width - 0.5) * 8;
    at.toX = box.width - LANE + drift;
    at.toY = Math.max(minY, event.clientY - box.top);
    if (!reel.hasAttribute("data-on")) {
      at.x = at.toX;
      at.y = at.toY;
    }

    reel.setAttribute("data-on", "");
    reel.style.setProperty("--row", row.dataset.row!);
    // Lets the cover travel to the episode page, see PageTransitions.astro.
    if (row.hasAttribute("data-has-cover")) {
      reel.dataset.coverFor = row.getAttribute("href")!;
    } else {
      reel.removeAttribute("data-cover-for");
    }
    frame ||= requestAnimationFrame(move);
  });

  list.addEventListener("pointerleave", hide);
}

export {};
