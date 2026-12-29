/* Kailash Calling · "Parikrama"
   Renders the hub (body data-section="") and each day page (data-section="d<n>") from event.json (via journal.js).
   A day with "one_page" is one page: its story, then every stop in order, with a sticky strip to jump between them.
   A bigger day (over 100 photos) opens on an overview of stop cards, and each stop is a sub-page at day-N.html#<stop id>.
   All text comes from event.json: sections, chapters, media, hub. */
(function () {
  const K = EventKit.init();
  if (!K) return;
  const { e, esc, src } = K;
  const sid = document.body.dataset.section || "";
  const S = e.sections || [];
  const sec = S.find(s => s.id === sid);
  const H = e.hub || {};
  const k = m => K.order.indexOf(m);
  const stopsOf = s => K.chapters.filter(c => c.section === s.id);
  const countOf = s => stopsOf(s).reduce((n, c) => n + c.items.length, 0);
  const fmt = n => Number(n).toLocaleString("en-IN");
  const dayLab = s => "Day " + s.no;
  const cap = t => t[0].toUpperCase() + t.slice(1);
  const short = c => cap(c.title.split(":").shift().trim());

  /* line icons drawn for this page (no logos) */
  const ICON = {
    trident: '<path d="M12 3v18M7 5c0 4 2 6 5 6s5-2 5-6M7 5L6 3M17 5l1-2M12 3l-1.5 2h3zM9 21h6"/>',
    bull: '<path d="M5 8C3 8 2 6 3 4c1 2 3 2 4 2M19 8c2 0 3-2 2-4-1 2-3 2-4 2"/><path d="M7 7h10l1 4-2 5c-1 3-3 4-4 4s-3-1-4-4l-2-5z"/><path d="M10 16h4M9.5 11h.01M14.5 11h.01"/>',
    lotus: '<path d="M12 18c-3-2-4-5-4-8 2 1 3 2 4 4 1-2 2-3 4-4 0 3-1 6-4 8z"/><path d="M12 18c-4 0-7-2-9-5 3 0 5 1 6 2M12 18c4 0 7-2 9-5-3 0-5 1-6 2M4 21h16"/>',
    om: '<path d="M4 8c2-2 6-2 6 1s-3 3-3 3 4 0 4 3-3 4-5 3M11 14c1-2 4-2 4 1s-2 5-5 6M15 8c1 0 3 1 3 3M16 4c1 .5 2 .5 3 0M17.5 2.5h.01"/>',
    lamp: '<path d="M4 15c2 3 14 3 16 0zM12 15v-2M12 10c-1.5-1.5-1.5-3 0-5 1.5 2 1.5 3.5 0 5zM8 21h8M12 18v3"/>',
    heart: '<path d="M12 20s-7-4.5-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.5-7 10-7 10z"/>',
    gondola: '<path d="M2 4l20 4M12 6v4"/><rect x="6" y="10" width="12" height="9" rx="2"/><path d="M6 14h12M10 10v4M14 10v4"/>',
    cloud: '<path d="M7 18a4 4 0 0 1-.5-8A6 6 0 0 1 18 9a4.5 4.5 0 0 1-1 9z"/>',
    bell: '<path d="M6 17V11a6 6 0 0 1 12 0v6l2 2H4z"/><path d="M10 21h4M12 3v2"/>',
    pot: '<path d="M8 4h8M9 4c0 2-4 3-4 8a7 7 0 0 0 14 0c0-5-4-6-4-8"/><path d="M6 12h12"/>',
    bowl: '<path d="M3 11h18a9 9 0 0 1-18 0zM8 20h8"/><path d="M9 4c0 2 2 2 2 4M13 4c0 2 2 2 2 4"/>',
    eyes: '<path d="M2 12c3-4 6-5 10-5s7 1 10 5c-3 4-6 5-10 5s-7-1-10-5z"/><circle cx="12" cy="12" r="2.5"/><path d="M11 18c0 1.5 2 1.5 2 3"/>',
    monkey: '<circle cx="12" cy="11" r="6"/><circle cx="5" cy="10" r="2"/><circle cx="19" cy="10" r="2"/><path d="M9 14c1 1.5 5 1.5 6 0M10 10h.01M14 10h.01M12 17v4"/>',
    palace: '<path d="M3 21h18M4 21V11h16v10M2 11l10-6 10 6M8 21v-5h3v5M13 16h3v5M12 5V2"/>',
    mask: '<path d="M5 5c3-2 11-2 14 0 1 6-1 13-7 15C6 18 4 11 5 5z"/><path d="M8 10l2 1M16 10l-2 1M9 15c2 1.5 4 1.5 6 0M3 6l2 1M21 6l-2 1"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2"/>',
    bus: '<rect x="3" y="4" width="18" height="13" rx="2"/><path d="M3 11h18M8 4v7M16 4v7"/><circle cx="7" cy="19" r="1.6"/><circle cx="17" cy="19" r="1.6"/>',
    river: '<path d="M3 7c3-2 5 2 9 0s6-2 9 0M3 12c3-2 5 2 9 0s6-2 9 0M3 17c3-2 5 2 9 0s6-2 9 0"/>',
    flag: '<path d="M5 21V3"/><path d="M5 4h13l-3 4 3 4H5"/>',
    passport: '<rect x="5" y="3" width="14" height="18" rx="2"/><circle cx="12" cy="10" r="3"/><path d="M9 16h6"/>',
    pass: '<path d="M2 20l8-12 4 5 3-3 5 10z"/><path d="M10 8V3l4 1.5-4 1.5"/>',
    mountain: '<path d="M2 20l7-12 4 6 3-4 6 10z"/><path d="M7.5 10.5l1.5 1 1.5-1M15 12l1 .8 1-.8"/>',
    yak: '<path d="M6 10c0-2 2-3 5-3h4c3 0 4 2 4 4v3c0 1-1 2-2 2H8c-1.5 0-2-1-2-2z"/><path d="M8 16v4M11 16v4M15 16v4M18 16v4M6 10L3 9l1-3M6 9c-1-1-1-3 0-4"/>',
    water: '<path d="M12 3c3 4 6 7 6 11a6 6 0 0 1-12 0c0-4 3-7 6-11z"/><path d="M9 14a3 3 0 0 0 3 3"/>',
    drop: '<path d="M12 3c3 4 6 7 6 11a6 6 0 0 1-12 0c0-4 3-7 6-11z"/>',
    moon: '<path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/>',
    gate: '<path d="M4 21V9l8-6 8 6v12"/><path d="M9 21v-7a3 3 0 0 1 6 0v7M2 9h20"/>',
    boot: '<path d="M6 3h6v8l6 3c2 1 3 2 3 4v2H3V3z"/><path d="M3 17h18M9 7h3M9 10h3"/>',
    flags: '<path d="M2 5c6 3 14 3 20 0"/><path d="M5 6.2v5l2.5-1.5L10 11V7M12 7.3v5l2.5-1.5L17 12V7M19 6.4v4"/>',
    people: '<circle cx="8" cy="8" r="3"/><circle cx="16" cy="8" r="3"/><path d="M2 20c0-4 3-6 6-6s6 2 6 6M10 20c0-4 3-6 6-6s6 2 6 6"/>',
    snow: '<path d="M12 2v20M3.3 7l17.4 10M20.7 7L3.3 17"/><path d="M9.5 3.5L12 5l2.5-1.5M9.5 20.5L12 19l2.5 1.5"/>',
    shirt: '<path d="M8 3l-5 3 2 4 2-1v12h10V9l2 1 2-4-5-3c0 2-2 3-4 3s-4-1-4-3z"/>',
    damaru: '<path d="M5 3h14L13 12l6 9H5l6-9z"/><path d="M11 12H4M4 12l-2 2M20 12h-7"/>'
  };
  const ic = n => ICON[n] ? `<svg viewBox="0 0 24 24" aria-hidden="true">${ICON[n]}</svg>` : "";

  /* the header mountain: Kailash's north face, snow bands on dark rock, a crescent moon and stars */
  const peak = `<svg class="peak" viewBox="0 0 1200 160" preserveAspectRatio="none" aria-hidden="true">
    <path fill="#2b3c78" d="M0 160V118l120-30 90 22 110-46 80 30 70-12 90 34 40-8 60 16 80-30 70 20 80-26 70 32 60-18 80 22 100-30v86z"/>
    <path fill="#1a2550" d="M380 160l150-92 40-36 30 4 40 34 160 90z"/>
    <path fill="#eef0f7" d="M530 68l40-36 30 4 40 34-20-4-14 8-18-10-22 12-14-6z"/>
    <path fill="#eef0f7" opacity=".85" d="M498 88l30-6 18 6 26-8 30 6 24-6 26 8 20-4 20 8-16 4-20-4-24 6-26-6-24 6-26-6-20 6-22-4-18 4z"/>
    <path fill="#eef0f7" opacity=".7" d="M470 108l28-4 30 6 34-8 36 6 30-6 36 8 30-4 24 6-24 2-30-4-36 6-30-6-36 6-34-6-30 4z"/>
    <path fill="var(--ash)" d="M0 160v-10c200-12 400 4 600-2s400-6 600 2v10z"/></svg>`;
  const moon = `<svg class="moon" viewBox="0 0 120 120" aria-hidden="true"><path d="M78 14a46 46 0 1 0 28 64A38 38 0 1 1 78 14z" fill="#f4e3b0"/>
    <g fill="#fff">${[[12, 20], [30, 60], [100, 18], [90, 96], [8, 90], [60, 6]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.6"/>`).join("")}</g></svg>`;

  const media = m => m.type === "video"
    ? `<video src="${src(m.file)}" poster="${src(m.poster)}" width="${m.w}" height="${m.h}" controls playsinline preload="none" aria-label="${esc(m.description)}"></video>`
    : `<div data-k="${k(m)}" tabindex="0" role="button" aria-label="Open photo: ${esc(m.title)}"><img src="${src(m.file)}" width="${m.w}" height="${m.h}" alt="${esc(m.description)}" loading="lazy"></div>`;
  const photo = m => `<figure class="ph reveal" style="flex:${(K.ratio(m) * 10).toFixed(2)} 1 0"><div class="fr">${media(m)}</div>
    <figcaption><b>${esc(m.title)}</b>${esc(m.description)}${m.time || m.location ? `<span>${esc([m.time, m.location].filter(Boolean).join(" · "))}</span>` : ""}</figcaption></figure>`;
  const rowsOf = a => { let h = ""; for (let i = 0; i < a.length; i += 2) { const r = a.slice(i, i + 2); h += `<div class="row${r.length === 1 && K.ratio(r[0]) < 1.2 ? " solo" : ""}">${r.map(photo).join("")}</div>`; } return h; };
  const story = t => t.split(/\n{2,}/).filter(Boolean).map(p => `<p>${esc(p)}</p>`).join("");
  const alti = a => a ? `<span class="alti">${ic("mountain")}${esc(String(a))}</span>` : "";
  const thumbOf = c => { const m = (c.cover && K.order.find(x => x.file.endsWith("/" + c.cover))) || c.items.find(x => x.type === "photo") || c.items[0];
    return m ? `<img src="${src(m.type === "video" ? m.poster : m.file)}" alt="" loading="lazy">` : ""; };
  const count = c => { const v = c.items.filter(m => m.type === "video").length, p = c.items.length - v;
    return [p ? `${p} photo${p > 1 ? "s" : ""}` : "", v ? `${v} video${v > 1 ? "s" : ""}` : ""].filter(Boolean).join(" · "); };

  const bar = `<div class="tbar"><div class="tri" aria-hidden="true"><i></i><i></i><i></i><b></b></div><div class="row1">
    <a class="hub" href="index.html">${ic("trident")}KAILASH <span>CALLING</span></a>
    <nav class="daynav" aria-label="Days of the yatra">${S.map(s => `<a href="${esc(s.page)}" class="${s.id === sid ? "on" : ""}" ${s.id === sid ? 'aria-current="page"' : ""}>${esc(dayLab(s))}</a>`).join("")}</nav></div></div>`;

  function guide(a, title) {
    if (!a) return "";
    const w = a.web || {};
    return `<section class="guide reveal" aria-label="About ${esc(a.tag || title)}">
      <div class="gh"><span class="gi" aria-hidden="true">${ic("om")}</span><div><small>Yatra guide · ${esc(a.tag || title)}</small><b>${esc(a.known_for)}</b></div>
        ${w.img ? `<figure><img src="${esc(w.img)}" alt="${esc(w.label || "")}" loading="lazy"><figcaption>${esc(w.label || "")}</figcaption></figure>` : ""}</div>
      <ul>${(a.facts || []).map(f => `<li>${esc(f)}</li>`).join("")}</ul>
      ${a.try ? `<p class="try"><b>Local speciality</b><span>${esc(a.try)}</span></p>` : ""}
      <p class="src">${w.img ? `Image: <a href="${esc(w.source)}" target="_blank" rel="noopener">${esc(w.label)}</a> by ${esc(w.credit)}, Wikimedia Commons (${esc(w.license)}). ` : ""}${w.wiki ? `<a href="${esc(w.wiki)}" target="_blank" rel="noopener">Read more on Wikipedia →</a>` : ""}</p>
    </section>`;
  }
  const COL = ["var(--saffron)", "var(--lake)", "var(--kumkum)", "var(--indigo)", "var(--rudra)"], ROT = [-6, 4, -2, 7, -4];
  const stickers = c => (c.stickers || []).length ? `<ul class="stk reveal" aria-label="Yatra stickers">${c.stickers.map((x, n) =>
    `<li style="--r:${ROT[n % 5]}deg;--c:${COL[n % 5]}">${ic(x.i)}<b>${esc(x.t)}</b>${x.s ? `<small>${esc(x.s)}</small>` : ""}</li>`).join("")}</ul>` : "";
  const news = c => { const n = c.news; if (!n) return "";
    return `<section class="news reveal" aria-label="${esc(n.heading)}"><h2><span>${esc(n.heading)}</span><small>${esc(n.date || "")}</small></h2>
      <div class="cols">${n.items.map(x => `<article><small>${esc(x.place || "")}</small><h3>${esc(x.head)}</h3><p>${esc(x.text)}</p>${x.url ? `<a href="${esc(x.url)}" target="_blank" rel="noopener">${esc(x.source || "source")} ↗</a>` : ""}</article>`).join("")}</div></section>`; };

  /* the kora mascot: a cartoon Nandi in a woolly hat with a pilgrim's backpack, drawn for this page */
  const nandi = `<svg viewBox="0 0 320 220" role="img" aria-label="Cartoon of Nandi the bull in a woolly hat and backpack, walking in front of Kailash">
    <path d="M90 150l70-110 70 110z" fill="#cfd6ea"/><path d="M160 40l-22 34 10-3 12 8 12-8 10 3z" fill="#fff"/><path d="M132 96l28-6 28 6-8 4-20-3-20 3z" fill="#fff" opacity=".8"/>
    <path d="M0 196c80-18 240-18 320 0v24H0z" fill="#b9a27a"/>
    <g stroke="#1b2147" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">
      <path d="M60 150c0-26 22-42 64-42s72 12 72 38c0 18-10 28-26 32H86c-16-4-26-12-26-28z" fill="#f1ede4"/>
      <path d="M80 176v22M104 178v22M164 178v22M186 174v22"/>
      <path d="M118 108c4-20 34-24 46-8l-4 30h-38z" fill="#e2711d"/><path d="M126 114h30"/>
      <path d="M196 126c2-18 18-28 36-26 18 2 28 18 24 34-4 14-16 22-32 20-16-2-30-12-28-28z" fill="#f1ede4"/>
      <path d="M204 108c-8-8-14-14-12-24M252 106c8-8 12-16 8-26" fill="none"/>
      <path d="M210 102c6-14 34-14 40 0z" fill="#c0262d"/><circle cx="230" cy="88" r="6" fill="#e8b64c"/>
      <circle cx="220" cy="126" r="3" fill="#1b2147"/><circle cx="240" cy="126" r="3" fill="#1b2147"/>
      <ellipse cx="232" cy="144" rx="12" ry="7" fill="#e9c9b6"/><path d="M226 144h.01M238 144h.01"/>
      <path d="M216 118h28" stroke="#9aa0b5" stroke-width="2"/><path d="M60 146c-12 2-16 12-12 22" fill="none"/>
      <path d="M100 160c8 4 16 4 24 0" fill="none" stroke="#c0262d"/><circle cx="112" cy="166" r="5" fill="#e8b64c"/>
    </g></svg>`;

  const foot = (next, label) => `<footer class="end"><div class="wrap">
    ${next ? `<a class="next" href="${esc(next.href)}">${esc(label)}: ${esc(next.title)} →</a>` : ""}
    ${e.closing ? `<p class="close">${esc(e.closing)}</p>` : ""}
    <nav>${sid ? `<a href="index.html">Kailash Calling: all days</a>` : ""}${K.prev ? `<a href="${src(K.prev.page)}">Earlier: ${esc(K.prev.name)}</a>` : ""}<a href="${K.home}">Back to the journal</a>${K.next ? `<a href="${src(K.next.page)}">Next: ${esc(K.next.name)}</a>` : ""}</nav>
    <div class="chips">${K.chipLinks().map(c => `<a href="${c.href}">${esc(c.label)}</a>`).join("")}</div></div></footer>`;

  /* hub: the kora ring (one bead per day, clockwise round Kailash), day cards, route, guide and the mascot */
  function ring() {
    const C = 300, R = 220, n = S.length;
    const pos = i => { const a = -Math.PI / 2 + i * 2 * Math.PI / n; return [C + R * Math.cos(a), C + R * Math.sin(a), a]; };
    const beads = [...Array(108)].map((_, j) => { const a = j * 2 * Math.PI / 108; return `<circle cx="${(C + R * Math.cos(a)).toFixed(1)}" cy="${(C + R * Math.sin(a)).toFixed(1)}" r="3.2"/>`; }).join("");
    const days = S.map((s, i) => { const [x, y, a] = pos(i), ca = Math.cos(a), lx = C + (R + 32) * ca, ly = C + (R + 34) * Math.sin(a), anc = Math.abs(ca) < .2 ? "middle" : ca > 0 ? "start" : "end";
      const kora = /kora/i.test(s.title);
      return `<a class="bead${kora ? " kora" : ""}" href="${esc(s.page)}" aria-label="${esc(s.title)}"><circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="21"/>
        <text x="${x.toFixed(1)}" y="${(y + 6).toFixed(1)}" text-anchor="middle" class="no">${esc(s.no)}</text>
        <text x="${lx.toFixed(1)}" y="${(ly + 4).toFixed(1)}" text-anchor="${anc}" class="lab">${esc(s.ring || s.title.split("·").pop().split(":")[0].trim())}</text></a>`; }).join("");
    return `<section class="ring reveal" aria-label="The yatra as a kora"><div><h2>The yatra as a kora</h2>
      <p>Pilgrims walk around Kailash clockwise, like the beads of a 108-bead mala slipping through the fingers. Here are our fourteen days the same way, clockwise from the top. The saffron beads are the three days of the kora itself. Tap a bead to open its day.</p></div>
      <svg viewBox="-150 -30 900 660" role="img" aria-label="Ring of fourteen days around a drawing of Mount Kailash">
        <circle cx="${C}" cy="${C}" r="${R}" fill="none" stroke="#d9cfb8" stroke-width="2"/><g fill="#7b3f1e" opacity=".55">${beads}</g>
        <g transform="translate(${C - 120} ${C - 110})"><path d="M0 200L120 30 240 200z" fill="#24346b"/><path d="M120 30l-34 48 14-3 20 12 20-12 14 3z" fill="#fff"/>
          <path d="M70 102l50-8 50 8-12 6-38-5-38 5z" fill="#fff" opacity=".85"/><path d="M46 136l74-10 74 10-14 6-60-6-60 6z" fill="#fff" opacity=".7"/>
          <path d="M120 -4v34M110 0c0 10 4 16 10 16s10-6 10-16" stroke="#e2711d" stroke-width="4" fill="none" stroke-linecap="round"/></g>
        <text x="${C}" y="${C + 128}" text-anchor="middle" class="cap">KAILASH · 6,638 m</text>${days}</svg></section>`;
  }
  function hub() {
    const hero = K.order.find(m => src(m.file) === src(e.hero));
    const cards = S.map(s => { const st = stopsOf(s), n = countOf(s), c0 = st[0];
      const inner = `<span class="th">${c0 ? thumbOf(s.cover ? Object.assign({}, c0, { cover: s.cover }) : (st.find(c => c.cover) || c0)) : ""}<span class="dayno">${esc(s.no)}</span></span>
        <span class="cb"><b>${esc(s.title.split("·").pop().trim())}</b><em>${esc(s.when)} · ${fmt(s.alt)} m</em><span>${esc(s.lede || "")}</span>
        <span class="st">${n} photos &amp; videos · ${st.length} stop${st.length === 1 ? "" : "s"}${s.one_page ? "" : " · sub-pages"}</span></span>`;
      return `<li class="reveal"><a class="day" href="${esc(s.page)}">${inner}</a></li>`; }).join("");
    const first = S[0];
    return `${bar}<header class="top"><div class="wrap">${moon}<div class="kick"><span>${esc(K.longDate)}</span><span>·</span><span>${esc(e.location)}</span></div>
      <h1>${esc(e.name.replace(/\s*\p{Extended_Pictographic}+$/u, ""))}</h1><p class="sub">${esc(e.description)}</p></div>${peak}</header>
      <main class="wrap">${ring()}
        <section class="intro reveal">${hero ? `<figure><div data-k="${k(hero)}" tabindex="0" role="button" aria-label="Open photo: ${esc(hero.title)}"><img src="${src(hero.file)}" width="${hero.w}" height="${hero.h}" alt="${esc(hero.description)}"></div><figcaption>${esc(hero.title)} · ${esc(hero.location || "")}</figcaption></figure>` : ""}
          <div class="story" style="margin:0">${K.paras.map(p => `<p>${esc(p)}</p>`).join("")}<p><a href="${esc(first.page)}">Start with ${esc(first.title)} →</a></p></div></section>
        <h2 class="bh">Day by day <small>${S.length} days · ${K.order.length} photos &amp; videos</small></h2><ol class="days">${cards}</ol>
        ${H.route ? `<h2 class="bh">The road to Kailash <small>Kathmandu to the Dolma La and back</small></h2><ul class="route">${H.route.map(([n, a]) => `<li>${esc(n)}<b>${fmt(a)} m</b></li>`).join("")}</ul><p class="rnote">${esc(H.route_note || "")}</p>` : ""}
        ${H.cartoon ? `<section class="cartoon reveal" aria-label="Cartoon">${nandi}<div><p class="bub">${esc(H.cartoon.bubble)}</p><small>${esc(H.cartoon.caption)}</small></div></section>` : ""}
        ${guide(H.guide, "Kailash")}
      </main>${foot({ href: first.page, title: first.title }, "Start")}`;
  }

  const head = (c, i, st) => `<header class="top" id="top"><div class="wrap">${moon}<div class="kick"><span class="dayno">${esc(sec.no)}</span><span>${esc(sec.when)}</span><span>·</span>${c
      ? `<span>Stop ${i + 1} of ${st.length}</span>` : `<span>Up to ${fmt(sec.alt)} m</span><span>·</span><span>${st.length} stops</span>`}</div>
      ${c ? `<p class="crumb"><a href="${esc(sec.page)}">${esc(sec.title)}</a></p>` : ""}<h1>${esc(c ? c.title : sec.title)}</h1>${!c && sec.lede ? `<p class="sub">${esc(sec.lede)}</p>` : ""}</div>${peak}</header>`;
  const stopHtml = (c, n, st, withTitle) => `<section class="stop" id="${withTitle ? esc(c.id) : "s-" + esc(c.id)}" aria-label="${esc(c.title)}">
      <header class="sh reveal"><span class="dayno">${n + 1}</span><div><small>Stop ${n + 1} of ${st.length}${c.about && c.about.tag ? " · " + esc(c.about.tag) : ""}</small>
        ${withTitle ? `<h2>${esc(c.title)}</h2>` : ""}<p class="meta">${esc([c.time, count(c)].filter(Boolean).join(" · "))} ${alti(c.alt)}</p>${c.text ? `<p class="lede">${esc(c.text)}</p>` : ""}</div></header>
      ${guide(c.about, c.title)}${stickers(c)}${news(c)}<div class="photos">${rowsOf(c.items)}</div></section>`;

  function dayView() {
    const st = stopsOf(sec), next = S[S.indexOf(sec) + 1];
    if (!sec.one_page) return subView(st, next);
    const nav = `<nav class="stops" aria-label="Stops on ${esc(sec.title)}"><div class="wrap"><a href="#top" class="on"><i>ॐ</i>Top</a>${st.map((c, n) =>
      `<a href="#${esc(c.id)}"><i>${n + 1}</i>${esc(short(c))}</a>`).join("")}</div></nav>`;
    const body = `${head(null, 0, st)}${nav}<main class="wrap">${sec.story ? `<article class="story reveal">${story(sec.story)}</article>` : ""}${st.map((c, n) => stopHtml(c, n, st, true)).join("")}</main>`;
    document.getElementById("app").innerHTML = bar + body + foot(next ? { href: next.page, title: next.title } : { href: "index.html", title: "All days" }, next ? "Next day" : "Back to");
    document.title = `${sec.title} · Kailash Calling · ${K.journalTitle}`;
    const links = [...document.querySelectorAll(".stops a")];
    links.forEach(a => a.addEventListener("click", ev => { ev.preventDefault(); const t = document.getElementById(a.getAttribute("href").slice(1));
      if (t) scrollTo({ top: t.getBoundingClientRect().top + scrollY - (a.getAttribute("href") === "#top" ? 0 : 120), behavior: "smooth" }); }));
    const spy = () => { let cur = links[0];
      links.slice(1).forEach(a => { const t = document.getElementById(a.getAttribute("href").slice(1)); if (t && t.getBoundingClientRect().top < 160) cur = a; });
      links.forEach(a => a.classList.toggle("on", a === cur));
      const strip = cur.parentNode, r = strip.getBoundingClientRect(), o = cur.getBoundingClientRect();
      if (o.left < r.left || o.right > r.right) strip.scrollTo({ left: strip.scrollLeft + o.left - r.left - 20, behavior: "smooth" }); };
    addEventListener("scroll", () => requestAnimationFrame(spy), { passive: true });
    wire();
  }

  function subView(st, next) {
    const strip = cur => `<nav class="stops" aria-label="Stops on ${esc(sec.title)}"><div class="wrap"><a href="${esc(sec.page)}" class="${cur < 0 ? "on" : ""}"><i>ॐ</i>Overview</a>${st.map((c, n) =>
      `<a href="#${esc(c.id)}" class="${n === cur ? "on" : ""}" ${n === cur ? 'aria-current="page"' : ""}><i>${n + 1}</i>${esc(short(c))}</a>`).join("")}</div></nav>`;
    const cards = `<h2 class="bh">The stops <small>${countOf(sec)} photos &amp; videos</small></h2><ol class="days subs">${st.map((c, n) => `<li class="reveal"><a class="day" href="#${esc(c.id)}">
      <span class="th">${thumbOf(c)}<span class="dayno">${n + 1}</span></span><span class="cb"><b>${esc(c.title)}</b><em>${esc([c.time, c.alt].filter(Boolean).join(" · "))}</em>
      <span>${esc(c.text || "")}</span><span class="st">${count(c)}</span></span></a></li>`).join("")}</ol>`;
    const pager = n => { const p = st[n - 1], q = st[n + 1];
      return `<nav class="pager" aria-label="More stops">${p ? `<a href="#${esc(p.id)}">← ${esc(short(p))}</a>` : `<a href="${esc(sec.page)}">← Overview</a>`}${q
        ? `<a href="#${esc(q.id)}">${esc(short(q))} →</a>` : next ? `<a href="${esc(next.page)}">${esc(dayLab(next))}: ${esc(next.title.split("·").pop().trim())} →</a>` : `<a href="index.html">All days →</a>`}</nav>`; };
    let first = true;
    const render = () => {
      const id = decodeURIComponent(location.hash.slice(1)), n = st.findIndex(c => c.id === id), c = st[n];
      const body = c ? `${head(c, n, st)}${strip(n)}<main class="wrap">${stopHtml(c, n, st, false)}${pager(n)}</main>`
        : `${head(null, 0, st)}${strip(-1)}<main class="wrap">${sec.story ? `<article class="story reveal">${story(sec.story)}</article>` : ""}${cards}</main>`;
      document.getElementById("app").innerHTML = bar + body + foot(next ? { href: next.page, title: next.title } : { href: "index.html", title: "All days" }, next ? "Next day" : "Back to");
      document.title = `${c ? c.title + " · " : ""}${sec.title} · Kailash Calling · ${K.journalTitle}`;
      const on = document.querySelector(".stops a.on");
      if (on) { const r = on.parentNode; r.scrollLeft = Math.max(0, on.getBoundingClientRect().left - r.getBoundingClientRect().left + r.scrollLeft - 20); }
      if (!first) scrollTo({ top: 0, behavior: "instant" });
      first = false; wire();
    };
    addEventListener("hashchange", render); render();
  }

  /* one video at a time; parts roll on; keyboard opens photos */
  function wire() {
    const dn = document.querySelector(".daynav"), on = dn && dn.querySelector(".on");
    if (on && dn.scrollWidth > dn.clientWidth) dn.scrollLeft = on.offsetLeft - dn.offsetLeft - dn.clientWidth / 2 + on.offsetWidth / 2;
    const vids = [...document.querySelectorAll("video")];
    vids.forEach((v, i) => {
      v.addEventListener("play", () => vids.forEach(o => o !== v && o.pause()));
      v.addEventListener("ended", () => { const nx = vids[i + 1], a = v.getAttribute("src"), b = nx && nx.getAttribute("src");
        if (b && /-\d+-\d+\.mp4$/.test(a) && /-\d+-\d+\.mp4$/.test(b) && a.replace(/-\d+\.mp4$/, "") === b.replace(/-\d+\.mp4$/, "")) { nx.scrollIntoView({ behavior: "smooth", block: "center" }); nx.play(); } });
    });
    document.querySelectorAll("[data-k]").forEach(t => t.addEventListener("keydown", ev => { if (ev.key === "Enter" || ev.key === " ") { ev.preventDefault(); t.click(); } }));
    EventKit.reveal();
  }

  if (!sec) { document.getElementById("app").innerHTML = hub(); document.title = `${e.name} · ${K.journalTitle}`; wire(); }
  else dayView();
  EventKit.lightbox(K, { accent: "#e8b64c", font: '"Alegreya Sans", system-ui, sans-serif', titleFont: '700 1.7rem/1.15 Philosopher, Georgia, serif', bg: "rgba(16,26,58,.96)", radius: 10 });
})();
