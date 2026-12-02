/* ==========================================================================
   G0291 - CONSTRUCTION SITE SIMULATOR
   Crisp Cartoon SVG Icon Library (100% ASCII-safe, zero emoji mojibake)
   ========================================================================== */

const ICONS = (() => {
  const wrap = (svgBody, sizeClass = 'ico-md', viewBox = '0 0 48 48') =>
    `<svg class="svg-ico ${sizeClass}" viewBox="${viewBox}" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${svgBody}</svg>`;

  const map = {
    // UI & Navigation Icons
    soundOn: (sz) => wrap(`
      <path d="M8 18h8l10-8v28l-10-8H8z" fill="#2563eb" stroke="#1e3a8a" stroke-width="2.5" stroke-linejoin="round"/>
      <path d="M31 17c3 3 3 11 0 14M36 12c6 6 6 18 0 24" fill="none" stroke="#16a34a" stroke-width="3.2" stroke-linecap="round"/>
    `, sz),
    soundOff: (sz) => wrap(`
      <path d="M8 18h8l10-8v28l-10-8H8z" fill="#64748b" stroke="#334155" stroke-width="2.5" stroke-linejoin="round"/>
      <path d="M31 18l10 12M41 18L31 30" stroke="#dc2626" stroke-width="3.5" stroke-linecap="round"/>
    `, sz),
    trophy: (sz) => wrap(`
      <path d="M14 10h20v11c0 6-4.5 10-10 10s-10-4-10-10V10z" fill="#facc15" stroke="#b45309" stroke-width="2.5"/>
      <path d="M14 13H8c0 6 3 9 6 9M34 13h6c0 6-3 9-6 9" fill="none" stroke="#d97706" stroke-width="2.5"/>
      <rect x="20" y="31" width="8" height="5" fill="#d97706"/>
      <rect x="15" y="36" width="18" height="5" rx="2" fill="#92400e"/>
    `, sz),
    chart: (sz) => wrap(`
      <rect x="7" y="24" width="8" height="16" rx="2" fill="#38bdf8" stroke="#0369a1" stroke-width="2"/>
      <rect x="20" y="14" width="8" height="26" rx="2" fill="#fbbf24" stroke="#b45309" stroke-width="2"/>
      <rect x="33" y="8" width="8" height="32" rx="2" fill="#4ade80" stroke="#15803d" stroke-width="2"/>
    `, sz),
    rocket: (sz) => wrap(`
      <path d="M24 6c8 6 10 16 8 24H16c-2-8 0-18 8-24z" fill="#f97316" stroke="#9a3412" stroke-width="2.5"/>
      <circle cx="24" cy="19" r="4.5" fill="#bae6fd" stroke="#0369a1" stroke-width="2"/>
      <path d="M16 24l-6 6 6 2M32 24l6 6-6 2" fill="#ef4444" stroke="#991b1b" stroke-width="2"/>
      <path d="M20 32l4 10 4-10z" fill="#fde047"/>
    `, sz),
    book: (sz) => wrap(`
      <rect x="8" y="8" width="16" height="30" rx="3" fill="#38bdf8" stroke="#075985" stroke-width="2.5"/>
      <rect x="24" y="8" width="16" height="30" rx="3" fill="#7dd3fc" stroke="#075985" stroke-width="2.5"/>
      <path d="M13 16h6M13 22h6M29 16h6M29 22h6" stroke="#0c4a6e" stroke-width="2.2" stroke-linecap="round"/>
    `, sz),
    helmet: (sz) => wrap(`
      <path d="M9 28c0-10 6.5-17 15-17s15 7 15 17H9z" fill="#facc15" stroke="#b45309" stroke-width="2.5"/>
      <rect x="6" y="27" width="36" height="6" rx="3" fill="#eab308" stroke="#a16207" stroke-width="2"/>
      <rect x="21" y="11" width="6" height="16" rx="2" fill="#fef08a"/>
    `, sz),
    coin: (sz) => wrap(`
      <circle cx="24" cy="24" r="16" fill="#facc15" stroke="#b45309" stroke-width="2.8"/>
      <circle cx="24" cy="24" r="11" fill="none" stroke="#fef08a" stroke-width="2.2"/>
      <text x="24" y="29" text-anchor="middle" font-size="16" font-weight="900" fill="#92400e" font-family="Nunito,sans-serif">C</text>
    `, sz),
    star: (sz) => wrap(`
      <polygon points="24,5 29.5,17 42,18.5 32.5,27 35,40 24,33.5 13,40 15.5,27 6,18.5 18.5,17" fill="#fbbf24" stroke="#b45309" stroke-width="2.4" stroke-linejoin="round"/>
    `, sz),
    clock: (sz) => wrap(`
      <circle cx="24" cy="25" r="16" fill="#ffffff" stroke="#0284c7" stroke-width="3"/>
      <rect x="20" y="5" width="8" height="4" rx="1.5" fill="#0284c7"/>
      <path d="M24 15v10l7 4" fill="none" stroke="#ef4444" stroke-width="3" stroke-linecap="round"/>
    `, sz),
    cash: (sz) => wrap(`
      <rect x="6" y="13" width="36" height="22" rx="4" fill="#4ade80" stroke="#15803d" stroke-width="2.5"/>
      <circle cx="24" cy="24" r="6" fill="#bbf7d0" stroke="#15803d" stroke-width="2"/>
      <text x="24" y="28" text-anchor="middle" font-size="12" font-weight="900" fill="#14532d" font-family="Nunito,sans-serif">$</text>
    `, sz),
    hint: (sz) => wrap(`
      <path d="M16 20a8 8 0 1116 0c0 4-3 6-4 9h-8c-1-3-4-5-4-9z" fill="#fde047" stroke="#b45309" stroke-width="2.5"/>
      <rect x="19" y="31" width="10" height="4" rx="1.5" fill="#94a3b8"/>
      <rect x="20" y="36" width="8" height="3" rx="1.5" fill="#64748b"/>
    `, sz),
    pause: (sz) => wrap(`
      <rect x="12" y="10" width="9" height="28" rx="3" fill="#334155"/>
      <rect x="27" y="10" width="9" height="28" rx="3" fill="#334155"/>
    `, sz),
    restart: (sz) => wrap(`
      <path d="M36 20a13 13 0 10-3 13" fill="none" stroke="#0369a1" stroke-width="4" stroke-linecap="round"/>
      <polygon points="38,10 39,22 28,19" fill="#0369a1"/>
    `, sz),
    bolt: (sz) => wrap(`
      <polygon points="27,5 12,26 23,26 20,43 36,21 25,21" fill="#facc15" stroke="#b45309" stroke-width="2.2" stroke-linejoin="round"/>
    `, sz),
    wrench: (sz) => wrap(`
      <path d="M31 9a9 9 0 00-10 11L10 31a4 4 0 006 6l11-11a9 9 0 0011-10l-5 5-4-4 5-5z" fill="#94a3b8" stroke="#334155" stroke-width="2.5" stroke-linejoin="round"/>
    `, sz),
    lock: (sz) => wrap(`
      <path d="M16 21v-5a8 8 0 0116 0v5" fill="none" stroke="#475569" stroke-width="4" stroke-linecap="round"/>
      <rect x="11" y="21" width="26" height="19" rx="4" fill="#94a3b8" stroke="#334155" stroke-width="2.5"/>
      <circle cx="24" cy="30" r="3" fill="#1e293b"/>
    `, sz),
    check: (sz) => wrap(`
      <circle cx="24" cy="24" r="17" fill="#22c55e" stroke="#15803d" stroke-width="2.5"/>
      <path d="M15 24l6 6 12-12" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
    `, sz),
    warn: (sz) => wrap(`
      <polygon points="24,7 43,39 5,39" fill="#facc15" stroke="#b45309" stroke-width="2.5" stroke-linejoin="round"/>
      <rect x="22" y="18" width="4" height="11" rx="2" fill="#92400e"/>
      <circle cx="24" cy="33.5" r="2.3" fill="#92400e"/>
    `, sz),
    dice: (sz) => wrap(`
      <rect x="8" y="8" width="32" height="32" rx="7" fill="#fff" stroke="#1e293b" stroke-width="2.8"/>
      <circle cx="17" cy="17" r="3" fill="#ef4444"/><circle cx="31" cy="17" r="3" fill="#1e293b"/>
      <circle cx="24" cy="24" r="3" fill="#1e293b"/>
      <circle cx="17" cy="31" r="3" fill="#1e293b"/><circle cx="31" cy="31" r="3" fill="#ef4444"/>
    `, sz),
    shop: (sz) => wrap(`
      <path d="M7 12h6l4 18h20l4-12H15" fill="none" stroke="#0369a1" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/>
      <circle cx="19" cy="36" r="3.5" fill="#1e293b"/><circle cx="34" cy="36" r="3.5" fill="#1e293b"/>
    `, sz),

    // Materials
    cement: (sz) => wrap(`
      <path d="M13 13l5-5h12l5 5v25a3 3 0 01-3 3H16a3 3 0 01-3-3V13z" fill="#cbd5e1" stroke="#475569" stroke-width="2.5"/>
      <rect x="16" y="20" width="16" height="10" rx="2" fill="#64748b"/>
      <text x="24" y="27.5" text-anchor="middle" font-size="7.5" font-weight="900" fill="#fff" font-family="Nunito,sans-serif">CEM</text>
    `, sz),
    sand: (sz) => wrap(`
      <path d="M5 38Q16 14 24 14t19 24H5z" fill="#fbbf24" stroke="#b45309" stroke-width="2.5" stroke-linejoin="round"/>
      <circle cx="18" cy="29" r="1.5" fill="#92400e"/><circle cx="26" cy="24" r="1.5" fill="#92400e"/><circle cx="30" cy="32" r="1.5" fill="#92400e"/>
    `, sz),
    bricks: (sz) => wrap(`
      <rect x="6" y="26" width="17" height="11" rx="2" fill="#ef4444" stroke="#991b1b" stroke-width="2"/>
      <rect x="25" y="26" width="17" height="11" rx="2" fill="#dc2626" stroke="#991b1b" stroke-width="2"/>
      <rect x="15" y="13" width="18" height="11" rx="2" fill="#f87171" stroke="#991b1b" stroke-width="2"/>
    `, sz),
    steel: (sz) => wrap(`
      <path d="M10 11h28v6H28v14h10v6H10v-6h10V17H10z" fill="#60a5fa" stroke="#1e40af" stroke-width="2.5" stroke-linejoin="round"/>
    `, sz),

    // Machines
    crane: (sz) => wrap(`
      <rect x="12" y="10" width="6" height="31" fill="#f59e0b" stroke="#92400e" stroke-width="2"/>
      <rect x="6" y="12" width="36" height="6" rx="2" fill="#fbbf24" stroke="#92400e" stroke-width="2"/>
      <line x1="34" y1="18" x2="34" y2="29" stroke="#334155" stroke-width="2.5"/>
      <path d="M31 29a3 3 0 006 0" fill="none" stroke="#334155" stroke-width="2.5"/>
      <rect x="7" y="38" width="16" height="4" rx="1" fill="#475569"/>
    `, sz),
    mixer: (sz) => wrap(`
      <ellipse cx="22" cy="23" rx="14" ry="11" transform="rotate(-18 22 23)" fill="#fb923c" stroke="#9a3412" stroke-width="2.5"/>
      <rect x="10" y="21" width="24" height="4" transform="rotate(-18 22 23)" fill="#fff"/>
      <path d="M10 35h26" stroke="#334155" stroke-width="4" stroke-linecap="round"/>
      <circle cx="15" cy="39" r="3.5" fill="#1e293b"/><circle cx="31" cy="39" r="3.5" fill="#1e293b"/>
    `, sz),
    truck: (sz) => wrap(`
      <polygon points="6,16 27,13 27,31 6,31" fill="#facc15" stroke="#a16207" stroke-width="2.2" stroke-linejoin="round"/>
      <path d="M27 20h10l5 6v5H27z" fill="#ef4444" stroke="#991b1b" stroke-width="2.2" stroke-linejoin="round"/>
      <rect x="30" y="22" width="7" height="5" fill="#bae6fd"/>
      <circle cx="14" cy="34" r="5" fill="#1e293b"/><circle cx="35" cy="34" r="5" fill="#1e293b"/>
    `, sz),

    // Level Icons
    lvl1: (sz) => wrap(`
      <rect x="7" y="29" width="34" height="10" rx="2" fill="#94a3b8" stroke="#475569" stroke-width="2.2"/>
      <path d="M16 10l12 12M28 10l-4 4 8 8 4-4z" stroke="#334155" stroke-width="3" fill="#f59e0b" stroke-linecap="round"/>
    `, sz),
    lvl2: (sz) => wrap(`
      <rect x="8" y="13" width="32" height="26" rx="2" fill="#ea580c" stroke="#9a3412" stroke-width="2.5"/>
      <path d="M8 21h32M8 29h32M24 13v8M16 21v8M32 21v8M24 29v10" stroke="#fed7aa" stroke-width="2"/>
    `, sz),
    lvl3: (sz) => wrap(`
      <polygon points="24,8 42,24 6,24" fill="#ea580c" stroke="#9a3412" stroke-width="2.5" stroke-linejoin="round"/>
      <rect x="11" y="24" width="26" height="16" fill="#fed7aa" stroke="#9a3412" stroke-width="2.5"/>
      <rect x="19" y="28" width="10" height="12" fill="#38bdf8" stroke="#0369a1" stroke-width="2"/>
    `, sz),
    lvl4: (sz) => wrap(`
      <rect x="12" y="11" width="24" height="31" rx="2" fill="#38bdf8" stroke="#0369a1" stroke-width="2.5"/>
      <polygon points="15,11 24,4 33,11" fill="#facc15" stroke="#b45309" stroke-width="2"/>
      <rect x="17" y="16" width="5" height="5" fill="#fef08a"/><rect x="26" y="16" width="5" height="5" fill="#fef08a"/>
      <rect x="17" y="24" width="5" height="5" fill="#fef08a"/><rect x="26" y="24" width="5" height="5" fill="#fef08a"/>
      <rect x="21" y="33" width="6" height="9" fill="#0f172a"/>
    `, sz),

    // Medals
    bronze: (sz) => wrap(`
      <path d="M16 6l6 14h4L32 6z" fill="#ef4444"/><circle cx="24" cy="29" r="12" fill="#d97706" stroke="#78350f" stroke-width="2.5"/>
      <text x="24" y="34" text-anchor="middle" font-size="13" font-weight="900" fill="#fff" font-family="Nunito,sans-serif">3</text>
    `, sz),
    silver: (sz) => wrap(`
      <path d="M16 6l6 14h4L32 6z" fill="#3b82f6"/><circle cx="24" cy="29" r="12" fill="#cbd5e1" stroke="#475569" stroke-width="2.5"/>
      <text x="24" y="34" text-anchor="middle" font-size="13" font-weight="900" fill="#1e293b" font-family="Nunito,sans-serif">2</text>
    `, sz),
    gold: (sz) => wrap(`
      <path d="M16 6l6 14h4L32 6z" fill="#dc2626"/><circle cx="24" cy="29" r="12" fill="#facc15" stroke="#a16207" stroke-width="2.5"/>
      <text x="24" y="34" text-anchor="middle" font-size="13" font-weight="900" fill="#78350f" font-family="Nunito,sans-serif">1</text>
    `, sz),
    diamond: (sz) => wrap(`
      <polygon points="14,10 34,10 42,21 24,41 6,21" fill="#38bdf8" stroke="#0369a1" stroke-width="2.5" stroke-linejoin="round"/>
      <polygon points="14,10 24,21 34,10" fill="#bae6fd"/>
      <polygon points="6,21 24,21 24,41" fill="#0ea5e9"/>
    `, sz),

    // Character & Worker Portraits
    charRex: (sz) => portrait('#facc15', '#ff7043', '#fed7aa', false, sz),
    charMaya: (sz) => portrait('#38bdf8', '#2563eb', '#fde68a', true, sz),
    charBarnaby: (sz) => portrait('#fb923c', '#16a34a', '#fed7aa', false, sz),
    charSunny: (sz) => portrait('#4ade80', '#ec4899', '#fde68a', true, sz),
    wExcavator: (sz) => portrait('#facc15', '#ca8a04', '#fed7aa', false, sz),
    wBrick: (sz) => portrait('#facc15', '#dc2626', '#fed7aa', false, sz),
    wHelper: (sz) => portrait('#60a5fa', '#2563eb', '#fde68a', false, sz),
    wSteel: (sz) => portrait('#38bdf8', '#4f46e5', '#fed7aa', true, sz),
    wRoofer: (sz) => portrait('#f97316', '#0d9488', '#fed7aa', false, sz),
    wFinisher: (sz) => portrait('#ec4899', '#9333ea', '#fde68a', true, sz)
  };

  function portrait(hatColor, vestColor, skinColor, glasses, sz) {
    return wrap(`
      <circle cx="24" cy="24" r="21" fill="#eef5ff" stroke="#bfdbfe" stroke-width="2"/>
      <path d="M11 43c2-9 24-9 26 0z" fill="${vestColor}"/>
      <rect x="19" y="34" width="10" height="9" fill="#fde047"/>
      <circle cx="24" cy="23" r="9.5" fill="${skinColor}"/>
      <path d="M13 19c0-7 5-11 11-11s11 4 11 11H13z" fill="${hatColor}" stroke="#78350f" stroke-width="1.8"/>
      <rect x="11" y="18" width="26" height="3.5" rx="1.5" fill="${hatColor}" stroke="#78350f" stroke-width="1.4"/>
      <circle cx="20.5" cy="23.5" r="1.5" fill="#1e293b"/>
      <circle cx="27.5" cy="23.5" r="1.5" fill="#1e293b"/>
      ${glasses ? '<rect x="17.5" y="21.5" width="5.5" height="4" rx="1" fill="none" stroke="#1e293b" stroke-width="1.3"/><rect x="25" y="21.5" width="5.5" height="4" rx="1" fill="none" stroke="#1e293b" stroke-width="1.3"/>' : ''}
      <path d="M20.5 27.5c2 2 5 2 7 0" fill="none" stroke="#9a3412" stroke-width="1.8" stroke-linecap="round"/>
    `, sz);
  }

  function get(name, sizeClass = 'ico-md') {
    const fn = map[name];
    return fn ? fn(sizeClass) : map.helmet(sizeClass);
  }

  return { get };
})();
