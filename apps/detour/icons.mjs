// All symbols use the same 24-unit grid.
const shapes = {
  discover:'<path d="M5 5.5 12 2l7 3.5v13L12 22l-7-3.5Z" transform="rotate(90 12 12)"/><path d="m10 9 5 3-5 3Z" fill="currentColor"/>',
  explore:'<circle cx="12" cy="12" r="9.3"/><path d="m16 8-2.5 5.5L8 16l2.5-5.5Z"/>',
  trail:'<circle cx="5" cy="18" r="2.4"/><circle cx="19" cy="6" r="2.4"/><path d="M7.5 18H16a3 3 0 1 0 0-6H8a3 3 0 0 1 0-6h8.5"/>',
  saved:'<path d="M5.5 5a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v16L12 16.7 5.5 21Z"/>',
  dice:'<g transform="rotate(-13 12 12)"><rect x="3.5" y="3.5" width="17" height="17" rx="4"/><path d="M8 8h.1m7.9 0h.1M12 12h.1M8 16h.1m7.9 0h.1" stroke-width="2.7"/></g>',
  tree:'<circle cx="6" cy="5" r="2.3"/><circle cx="6" cy="19" r="2.3"/><circle cx="18" cy="5" r="2.3"/><path d="M6 7.3v9.4M18 7.3c0 3-1.6 4.7-5.8 4.7S6 14 6 16.5"/>',
  play:'<path d="M6.5 4.7q0-2 1.8-1l12 7.3q1.6 1 0 2l-12 7.3q-1.8 1-1.8-1Z" stroke="none" fill="currentColor"/>',
  pause:'<path d="M8 5v14m8-14v14" stroke-width="4" stroke-linecap="square"/>',
  sound:'<path d="M3 9h4l5-4v14l-5-4H3ZM16 8.5a5 5 0 0 1 0 7m3-10a9 9 0 0 1 0 13"/>',
  muted:'<path d="M3 9h4l5-4v14l-5-4H3Zm13 1 5 5m0-5-5 5"/>',
  full:'<path d="M4 9V4h5m6 0h5v5m0 6v5h-5m-6 0H4v-5"/>',
  next:'<path d="m9 6 6 6-6 6"/>',
  up:'<path d="m6 15 6-6 6 6"/>',
  down:'<path d="m6 9 6 6 6-6"/>',
  close:'<path d="m6 6 12 12M6 18 18 6"/>',
  clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  book:'<path d="M12 6C9 4 5 4 2.5 4.7v14c3-.6 6.3-.6 9.5 1.3 3.2-1.9 6.5-1.9 9.5-1.3v-14C19 4 15 4 12 6v14"/>',
  history:'<path d="m3 8 9-5 9 5H3Zm0 13h18M5 11v7m4.7-7v7m4.6-7v7m4.7-7v7"/>',
  search:'<circle cx="10.5" cy="10.5" r="7"/><path d="m16 16 5 5"/>',
  replay:'<path d="M4 5v5h5M4 10a8.3 8.3 0 1 1 1.5 7"/>',
  check:'<path d="m4 12 5 5 11-11"/>',
  spark:'<path d="M10 3c1 6 2 9 8 10-6 1-7 3-8 9-1-6-2-8-8-9 6-1 7-4 8-10Zm9-2v6m-3-3h6"/>',
  puzzle:'<path d="M3 10V4h6a3 3 0 1 0 6 0h5v6a3 3 0 1 0 0 6v5h-6a3 3 0 1 0-6 0H3v-5a3 3 0 1 0 0-6Z"/>',
  motion:'<circle cx="12" cy="12" r="2"/><ellipse cx="12" cy="12" rx="11" ry="4.8" transform="rotate(-42 12 12)"/><ellipse cx="12" cy="12" rx="11" ry="4.8" transform="rotate(42 12 12)"/>',
  machine:'<path d="m12 2 9 5v10l-9 5-9-5V7Z"/><circle cx="12" cy="12" r="4"/>',
  eye:'<path d="M2 12q10-15 20 0-10 15-20 0Z"/><circle cx="12" cy="12" r="3"/>'
}
export function icon(name, size = 22) {
  return `<svg aria-hidden="true" focusable="false" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${shapes[name]}</svg>`
}
