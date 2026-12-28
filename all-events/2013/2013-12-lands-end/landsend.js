/* Land's End · "Three Seas Express"
   Renders the hub (body data-section="") and each day page (data-section="d<n>") from event.json (via journal.js).
   A day with "one_page" is one page: its story, then every stop in order, with a sticky strip to jump between them.
   A bigger day (over 100 photos) opens on stop cards, and each stop is a sub-page at day-N.html#<stop id>.
   Every day opens on a yellow Indian Railways station board in three scripts (section.board).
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
  const dayLab = s => "Day " + s.no;
  const short = c => c.title.split(":").shift().trim();

  /* line icons drawn for this page (no logos) */
  const ICON = {
    train: '<rect x="5" y="3" width="14" height="14" rx="3"/><path d="M5 10h14M9 3v7M15 3v7M8 21l2-4M16 21l-2-4"/><circle cx="8.5" cy="13.5" r="1"/><circle cx="15.5" cy="13.5" r="1"/>',
    ticket: '<path d="M3 7h18v3a2 2 0 0 0 0 4v3H3v-3a2 2 0 0 0 0-4z"/><path d="M14 7v10" stroke-dasharray="2 2"/>',
    gopuram: '<path d="M6 21V17h12v4M7 17l1-4h8l1 4M8 13l1-4h6l1 4M9 9l1-4h4l1 4M10 5l2-2 2 2M4 21h16M11 21v-2h2v2"/>',
    waves: '<path d="M2 8c3-2 5 2 8 0s5-2 8 0 3 1 4 0M2 13c3-2 5 2 8 0s5-2 8 0 3 1 4 0M2 18c3-2 5 2 8 0s5-2 8 0 3 1 4 0"/>',
    sunrise: '<path d="M3 18h18M6 18a6 6 0 0 1 12 0M12 4v4M4.5 9.5l2 2M19.5 9.5l-2 2M2 22h20"/>',
    sunset: '<path d="M3 16h18M7 16a5 5 0 0 1 10 0M12 4v4m-2-2l2 2 2-2M5 20h14"/>',
    parrot: '<path d="M14 4c-4 0-7 3-7 7 0 3 1 5 3 7l-2 3h4l1-2c4-1 6-4 6-8V8l3-1-3-2c-1-1-3-1-5-1z"/><circle cx="15" cy="8" r="1"/><path d="M10 12c2 0 4 1 5 3"/>',
    coconut: '<circle cx="11" cy="13" r="7"/><path d="M8 11h.01M11 10h.01M10 13h.01M16 6c1-2 3-3 5-3M17 7l3 1"/>',
    ferry: '<path d="M2 16h20l-3 4H5zM5 16v-5h14v5M8 11V7h8v4M12 7V4"/><path d="M9 13.5h.01M12 13.5h.01M15 13.5h.01"/>',
    statue: '<circle cx="12" cy="4" r="2"/><path d="M10 7h4l1 7h-6zM9 14h6v3H9zM7 17h10v4H7zM11 10l-2 2"/>',
    jasmine: '<circle cx="12" cy="12" r="2"/><path d="M12 10c-1-3 0-6 0-6s1 3 0 6M14 12c3-1 6 0 6 0s-3 1-6 0M12 14c1 3 0 6 0 6s-1-3 0-6M10 12c-3 1-6 0-6 0s3-1 6 0"/>',
    wind: '<path d="M12 12V22M12 12l-1-8 1-2 1 2zM12 12l7 4h2l-1-2zM12 12l-7 4H3l1-2z"/><path d="M9 22h6"/>',
    rock: '<path d="M2 20h20M4 20l3-6 4-2 3 1 4 3 2 4"/><path d="M10 12V8h4v5M9 8h6l-3-3z"/>',
    star: '<path d="M12 2l2.9 6.3 6.9.7-5.2 4.6 1.5 6.8L12 17l-6.1 3.4 1.5-6.8L2.2 9l6.9-.7z"/>',
    saree: '<path d="M6 3h12l-2 18H8z"/><path d="M6 7c4 1 8 1 12 0M8 21c2-6 4-10 9-14"/>',
    lamp: '<path d="M4 15c2 3 14 3 16 0zM12 15v-2M12 10c-1.5-1.5-1.5-3 0-5 1.5 2 1.5 3.5 0 5zM8 21h8M12 18v3"/>',
    bridge: '<path d="M2 14h20M4 14v6M20 14v6M9 14v6M15 14v6M2 14c4-6 16-6 20 0"/><path d="M5 10v4M12 8v6M19 10v4"/>',
    cross: '<path d="M12 3v18M7 8h10M5 21h14"/>',
    lock: '<rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3M12 14v3"/>',
    plate: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><path d="M9 11c1-1 2-1 3 0s2 1 3 0"/>',
    om: '<path d="M4 8c2-2 6-2 6 1s-3 3-3 3 4 0 4 3-3 4-5 3M11 14c1-2 4-2 4 1s-2 5-5 6M15 8c1 0 3 1 3 3M16 4c1 .5 2 .5 3 0M17.5 2.5h.01"/>',
    party: '<path d="M3 21l5-14 9 9zM14 3c0 2 1 3 3 3M19 9c1 0 2 1 2 2M16 2l.5 1.5M21 5l-1.5.5"/>',
    milk: '<path d="M8 3h8v3l2 3v12H6V9l2-3z"/><path d="M6 12h12"/>',
    map: '<path d="M3 6l6-3 6 3 6-3v15l-6 3-6-3-6 3z"/><path d="M9 3v15M15 6v15"/>',
    pin: '<path d="M12 22s7-7 7-12a7 7 0 0 0-14 0c0 5 7 12 7 12z"/><circle cx="12" cy="10" r="2.5"/>'
  };
  const ic = n => ICON[n] ? `<svg viewBox="0 0 24 24" aria-hidden="true">${ICON[n]}</svg>` : "";

  /* header: the three seas in bands, with the Rock Memorial and the Thiruvalluvar statue in silhouette */
  const seas = `<svg class="seas" viewBox="0 0 1200 170" preserveAspectRatio="none" aria-hidden="true">
    <path fill="#1d5a8c" d="M0 170V86c100-10 200 10 300 0s200-10 300 0 200 10 300 0 200-10 300 0v84z"/>
    <path fill="#13889a" d="M0 170v-58c100-8 200 8 300 0s200-8 300 0 200 8 300 0 200-8 300 0v58z"/>
    <path fill="#2bb3a6" d="M0 170v-30c100-6 200 6 300 0s200-6 300 0 200 6 300 0 200-6 300 0v30z"/>
    <g fill="#0b2340">
      <path d="M700 90l10-6h90l12 6 6 6H694z"/><path d="M716 84V62h66v22z"/><path d="M722 62q27-30 54 0z"/><path d="M745 34h8v8h-8z"/>
      <path d="M726 70h6v14h-6zM746 70h6v14h-6zM766 70h6v14h-6z" fill="#13506e"/>
      <path d="M900 94l8-4h44l8 4 4 4h-68z"/><path d="M914 90V74h32v16z"/><path d="M924 74V40l-6-4 4-10h16l4 10-6 4v34z"/><circle cx="930" cy="20" r="7"/>
    </g>
    <path fill="var(--sand)" d="M0 170v-8c200-8 400 4 600-2s400-4 600 2v8z"/></svg>`;
  const sun = `<svg class="sun" viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="34" fill="#ffd27a"/><circle cx="60" cy="60" r="48" fill="none" stroke="#ffd27a" stroke-opacity=".35" stroke-width="6"/></svg>`;

  /* station nameboard: yellow, black letters, three scripts */
  const board = (b, small) => b ? `<div class="board${small ? " sm" : ""}" role="img" aria-label="Station board: ${esc(b[b.length - 1])}">${b.map((t, i) => `<span class="l${i}">${esc(t)}</span>`).join("")}<i></i><i></i></div>` : "";

  const media = m => `<div data-k="${k(m)}" tabindex="0" role="button" aria-label="Open photo: ${esc(m.title)}"><img src="${src(m.file)}" width="${m.w}" height="${m.h}" alt="${esc(m.description)}" loading="lazy"></div>`;
  const photo = m => `<figure class="ph reveal" style="flex:${(K.ratio(m) * 10).toFixed(2)} 1 0"><div class="fr">${media(m)}</div>
    <figcaption><b>${esc(m.title)}</b>${esc(m.description)}${m.time || m.location ? `<span>${esc([m.time, m.location].filter(Boolean).join(" · "))}</span>` : ""}</figcaption></figure>`;
  const rowsOf = a => { let h = ""; for (let i = 0; i < a.length; i += 2) { const r = a.slice(i, i + 2); h += `<div class="row${r.length === 1 && K.ratio(r[0]) < 1.2 ? " solo" : ""}">${r.map(photo).join("")}</div>`; } return h; };
  const story = t => t.split(/\n{2,}/).filter(Boolean).map(p => `<p>${esc(p)}</p>`).join("");
  const thumbOf = c => { const m = (c.cover && K.order.find(x => x.file.endsWith("/" + c.cover))) || c.items[0];
    return m ? `<img src="${src(m.file)}" alt="" loading="lazy">` : ""; };
  const count = c => `${c.items.length} photo${c.items.length > 1 ? "s" : ""}`;

  const bar = `<div class="tbar"><div class="track" aria-hidden="true"></div><div class="row1">
    <a class="hub" href="index.html">${ic("train")}LAND'S <span>END</span></a>
    <nav class="daynav" aria-label="Days of the trip">${S.map(s => `<a href="${esc(s.page)}" class="${s.id === sid ? "on" : ""}" ${s.id === sid ? 'aria-current="page"' : ""}>${esc(dayLab(s))}</a>`).join("")}</nav></div></div>`;

  function guide(a, title) {
    if (!a) return "";
    const w = a.web || {};
    return `<section class="guide reveal" aria-label="About ${esc(a.tag || title)}">
      <div class="gh"><span class="gi" aria-hidden="true">${ic(a.icon || "pin")}</span><div><small>Station guide · ${esc(a.tag || title)}</small><b>${esc(a.known_for)}</b></div>
        ${w.img ? `<figure><img src="${esc(w.img)}" alt="${esc(w.label || "")}" loading="lazy"><figcaption>${esc(w.label || "")}</figcaption></figure>` : ""}</div>
      <ul>${(a.facts || []).map(f => `<li>${esc(f)}</li>`).join("")}</ul>
      ${a.try ? `<p class="try"><b>Local speciality</b><span>${esc(a.try)}</span></p>` : ""}
      <p class="src">${w.img ? `Image: <a href="${esc(w.source)}" target="_blank" rel="noopener">${esc(w.label)}</a> by ${esc(w.credit)}, Wikimedia Commons (${esc(w.license)}). ` : ""}${w.wiki ? `<a href="${esc(w.wiki)}" target="_blank" rel="noopener">Read more on Wikipedia →</a>` : ""}</p>
    </section>`;
  }
  const COL = ["var(--bay)", "var(--rail)", "var(--saffron)", "var(--ocean)", "var(--arab)"], ROT = [-6, 4, -2, 7, -4];
  const stickers = c => (c.stickers || []).length ? `<ul class="stk reveal" aria-label="Stickers">${c.stickers.map((x, n) =>
    `<li style="--r:${ROT[n % 5]}deg;--c:${COL[n % 5]}">${ic(x.i)}<b>${esc(x.t)}</b>${x.s ? `<small>${esc(x.s)}</small>` : ""}</li>`).join("")}</ul>` : "";
  const news = c => { const n = c.news; if (!n) return "";
    return `<section class="news reveal" aria-label="${esc(n.heading)}"><h2><span>${esc(n.heading)}</span><small>${esc(n.date || "")}</small></h2>
      <div class="cols">${n.items.map(x => `<article><small>${esc(x.place || "")}</small><h3>${esc(x.head)}</h3><p>${esc(x.text)}</p>${x.url ? `<a href="${esc(x.url)}" target="_blank" rel="noopener">${esc(x.source || "source")} ↗</a>` : ""}</article>`).join("")}</div></section>`; };

  /* the mascot: a cartoon fortune-telling parrot drawing a card, drawn for this page */
  const parrot = `<svg viewBox="0 0 320 230" role="img" aria-label="Cartoon of a green fortune-telling parrot pulling a card that says Happy 2014 out of a row of cards">
    <rect x="0" y="196" width="320" height="34" fill="#e7c98f"/><path d="M0 196h320" stroke="#1b2a3a" stroke-width="3"/>
    <g stroke="#1b2a3a" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">
      ${[0, 1, 2, 3, 4].map(i => `<rect x="${20 + i * 22}" y="${150 - (i % 2) * 4}" width="34" height="48" rx="3" fill="${["#f6efe0", "#fbe3a1", "#f6efe0", "#fbe3a1", "#f6efe0"][i]}"/>`).join("")}
      <rect x="196" y="164" width="96" height="34" rx="4" fill="#c0392b"/><path d="M200 172h88" stroke="#f1c40f"/>
      <path d="M232 164c-30-6-46-40-30-70 10-18 34-26 52-16 16 9 20 26 16 42-4 18-12 34-38 44z" fill="#3fae49"/>
      <path d="M262 84c10-8 26-6 30 4-6 2-12 8-14 14-4-8-10-14-16-18z" fill="#d8402f"/><path d="M276 96c4 4 4 10 0 14" fill="none"/>
      <circle cx="250" cy="90" r="9" fill="#fff"/><circle cx="252" cy="90" r="4" fill="#1b2a3a"/>
      <path d="M218 118c-14 10-22 24-24 40" fill="none"/><path d="M214 104c-10-4-20 2-22 12 8-2 16 0 22 6" fill="#2e8b3a"/>
      <path d="M232 160l-10 22M240 160l4 20" fill="none"/><path d="M226 112c8 4 18 4 26-2" fill="none" stroke="#111" stroke-width="4"/>
      <g transform="rotate(-14 176 120)"><rect x="148" y="92" width="58" height="76" rx="4" fill="#fff"/><path d="M156 106h42" stroke="#c0392b"/></g>
    </g>
    <text x="176" y="152" text-anchor="middle" transform="rotate(-14 176 120)" font-family="Teko, sans-serif" font-size="26" fill="#c0392b">2014</text>
    <text x="176" y="126" text-anchor="middle" transform="rotate(-14 176 120)" font-family="Teko, sans-serif" font-size="15" fill="#1b2a3a">HAPPY</text></svg>`;

  const foot = (next, label) => `<footer class="end"><div class="wrap">
    ${next ? `<a class="next" href="${esc(next.href)}">${esc(label)}: ${esc(next.title)} →</a>` : ""}
    ${e.closing ? `<p class="close">${esc(e.closing)}</p>` : ""}
    <nav>${sid ? `<a href="index.html">Land's End: all days</a>` : ""}${K.prev ? `<a href="${src(K.prev.page)}">Earlier: ${esc(K.prev.name)}</a>` : ""}<a href="${K.home}">Back to the journal</a>${K.next ? `<a href="${src(K.next.page)}">Next: ${esc(K.next.name)}</a>` : ""}</nav>
    <div class="chips">${K.chipLinks().map(c => `<a href="${c.href}">${esc(c.label)}</a>`).join("")}</div></div></footer>`;

  /* hub map: the route drawn as a railway line down the tip of the peninsula, from lat/lon */
  function map() {
    const P = (lat, lon) => [((lon - 74.4) * 70 + 10).toFixed(1), ((13.4 - lat) * 70 + 4).toFixed(1)];
    const poly = a => a.map(([la, lo]) => P(la, lo).join(",")).join(" ");
    const land = [[13.4, 74.6], [12.87, 74.84], [12.0, 75.2], [11.25, 75.78], [10.53, 76.05], [9.97, 76.24], [9.3, 76.4], [8.88, 76.6], [8.48, 76.92], [8.25, 77.2], [8.08, 77.55], [8.2, 77.78], [8.48, 78.12], [8.8, 78.15], [9.12, 78.4], [9.25, 78.85], [9.27, 79.12], [9.24, 79.22], [9.17, 79.43], [9.26, 79.25], [9.33, 79.05], [9.55, 79.0], [9.85, 79.15], [10.28, 79.38], [10.3, 79.85], [10.8, 79.85], [11.5, 79.78], [11.93, 79.83], [12.6, 80.2], [13.08, 80.29], [13.4, 80.33], [13.4, 74.6]];
    const lanka = [[9.82, 80.08], [9.6, 80.45], [9.0, 80.95], [8.5, 81.25], [8.0, 81.55], [7.3, 81.86], [6.4, 81.7], [6.0, 80.6], [6.4, 79.95], [7.4, 79.8], [8.3, 79.82], [9.0, 79.92], [9.82, 80.08]];
    const R = H.map || [], line = R.filter(r => r.line !== false);
    const legs = (H.legs || []).map(l => `<polyline class="leg ${esc(l.kind)}" points="${l.pts.map(n => { const r = R.find(x => x.id === n); return P(r.lat, r.lon).join(","); }).join(" ")}"/>`).join("");
    const dots = R.map(r => { const [x, y] = P(r.lat, r.lon), d = r.day ? S.find(s => s.no === String(r.day)) : null, lx = r.dx || 10, anc = lx < 0 ? "end" : "start";
      const g = `<circle cx="${x}" cy="${y}" r="${d ? 11 : 5}"/>${d ? `<text class="no" x="${x}" y="${(+y + 5).toFixed(1)}" text-anchor="middle">${esc(d.no)}</text>` : ""}<text class="lab" x="${(+x + (d ? lx * 1.6 : lx)).toFixed(1)}" y="${(+y + 5 + (r.dy || 0)).toFixed(1)}" text-anchor="${anc}">${esc(r.name)}</text>`;
      return d ? `<a class="stn day" href="${esc(d.page)}" aria-label="${esc(d.title)}">${g}</a>` : `<g class="stn">${g}</g>`; }).join("");
    const lab = (t, la, lo, c) => { const [x, y] = P(la, lo); return `<text class="sea ${c}" x="${x}" y="${y}" text-anchor="middle">${t}</text>`; };
    return `<section class="map reveal" aria-label="Route map"><div><h2>Mysuru to the Land's End</h2>
      <p>${esc(H.map_note || "")}</p>
      <ul class="key"><li><i class="k rail"></i>By train</li><li><i class="k road"></i>By road</li></ul></div>
      <svg viewBox="0 0 520 530" role="img" aria-label="Map of southern India with the route from Mysuru to Kanyakumari and back">
        <rect width="520" height="530" class="water"/>
        <polygon class="land" points="${poly(land)}"/><polygon class="land lk" points="${poly(lanka)}"/>
        ${lab("ARABIAN SEA", 9.6, 75.4, "arab")}${lab("BAY OF BENGAL", 11.6, 80.6, "bay")}${lab("INDIAN OCEAN", 7.4, 77.4, "ocean")}${lab("SRI LANKA", 7.6, 80.8, "lk")}
        ${legs}${dots}</svg></section>`;
  }

  function hub() {
    const hero = K.order.find(m => src(m.file) === src(e.hero));
    const cards = S.map(s => { const st = stopsOf(s), n = countOf(s), c0 = st.find(c => c.cover) || st[0];
      const inner = `<span class="th">${c0 ? thumbOf(s.cover ? Object.assign({}, c0, { cover: s.cover }) : c0) : ""}${board(s.board, true)}</span>
        <span class="cb"><b>${esc(s.title.split("·").pop().trim())}</b><em>${esc(dayLab(s))} · ${esc(s.when)}</em><span>${esc(s.lede || "")}</span>
        <span class="st">${n} photos · ${st.length} stop${st.length === 1 ? "" : "s"}${s.one_page ? "" : " · sub-pages"}</span></span>`;
      return `<li class="reveal"><a class="day" href="${esc(s.page)}">${inner}</a></li>`; }).join("");
    const first = S[0];
    return `${bar}<header class="top"><div class="wrap">${sun}<div class="kick"><span>${esc(K.longDate)}</span><span>·</span><span>${esc(e.location)}</span></div>
      <h1>${esc(e.name.replace(/\s*\p{Extended_Pictographic}+$/u, ""))}</h1><p class="sub">${esc(e.description)}</p></div>${seas}</header>
      <main class="wrap">${map()}
        <section class="intro reveal">${hero ? `<figure><div data-k="${k(hero)}" tabindex="0" role="button" aria-label="Open photo: ${esc(hero.title)}"><img src="${src(hero.file)}" width="${hero.w}" height="${hero.h}" alt="${esc(hero.description)}"></div><figcaption>${esc(hero.title)} · ${esc(hero.location || "")}</figcaption></figure>` : ""}
          <div class="story" style="margin:0">${K.paras.map(p => `<p>${esc(p)}</p>`).join("")}<p><a href="${esc(first.page)}">Start with ${esc(first.title)} →</a></p></div></section>
        <h2 class="bh">Day by day <small>${S.length} days · ${K.order.length} photos</small></h2><ol class="days">${cards}</ol>
        ${H.route ? `<h2 class="bh">The timetable <small>every stop on the way</small></h2><ol class="route">${H.route.map(([n, w]) => `<li><b>${esc(n)}</b><span>${esc(w)}</span></li>`).join("")}</ol>` : ""}
        ${H.cartoon ? `<section class="cartoon reveal" aria-label="Cartoon">${parrot}<div><p class="bub">${esc(H.cartoon.bubble)}</p><small>${esc(H.cartoon.caption)}</small></div></section>` : ""}
        ${guide(H.guide, "Kanyakumari")}
      </main>${foot({ href: first.page, title: first.title }, "Start")}`;
  }

  const head = (c, i, st) => `<header class="top" id="top"><div class="wrap">${sun}${board(sec.board)}<div class="kick"><span class="dayno">${esc(sec.no)}</span><span>${esc(sec.when)}</span><span>·</span>${c
      ? `<span>Stop ${i + 1} of ${st.length}</span>` : `<span>${st.length} stop${st.length === 1 ? "" : "s"}</span>`}</div>
      ${c ? `<p class="crumb"><a href="${esc(sec.page)}">${esc(sec.title)}</a></p>` : ""}<h1>${esc(c ? c.title : sec.title)}</h1>${!c && sec.lede ? `<p class="sub">${esc(sec.lede)}</p>` : ""}</div>${seas}</header>`;
  const stopHtml = (c, n, st, withTitle) => `<section class="stop" id="${withTitle ? esc(c.id) : "s-" + esc(c.id)}" aria-label="${esc(c.title)}">
      <header class="sh reveal"><span class="dayno">${n + 1}</span><div><small>Stop ${n + 1} of ${st.length}${c.about && c.about.tag ? " · " + esc(c.about.tag) : ""}</small>
        ${withTitle ? `<h2>${esc(c.title)}</h2>` : ""}<p class="meta">${esc([c.time, count(c)].filter(Boolean).join(" · "))}</p>${c.text ? `<p class="lede">${esc(c.text)}</p>` : ""}</div></header>
      ${guide(c.about, c.title)}${stickers(c)}${news(c)}<div class="photos">${rowsOf(c.items)}</div></section>`;

  function dayView() {
    const st = stopsOf(sec), next = S[S.indexOf(sec) + 1];
    if (!sec.one_page) return subView(st, next);
    const nav = `<nav class="stops" aria-label="Stops on ${esc(sec.title)}"><div class="wrap"><a href="#top" class="on"><i>↑</i>Top</a>${st.map((c, n) =>
      `<a href="#${esc(c.id)}"><i>${n + 1}</i>${esc(short(c))}</a>`).join("")}</div></nav>`;
    const body = `${head(null, 0, st)}${nav}<main class="wrap">${sec.story ? `<article class="story reveal">${story(sec.story)}</article>` : ""}${st.map((c, n) => stopHtml(c, n, st, true)).join("")}</main>`;
    document.getElementById("app").innerHTML = bar + body + foot(next ? { href: next.page, title: next.title } : { href: "index.html", title: "All days" }, next ? "Next day" : "Back to");
    document.title = `${sec.title} · Land's End · ${K.journalTitle}`;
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
    const strip = cur => `<nav class="stops" aria-label="Stops on ${esc(sec.title)}"><div class="wrap"><a href="${esc(sec.page)}" class="${cur < 0 ? "on" : ""}"><i>↑</i>Overview</a>${st.map((c, n) =>
      `<a href="#${esc(c.id)}" class="${n === cur ? "on" : ""}" ${n === cur ? 'aria-current="page"' : ""}><i>${n + 1}</i>${esc(short(c))}</a>`).join("")}</div></nav>`;
    const cards = `<h2 class="bh">The stops <small>${countOf(sec)} photos</small></h2><ol class="days subs">${st.map((c, n) => `<li class="reveal"><a class="day" href="#${esc(c.id)}">
      <span class="th">${thumbOf(c)}<span class="dayno">${n + 1}</span></span><span class="cb"><b>${esc(c.title)}</b><em>${esc(c.time || "")}</em>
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
      document.title = `${c ? c.title + " · " : ""}${sec.title} · Land's End · ${K.journalTitle}`;
      const on = document.querySelector(".stops a.on");
      if (on) { const r = on.parentNode; r.scrollLeft = Math.max(0, on.getBoundingClientRect().left - r.getBoundingClientRect().left + r.scrollLeft - 20); }
      if (!first) scrollTo({ top: 0, behavior: "instant" });
      first = false; wire();
    };
    addEventListener("hashchange", render); render();
  }

  function wire() {
    const dn = document.querySelector(".daynav"), on = dn && dn.querySelector(".on");
    if (on && dn.scrollWidth > dn.clientWidth) dn.scrollLeft = on.offsetLeft - dn.offsetLeft - dn.clientWidth / 2 + on.offsetWidth / 2;
    document.querySelectorAll("[data-k]").forEach(t => t.addEventListener("keydown", ev => { if (ev.key === "Enter" || ev.key === " ") { ev.preventDefault(); t.click(); } }));
    EventKit.reveal();
  }

  if (!sec) { document.getElementById("app").innerHTML = hub(); document.title = `${e.name} · ${K.journalTitle}`; wire(); }
  else dayView();
  EventKit.lightbox(K, { accent: "#f5c518", font: '"Hind Madurai", system-ui, sans-serif', titleFont: '500 2rem/1.05 Teko, Impact, sans-serif', bg: "rgba(8,30,52,.96)", radius: 6 });
})();
