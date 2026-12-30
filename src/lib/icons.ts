// The site's own icons: a 24 px grid, one line weight, and one teal dot that
// arrives a little later than the rest. The looks and the movements are in
// src/motion.css ("Icons"); use src/components/Icon.astro to place one. Class
// names inside the drawings mark the parts that move.

/** Find an episode */
export const search = `
  <g class="i-move">
    <circle cx="10.5" cy="10.5" r="6.5"/>
    <path d="m15.4 15.4 4.6 4.6"/>
  </g>
  <circle class="i-dot" cx="10.5" cy="10.5" r="1.5"/>
`;

/** Play or listen */
export const play = `
  <circle class="i-rim" cx="12" cy="12" r="9"/>
  <circle class="i-run" cx="12" cy="12" r="9" pathLength="1"/>
  <path class="i-triangle" d="M10 8.7v6.6a.5.5 0 0 0 .76.43l5.3-3.3a.5.5 0 0 0 0-.86l-5.3-3.3A.5.5 0 0 0 10 8.7Z"/>
  <g class="i-bars">
    <path d="M8.4 10.4v3.2"/>
    <path d="M10.8 8.8v6.4"/>
    <path d="M13.2 9.6v4.8"/>
    <path d="M15.6 10.6v2.8"/>
  </g>
  <g class="i-orbit">
    <circle class="i-dot" cx="12" cy="3" r="1.6"/>
  </g>
`;

/** Forward */
export const next = `
  <g class="i-move">
    <path d="M9 12h10"/>
    <path d="m13.6 6.6 5.4 5.4-5.4 5.4"/>
  </g>
  <circle class="i-dot" cx="4.8" cy="12" r="1.5"/>
`;

/** Back */
export const prev = `
  <g class="i-move">
    <path d="M15 12H5"/>
    <path d="M10.4 6.6 5 12l5.4 5.4"/>
  </g>
  <circle class="i-dot" cx="19.2" cy="12" r="1.5"/>
`;

/** Opens another site */
export const out = `
  <g class="i-move">
    <path d="M9 15l8.4-8.4"/>
    <path d="M9.8 6.6h7.6v7.6"/>
  </g>
  <circle class="i-dot" cx="5.8" cy="18.2" r="1.5"/>
`;

/** Download */
export const down = `
  <g class="i-move">
    <path d="M12 3.8v10.6"/>
    <path d="m7.4 10.2 4.6 4.6 4.6-4.6"/>
  </g>
  <path class="i-tray" d="M4.6 20h10"/>
  <circle class="i-dot" cx="18.9" cy="20" r="1.5"/>
`;

/** Open or close a section */
export const toggle = `
  <g class="i-move">
    <path d="m10.4 6.6 5.4 5.4-5.4 5.4"/>
  </g>
  <g class="i-dot-turn">
    <circle class="i-dot" cx="5.6" cy="12" r="1.5"/>
  </g>
`;

/** Transcript */
export const text = `
  <path class="i-line" style="--i:0" d="M4 6.4h16" pathLength="1"/>
  <path class="i-line" style="--i:1" d="M4 12h12.5" pathLength="1"/>
  <path class="i-line" style="--i:2" d="M4 17.6h7" pathLength="1"/>
  <circle class="i-dot" cx="15.2" cy="17.6" r="1.5"/>
`;

/** Timeline */
export const time = `
  <g class="i-dial">
    <path d="M19.82 8.68A8.5 8.5 0 1 1 15.32 4.18"/>
    <circle class="i-dot" cx="18.2" cy="5.8" r="1.5"/>
  </g>
  <path class="i-minute" d="M12 12V7.4"/>
  <path class="i-hour" d="M12 12l3.2 2"/>
`;

/** Shownotes */
export const book = `
  <path d="M12 8.2C9.8 6.6 7 6 3.6 6v12.4c3.4 0 6.2.6 8.4 2.2 2.2-1.6 5-2.2 8.4-2.2V6c-3.4 0-6.2.6-8.4 2.2Z"/>
  <path d="M12 8.2v12.4"/>
  <path class="i-page" d="M12 8.2c2-1.4 4.4-2.1 7.4-2.2v12.4c-3 .1-5.4.8-7.4 2.2"/>
  <circle class="i-dot" cx="12" cy="3.7" r="1.5"/>
`;

/** Links */
export const link = `
  <g transform="rotate(-45 12 12)">
    <path class="i-left" d="M9.2 7.6H7a4.4 4.4 0 0 0 0 8.8h2.2"/>
    <path class="i-right" d="M14.8 7.6H17a4.4 4.4 0 0 1 0 8.8h-2.2"/>
    <circle class="i-dot" cx="12" cy="12" r="1.5"/>
  </g>
`;

/** Hosts, guests and quotes */
export const mic = `
  <rect x="8.8" y="2.8" width="6.4" height="11.4" rx="3.2"/>
  <path class="i-arc" d="M5.2 11.4a6.8 6.8 0 0 0 13.6 0" pathLength="1"/>
  <path d="M12 18.2v3"/>
  <circle class="i-dot" cx="12" cy="6.9" r="1.4"/>
`;

/** Further reading */
export const shelf = `
  <rect x="3.6" y="4.4" width="4.8" height="15.4" rx="1.4"/>
  <rect x="8.4" y="8" width="4.8" height="11.8" rx="1.4"/>
  <path class="i-lean" d="m15.6 8.2 4.2 11.6"/>
  <circle class="i-dot" cx="11.1" cy="4.9" r="1.5"/>
`;

/** Corrections */
export const pen = `
  <g class="i-move">
    <path d="m14.6 4.6 3.8 3.8L8.2 18.6l-4.8 1 1-4.8L14.6 4.6Z"/>
  </g>
  <path class="i-line" style="--i:1" d="M12.6 19.8h4" pathLength="1"/>
  <circle class="i-dot" cx="20.2" cy="19.8" r="1.5"/>
`;

/** Warning */
export const alert = `
  <path d="M10.3 4.7 3 17.4A2 2 0 0 0 4.7 20.4h14.6a2 2 0 0 0 1.7-3L13.7 4.7a2 2 0 0 0-3.4 0Z"/>
  <path d="M12 9.4v4"/>
  <circle class="i-dot" cx="12" cy="16.9" r="1.4"/>
`;

/** Searching */
export const busy = `
  <path style="stroke:var(--at-letter-green);--i:2" d="M4 10v4"/>
  <path style="stroke:var(--at-letter-purple);--i:4" d="M8 7v10"/>
  <path style="stroke:var(--at-letter-yellow);--i:1" d="M12 9.4v5.2"/>
  <path style="stroke:var(--at-letter-blue);--i:0" d="M16 5.6v12.8"/>
  <path style="stroke:var(--at-letter-orange);--i:3" d="M20 10v4"/>
`;

export const iconShapes = {
  search,
  play,
  next,
  prev,
  out,
  down,
  toggle,
  text,
  time,
  book,
  link,
  mic,
  shelf,
  pen,
  alert,
  busy,
};

export type IconName = keyof typeof iconShapes;

// Emoji that open a heading in the shownotes, and the icon shown in their place.
// Zero-width joiners and stray spaces vary between episodes, so match loosely.
const headingIcons: [RegExp, IconName][] = [
  [/^📕/u, "book"],
  [/^(?:🔗|📊)/u, "link"],
  [/^(?:👨|🍊)/u, "mic"],
  [/^📚/u, "shelf"],
  [/^🤡/u, "pen"],
];

/** Splits a shownotes heading into its icon and the text after the emoji. */
export function splitHeadingIcon(html: string): { icon?: IconName; html: string } {
  const text = html.trim();
  const icon = headingIcons.find(([emoji]) => emoji.test(text))?.[1];
  return icon
    ? { icon, html: text.replace(/^[\p{Extended_Pictographic}\u200d\ufe0f\s]+/u, "") }
    : { html };
}
