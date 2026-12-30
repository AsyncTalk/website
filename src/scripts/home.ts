// Home page: the code artwork behind the hero, the wordmark's ripples through it,
// and the hosts' speaking rings. Nothing runs between frames once it is at rest.
const calm = matchMedia("(prefers-reduced-motion: reduce)");
const dark = matchMedia("(prefers-color-scheme: dark)");

const clamp = (value: number, min: number, max: number) =>
  Math.min(max, Math.max(min, value));

// src/images/bg-fm.png as data: 27 rows of dashes, one colour per group.
const WIDTH = 1065;
const HEIGHT = 790;
const PALETTE = [
  "69,163,193",
  "150,86,174",
  "193,122,59",
  "193,161,61",
  "0,204,85",
  "188,70,70",
  "203,109,25",
  "0,154,204",
];
// One digit per group, an index into PALETTE; the dots leave room for hello,world.
const ROWS = [
  "0120340542", "5641203453", "4013014031", "0....40542", "5....03453",
  "1....31247", "3530142105", "6402425314", "4013014031", "0120340542",
  "5641203453", "1374531247", "3530142105", "4013014031", "1374531247",
  "3530142105", "4013014031", "6402425314", "0120340542", "5641203453",
  "4013014031", "0120340542", "5641202452", "1374531347", "3530143105",
  "4013014031", "6402466604",
];
// The dashes of a row, group by group: left edge and width.
const GROUPS = [
  [[0, 10], [15, 10], [30, 10], [45, 10]],
  [[75, 10]],
  [[105, 10], [120, 45], [170, 10], [185, 10]],
  [[215, 10], [230, 45], [280, 10], [295, 10]],
  [[325, 45], [375, 45], [425, 45]],
  [[490, 10], [505, 45], [555, 45]],
  [[620, 45], [670, 45], [720, 45]],
  [[785, 10], [800, 45], [850, 10]],
  [[880, 10], [895, 45], [945, 10], [960, 10]],
  [[990, 45], [1040, 10], [1055, 10]],
];
const DASHES = ROWS.flatMap((row, r) =>
  GROUPS.flatMap((group, g) =>
    row[g] === "."
      ? []
      : group.map(([x, width]) => ({
          x,
          width,
          row: r,
          y: 5 + 30 * r,
          colour: PALETTE[Number(row[g])],
          // The lower rows fade out, as in the picture.
          alpha: Math.min(1, 1 - (r - 10) * 0.0585),
        })),
  ),
);
const HELLO = { x: 70, y: 92, width: 410, height: 68, letters: 11 };

type Ripple = { x: number; y: number; at: number; strength: number };

function startField(field: HTMLElement, hero: HTMLElement, word: SVGSVGElement | null) {
  const [soft, sharp] = field.querySelectorAll("canvas");
  const a = soft?.getContext("2d");
  const b = sharp?.getContext("2d");
  if (!a || !b) return;

  const pointer = { x: 0, y: 0, toX: 0, toY: 0, near: 0, toNear: 0, speed: 0 };
  let ripples: Ripple[] = [];
  let opening = -Infinity; // when the dashes began to type in
  let frame = 0;
  let view = { width: 0, height: 0, scale: 1, x: 0, y: 0 };

  const hello = new Image();
  hello.onload = () => redraw();
  hello.src = field.dataset.hello ?? "";
  const ink = document.createElement("canvas"); // hello,world in black, for light mode

  function resize() {
    const { clientWidth: width, clientHeight: height } = field;
    const scale = Math.max(width / WIDTH, height / HEIGHT);
    view = {
      width,
      height,
      scale,
      x: (width - WIDTH * scale) / 2,
      y: (height - HEIGHT * scale) / 2,
    };
    // The soft layer is blurred, so one pixel per CSS pixel is enough for it.
    for (const [canvas, context, density] of [
      [soft, a!, 1],
      [sharp, b!, Math.min(2, devicePixelRatio || 1)],
    ] as const) {
      canvas.width = Math.round(width * density);
      canvas.height = Math.round(height * density);
      context.setTransform(density, 0, 0, density, 0, 0);
    }
    redraw();
  }

  function redraw() {
    frame ||= requestAnimationFrame(draw);
  }

  function helloImage() {
    if (dark.matches) return hello;
    if (!ink.width || ink.width !== hello.naturalWidth) {
      ink.width = hello.naturalWidth;
      ink.height = hello.naturalHeight;
      const context = ink.getContext("2d")!;
      context.drawImage(hello, 0, 0);
      context.globalCompositeOperation = "source-in";
      context.fillStyle = "#0a0a0a";
      context.fillRect(0, 0, ink.width, ink.height);
    }
    return ink;
  }

  function draw(now: number) {
    frame = 0;
    const { width, height, scale, x: left, y: top } = view;
    const still = calm.matches;
    const elapsed = still ? Infinity : (now - opening) / 1000;

    a!.clearRect(0, 0, width, height);
    b!.clearRect(0, 0, width, height);

    pointer.x += (pointer.toX - pointer.x) * 0.2;
    pointer.y += (pointer.toY - pointer.y) * 0.2;
    pointer.near += (pointer.toNear - pointer.near) * 0.1;
    pointer.speed *= 0.93;

    ripples = still ? [] : ripples.filter((ripple) => now - ripple.at < 2300);
    const rings = ripples
      .filter((ripple) => now > ripple.at)
      .map((ripple) => {
        const age = (now - ripple.at) / 1000;
        return {
          x: ripple.x,
          y: ripple.y,
          radius: 40 + age * 620,
          strength: ripple.strength * Math.exp(-age * 1.25),
        };
      });

    for (const dash of DASHES) {
      const typed = clamp(
        (elapsed - 0.15 - dash.row * 0.022 - (dash.x / WIDTH) * 0.75) / 0.12,
        0,
        1,
      );
      const w = dash.width * scale;
      const x = left + dash.x * scale;
      const y = top + dash.y * scale;
      if (typed === 0 || y < -20 || y > height + 20) continue;

      const centre = x + w / 2;
      let energy = 0; // how sharp and thick this dash is right now
      let shift = 0; // how far it is pushed up or down
      for (const ring of rings) {
        const k = (Math.hypot(centre - ring.x, y - ring.y) - ring.radius) / 62;
        if (Math.abs(k) > 3) continue;
        const m = ring.strength * Math.exp(-k * k);
        energy += m;
        shift += m * 11 * Math.sin(k * 2.4);
      }
      if (!still && pointer.near > 0.01) {
        const distance = Math.hypot(centre - pointer.x, y - pointer.y);
        if (distance < 300) {
          const m = pointer.near * Math.exp(-(distance * distance) / 13000);
          energy += m * 0.85;
          shift += m * pointer.speed * 9 * Math.sin(distance / 17 - now / 90);
        }
      }
      energy = Math.min(energy, 1.15);

      const h = 10 * scale * (1 + energy * 0.55);
      const box = [x, y + shift * scale * 1.1 - h / 2, w, h, h / 2] as const;
      a!.fillStyle = `rgba(${dash.colour},${dash.alpha * typed})`;
      a!.beginPath();
      a!.roundRect(...box);
      a!.fill();
      if (energy > 0.03) {
        b!.fillStyle = `rgba(${dash.colour},${Math.min(1, energy) * Math.max(dash.alpha, 0.45)})`;
        b!.beginPath();
        b!.roundRect(...box);
        b!.fill();
      }
    }

    if (hello.complete && hello.naturalWidth) {
      // hello,world is typed in, one letter at a time.
      const letters = clamp(Math.floor((elapsed - 0.5) / 0.075), 0, HELLO.letters);
      const typed = 8 + letters * 36.4;
      const x = left + HELLO.x * scale;
      const y = top + HELLO.y * scale;
      const box = [x, y, typed * scale, HELLO.height * scale] as const;
      if (letters > 0) {
        const image = helloImage();
        a!.globalAlpha = dark.matches ? 1 : 0.12;
        a!.drawImage(image, 0, 0, typed, HELLO.height, ...box);
        a!.globalAlpha = 1;
        const distance = Math.hypot(
          pointer.x - (x + (HELLO.width / 2) * scale),
          (pointer.y - (y + (HELLO.height / 2) * scale)) * 1.6,
        );
        const near = still
          ? 0
          : pointer.near * Math.exp(-(distance * distance) / 26000);
        if (near > 0.02) {
          b!.globalAlpha = Math.min(1, near);
          b!.drawImage(image, 0, 0, typed, HELLO.height, ...box);
          b!.globalAlpha = 1;
        }
      }
      if (elapsed > 0.4 && elapsed < 3.6 && Math.floor(elapsed * 2.2) % 2 === 0) {
        a!.fillStyle = dark.matches ? "#fff" : "rgba(10,10,10,.25)";
        a!.fillRect(x + (typed + 4) * scale, y + 6 * scale, 22 * scale, 50 * scale);
      }
    }

    const busy =
      !still &&
      (ripples.length > 0 ||
        elapsed < 3.8 ||
        Math.abs(pointer.toX - pointer.x) + Math.abs(pointer.toY - pointer.y) > 0.4 ||
        Math.abs(pointer.toNear - pointer.near) > 0.01 ||
        pointer.speed > 0.02);
    if (busy) redraw();
  }

  function rippleFrom(letter: SVGElement, strength: number, at: number) {
    const from = word!.getBoundingClientRect();
    const box = field.getBoundingClientRect();
    ripples.push({
      x: from.left - box.left + Number(letter.dataset.x) * from.width,
      y: from.top - box.top + from.height / 2,
      at,
      strength,
    });
    redraw();
  }

  // The wordmark's opening is plain CSS and may have started before this script.
  // Join it at the right moment instead of starting a second clock.
  const strokes = word?.getAnimations({ subtree: true }) ?? [];
  if (!calm.matches && !document.documentElement.dataset.arrival) {
    opening = performance.now() - Number(strokes[0]?.currentTime ?? 0);
    if (word && strokes.length > 0) {
      for (const letter of word.querySelectorAll<SVGElement>("[data-at]")) {
        rippleFrom(letter, 0.95, opening + 450 + Number(letter.dataset.at));
      }
    }
  }
  // From here on a letter is painted again under the pointer (src/scripts/motion.ts).
  void Promise.allSettled(strokes.map((stroke) => stroke.finished)).then(() =>
    word?.removeAttribute("data-opening"),
  );
  word?.addEventListener("at:paint", (event) => {
    rippleFrom(event.target as SVGElement, 0.7, performance.now() + 60);
  });

  hero.addEventListener("pointermove", (event) => {
    if (calm.matches || event.pointerType === "touch") return;
    const box = field.getBoundingClientRect();
    const x = event.clientX - box.left;
    const y = event.clientY - box.top;
    if (pointer.near < 0.02) {
      pointer.x = pointer.toX = x;
      pointer.y = pointer.toY = y;
    }
    const moved = Math.hypot(x - pointer.toX, y - pointer.toY);
    pointer.speed = Math.min(1, pointer.speed + moved / 260);
    pointer.toX = x;
    pointer.toY = y;
    pointer.toNear = 1;
    redraw();
  });

  hero.addEventListener("pointerleave", () => {
    pointer.toNear = 0;
    redraw();
  });

  // A tap sends a ripple: the touch version of the pointer effect.
  hero.addEventListener("pointerdown", (event) => {
    if (calm.matches || (event.target as Element).closest("a, button")) return;
    const box = field.getBoundingClientRect();
    ripples.push({
      x: event.clientX - box.left,
      y: event.clientY - box.top,
      at: performance.now(),
      strength: 1,
    });
    redraw();
  });

  new ResizeObserver(resize).observe(field);
  calm.addEventListener("change", redraw);
  dark.addEventListener("change", redraw);
}

// The hosts speak in turn, once, when their row first comes into view.
function startHosts(row: HTMLElement) {
  const turn = 1300;
  new IntersectionObserver((entries, observer) => {
    if (!entries.some((entry) => entry.isIntersecting)) return;
    observer.disconnect();
    [...row.children].forEach((host, index) => {
      const start = 700 + index * (turn + 50);
      setTimeout(() => host.setAttribute("data-say", ""), start);
      setTimeout(() => host.removeAttribute("data-say"), start + turn);
    });
  }).observe(row);
}

// The header shows the wordmark only once the big one has scrolled under it.
function startHandOff(word: SVGSVGElement, brand: HTMLElement) {
  new IntersectionObserver(
    ([entry]) => brand.toggleAttribute("data-quiet", entry.isIntersecting),
    { rootMargin: "-60px 0px 0px" },
  ).observe(word);
}

const field = document.querySelector<HTMLElement>("[data-field]");
const hero = field?.closest<HTMLElement>("section");
const word = hero?.querySelector<SVGSVGElement>(".at-wordmark") ?? null;
if (field && hero) startField(field, hero, word);

const brand = document.querySelector<HTMLElement>(".at-brand");
if (word && brand) startHandOff(word, brand);

const hosts = document.querySelector<HTMLElement>("[data-hosts]");
if (hosts) startHosts(hosts);

export {};
