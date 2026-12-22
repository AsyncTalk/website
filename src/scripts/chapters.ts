// Episode page: chapters and transcript lines start the YouTube video at their
// time, then the chapter strip, the Timeline card and the transcript follow it.
//
// Anything with `data-seek="<seconds>"` is clickable. `data-chapter` pairs a strip
// segment with its Timeline entry. Where YouTube cannot be reached, a click starts
// the Bilibili player at the same time instead; it gives no playback position back,
// so nothing follows there.
type Player = {
  getCurrentTime(): number;
  getPlayerState(): number;
  playVideo(): void;
  seekTo(seconds: number, allowSeekAhead: boolean): void;
};

type YouTubeApi = {
  Player: new (
    element: Element,
    options: { events: { onReady: (event: { target: Player }) => void } },
  ) => Player;
  ready(callback: () => void): void;
};

// The parts of lite-youtube-embed used here.
type LiteYouTube = HTMLElement & {
  needsYTApi: boolean;
  activate(): Promise<unknown>;
  getYTPlayer(): Promise<Player>;
};

declare global {
  interface Window {
    YT?: YouTubeApi;
  }
}

const PLAYING = 1;
const API_TIMEOUT = 5000;

const calm = matchMedia("(prefers-reduced-motion: reduce)");
const video = document.querySelector<LiteYouTube>("lite-youtube");
const bilibili = document.querySelector<HTMLIFrameElement>("[data-bilibili]");

const strip = document.querySelector<HTMLElement>("[data-strip]");
const segments = [...document.querySelectorAll<HTMLElement>(".at-segment")];
const chapters = [...document.querySelectorAll<HTMLElement>(".at-chapter")];
const played = document.querySelector<HTMLElement>(".at-chapters-played");
const transcript = document.querySelector<HTMLDetailsElement>(".at-transcript");
const lines = [...document.querySelectorAll<HTMLElement>(".at-line[data-seek]")];

const starts = segments.map((segment) => Number(segment.dataset.seek));
const lineStarts = lines.map((line) => Number(line.dataset.seek));
const duration = Number(strip?.dataset.duration ?? 0);

const smooth = (): ScrollBehavior => (calm.matches ? "auto" : "smooth");

const clock = (seconds: number) => {
  const total = Math.max(0, Math.floor(seconds));
  const pad = (value: number) => String(value).padStart(2, "0");
  const hours = Math.floor(total / 3600);
  const rest = `${pad(Math.floor((total % 3600) / 60))}:${pad(total % 60)}`;
  return hours > 0 ? `${hours}:${rest}` : rest;
};

const lastIndexUpTo = (times: number[], seconds: number) =>
  Math.max(0, times.findLastIndex((time) => time <= seconds));

/* ---- What the page shows ---- */

const state = { time: 0, started: false, playing: false, hot: -1, line: -1 };

const stripTime = strip?.querySelector<HTMLElement>("[data-strip-time]");
const stripTitle = strip?.querySelector<HTMLElement>("[data-strip-title]");
const stripClock = strip?.querySelector<HTMLElement>("[data-strip-clock]");
const stripNote = strip?.querySelector<HTMLElement>("[data-strip-note]");
const stripMeter = strip?.querySelector<HTMLElement>(".at-meter");

function paint() {
  paintChapters();
  paintLines();
}

function paintChapters() {
  if (!strip || starts.length === 0) return;

  const current = lastIndexUpTo(starts, state.time);
  const from = starts[current];
  const to = starts[current + 1] ?? Math.max(duration, from + 1);
  const part = Math.min(1, Math.max(0, (state.time - from) / (to - from)));

  segments.forEach((segment, index) => {
    const share = index < current ? 1 : index === current ? part : 0;
    segment.style.setProperty("--played", state.started ? String(share) : "0");
    segment.toggleAttribute("data-hot", index === state.hot);
  });

  chapters.forEach((chapter, index) => {
    chapter.toggleAttribute("data-hot", index === state.hot);
    chapter.toggleAttribute("data-now", state.started && index === current);
    chapter.toggleAttribute("data-past", state.started && index < current);
    if (state.started && index === current) {
      chapter.setAttribute("aria-current", "true");
    } else {
      chapter.removeAttribute("aria-current");
    }
  });

  if (played && chapters.length > 0) {
    // The rail runs from the first dot to the last one.
    const top = (index: number) => chapters[index]?.offsetTop ?? 0;
    const next = Math.min(current + 1, chapters.length - 1);
    const y = top(current) + (top(next) - top(current)) * part;
    const share = Math.min(1, (y - top(0)) / (played.offsetHeight || 1));
    played.style.setProperty("--played", state.started ? String(share) : "0");
  }

  const shown = segments[state.hot >= 0 ? state.hot : current];
  if (stripTime) stripTime.textContent = clock(Number(shown.dataset.seek));
  if (stripTitle) stripTitle.textContent = shown.dataset.title ?? "";
  if (stripClock) stripClock.textContent = clock(state.time);
  if (stripMeter) stripMeter.hidden = !state.playing;
}

function paintLines() {
  const current = state.started ? lastIndexUpTo(lineStarts, state.time) : -1;
  if (current === state.line) return;

  lines[state.line]?.removeAttribute("data-now");
  lines[current]?.setAttribute("data-now", "");
  state.line = current;
  followLine();
}

// Keep the spoken line in view, unless the reader is scrolling the transcript.
let scrolledAt = -Infinity;
const linesBox = lines[0]?.parentElement;
for (const type of ["wheel", "touchmove"]) {
  linesBox?.addEventListener(type, () => (scrolledAt = performance.now()), {
    passive: true,
  });
}

function followLine() {
  const line = lines[state.line];
  if (!line || !linesBox || !transcript?.open) return;
  if (performance.now() - scrolledAt < 5000) return;
  linesBox.scrollTo({
    top: line.offsetTop - 24,
    behavior: smooth(),
  });
}

transcript?.addEventListener("toggle", followLine);

function note(text: string) {
  if (!stripNote || !stripTitle) return;
  stripNote.textContent = text;
  stripTitle.hidden = text !== "";
}

/* ---- The YouTube player ---- */

let api: Promise<YouTubeApi> | undefined;
let player: Promise<Player> | undefined;

function loadApi() {
  api ??= new Promise((resolve, reject) => {
    if (window.YT) {
      window.YT.ready(() => resolve(window.YT!));
      return;
    }
    const script = document.createElement("script");
    script.src = "https://www.youtube.com/iframe_api";
    script.async = true;
    script.onload = () => window.YT!.ready(() => resolve(window.YT!));
    script.onerror = reject;
    setTimeout(reject, API_TIMEOUT);
    document.head.append(script);
  });
  return api;
}

function setStart(seconds?: number) {
  const params = new URLSearchParams({
    enablejsapi: "1",
    origin: location.origin,
  });
  if (seconds) params.set("start", String(Math.floor(seconds)));
  video!.setAttribute("params", params.toString());
}

/** Starts the video if needed and returns its player. */
function getPlayer() {
  player ??= (async () => {
    const { Player } = await loadApi();
    // On Safari and phones lite-youtube builds the player through the same API.
    if (video!.needsYTApi) return video!.getYTPlayer();
    // Opening the player moves the focus into it; leave it on the chapter.
    const focused = document.activeElement;
    await video!.activate();
    if (focused instanceof HTMLElement && focused.closest("[data-seek]")) {
      focused.focus({ preventScroll: true });
    }
    const frame = video!.querySelector(":scope > iframe")!;
    return new Promise<Player>((resolve) => {
      new Player(frame, { events: { onReady: ({ target }) => resolve(target) } });
    });
  })();
  return player;
}

function follow(current: Player) {
  setInterval(() => {
    const playing = current.getPlayerState() === PLAYING;
    if (!playing && !state.playing) return;
    state.started = true;
    state.playing = playing;
    state.time = current.getCurrentTime();
    paint();
  }, 250);
}

function playOnBilibili(seconds: number) {
  if (!bilibili) return false;
  const url = new URL(bilibili.src, location.href);
  url.searchParams.set("t", String(Math.floor(seconds)));
  url.searchParams.set("autoplay", "1");
  bilibili.src = url.href;
  note("YouTube 连不上，已改用 Bilibili 播放");
  return true;
}

let following = false;

async function seek(seconds: number) {
  state.time = seconds;
  state.started = true;
  paint();

  const first = !player;
  if (first) {
    setStart(seconds);
    note("正在连接 YouTube…");
  }

  try {
    const current = await getPlayer();
    note("");
    if (!first || Math.abs(current.getCurrentTime() - state.time) > 1.5) {
      current.seekTo(state.time, true);
    }
    current.playVideo();
    if (!following) {
      following = true;
      follow(current);
    }
  } catch {
    if (!playOnBilibili(state.time)) {
      note("");
      void video!.activate();
    }
  }
}

function showVideo() {
  const top = video!.getBoundingClientRect().top;
  if (top < 60 || top > innerHeight * 0.6) {
    scrollTo({ top: scrollY + top - 90, behavior: smooth() });
  }
}

if (video && (segments.length > 0 || lines.length > 0)) {
  setStart();

  // Someone may press the video itself; follow it from there.
  video.addEventListener("click", () => {
    if (following) return;
    getPlayer()
      .then((current) => {
        if (following) return;
        following = true;
        follow(current);
      })
      .catch(() => {});
  });

  document.addEventListener("click", (event) => {
    const target = (event.target as Element).closest<HTMLElement>("[data-seek]");
    if (!target) return;
    // Selecting transcript text to copy it is not a request to play.
    const pressed = (event.target as Element).closest("button");
    if (!pressed && !getSelection()?.isCollapsed) return;
    void seek(Number(target.dataset.seek));
    if (target.dataset.chapter) showVideo();
  });

  // Pointing at a chapter lights it up in both places.
  const setHot = (index: number) => {
    if (index === state.hot) return;
    state.hot = index;
    paintChapters();
  };
  const chapterOf = (target: EventTarget | null) =>
    target instanceof Element
      ? Number(
          target.closest<HTMLElement>("[data-chapter]")?.dataset.chapter ?? -1,
        )
      : -1;
  document.addEventListener("pointerover", (event) => {
    if (event.pointerType !== "touch") setHot(chapterOf(event.target));
  });
  document.addEventListener("focusin", (event) => {
    if ((event.target as Element).matches(":focus-visible")) {
      setHot(chapterOf(event.target));
    }
  });
  document.addEventListener("focusout", () => setHot(-1));
}

export {};
