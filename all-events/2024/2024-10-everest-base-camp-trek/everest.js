/* Everest Base Camp Trek · "Altitude Log"
   Renders the hub (body data-section="") and each day page (data-section="<id>") from event.json
   (via journal.js). A day with "one_page" is one page: its story, then every stop in order, with a sticky strip to jump
   between them. A bigger day (over 100 photos) is an overview of stop cards, and each stop is a sub-page at day-N.html#<stop id>.
   All text comes from event.json: sections, chapters, media. */
(function () {
  const K = EventKit.init();
  if (!K) return;
  const { e, esc, src } = K;
  const sid = document.body.dataset.section || "";
  const S = e.sections || [];
  const sec = S.find(s => s.id === sid);
  const trek = S.find(s => s.everest) || {};
  const k = m => K.order.indexOf(m);
  const stopsOf = s => K.chapters.filter(c => c.section === s.id);
  const countOf = s => stopsOf(s).reduce((n, c) => n + c.items.length, 0);
  const fmt = n => Number(n).toLocaleString("en-IN");
  const MTN = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 20l7-12 4 6 3-4 6 10z"/></svg>';

  /* line icons drawn for this page (no logos) */
  const ICON = {
    plane: '<path d="M2 14l20-7-3 5-9 3-2 5-2-1 1-4-4 1z"/>',
    flower: '<circle cx="12" cy="12" r="2.5"/><path d="M12 3c2 2 2 4 0 6-2-2-2-4 0-6zM12 21c-2-2-2-4 0-6 2 2 2 4 0 6zM3 12c2-2 4-2 6 0-2 2-4 2-6 0zM21 12c-2 2-4 2-6 0 2-2 4-2 6 0zM5.6 5.6c2.8 0 4.2 1.4 4.2 4.2-2.8 0-4.2-1.4-4.2-4.2zM18.4 18.4c-2.8 0-4.2-1.4-4.2-4.2 2.8 0 4.2 1.4 4.2 4.2zM18.4 5.6c0 2.8-1.4 4.2-4.2 4.2 0-2.8 1.4-4.2 4.2-4.2zM5.6 18.4c0-2.8 1.4-4.2 4.2-4.2 0 2.8-1.4 4.2-4.2 4.2z"/>',
    van: '<path d="M2 16V8a2 2 0 0 1 2-2h11l5 5v5z"/><path d="M15 6v5h5M6 11h6"/><circle cx="7" cy="17" r="2"/><circle cx="17" cy="17" r="2"/>',
    momo: '<path d="M4 15c0-5 4-8 8-8s8 3 8 8z"/><path d="M8 9l1.5 3M12 7v4M16 9l-1.5 3M3 15h18M5 18h14"/>',
    moon: '<path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/>',
    palace: '<path d="M3 21h18M4 21V11h16v10M2 11l10-6 10 6M8 21v-5h3v5M13 16h3v5M12 5V2"/>',
    tea: '<path d="M4 9h12v5a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5z"/><path d="M16 10h2a2 2 0 0 1 0 4h-2M8 3c0 1.5 1 1.5 1 3M12 3c0 1.5 1 1.5 1 3M3 21h14"/>',
    wheel: '<rect x="7" y="5" width="10" height="13" rx="2"/><path d="M7 9h10M7 14h10M12 2v3M12 18v4M9 22h6"/>',
    flags: '<path d="M2 5c6 3 14 3 20 0"/><path d="M5 6.2v5l2.5-1.5L10 11V7M12 7.3v5l2.5-1.5L17 12V7M19 6.4v4"/>',
    stupa: '<path d="M12 2v4M10 6h4M9 9h6M7 14a5 5 0 0 1 10 0zM5 14h14v3H5zM3 21h18M6 17v4M18 17v4"/>',
    lotus: '<path d="M12 18c-3-2-4-5-4-8 2 1 3 2 4 4 1-2 2-3 4-4 0 3-1 6-4 8z"/><path d="M12 18c-4 0-7-2-9-5 3 0 5 1 6 2M12 18c4 0 7-2 9-5-3 0-5 1-6 2M4 21h16"/>',
    mountain: '<path d="M2 20l7-12 4 6 3-4 6 10z"/><path d="M7.5 10.5l1.5 1 1.5-1M15 12l1 .8 1-.8"/>',
    camera: '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M8 7l2-3h4l2 3"/><circle cx="12" cy="13.5" r="3.5"/>',
    dog: '<path d="M5 9c0-3 2-5 5-5h2c3 0 5 2 5 5v4a5 5 0 0 1-5 5h-2a5 5 0 0 1-5-5z"/><path d="M5 9L3 14M17 9l2 5M9 10h.01M13 10h.01M10 14h2M11 14v1.5"/>',
    bowl: '<path d="M3 11h18a9 9 0 0 1-18 0zM8 20h8"/><path d="M9 4c0 2 2 2 2 4M13 4c0 2 2 2 2 4"/>',
    snake: '<path d="M4 20c4 0 4-4 8-4s4 4 8 4M6 16c0-3 3-4 6-4s6-1 6-4-3-5-6-4"/><path d="M12 4c-2 0-3 1-3 2"/>',
    om: '<path d="M4 8c2-2 6-2 6 1s-3 3-3 3 4 0 4 3-3 4-5 3M11 14c1-2 4-2 4 1s-2 5-5 6M15 8c1 0 3 1 3 3M16 4c1 .5 2 .5 3 0M17.5 2.5h.01"/>',
    note: '<path d="M6 3h9l4 4v14H6z"/><path d="M15 3v4h4M9 11h7M9 14h7M9 17h4"/>',
    trident: '<path d="M12 3v18M7 5c0 4 2 6 5 6s5-2 5-6M7 5L6 3M17 5l1-2M12 3l-1 2h2zM9 21h6"/>',
    lamp: '<path d="M4 15c2 3 14 3 16 0zM12 15v-2M12 10c-1.5-1.5-1.5-3 0-5 1.5 2 1.5 3.5 0 5zM8 21h8M12 18v3"/>',
    boot: '<path d="M6 3h6v8l6 3c2 1 3 2 3 4v2H3V3z"/><path d="M3 17h18M9 7h3M9 10h3"/>',
    guide: '<circle cx="12" cy="7" r="3.5"/><path d="M5 21c0-4 3-7 7-7s7 3 7 7"/><path d="M8 14l4 4 4-4"/>',
    jeep: '<path d="M3 16v-4l2-5h9l3 5h4v4z"/><path d="M6 7v5h11M10 7v5"/><circle cx="7" cy="17" r="2"/><circle cx="17" cy="17" r="2"/>',
    bridge: '<path d="M2 9c5 6 15 6 20 0M2 9v8M22 9v8M2 15h20"/><path d="M7 12.6V15M12 13.5V15M17 12.6V15"/>',
    yak: '<path d="M6 10c0-2 2-3 5-3h4c3 0 4 2 4 4v3c0 1-1 2-2 2H8c-1.5 0-2-1-2-2z"/><path d="M8 16v4M11 16v4M15 16v4M18 16v4M6 10L3 9l1-3M6 9c-1-1-1-3 0-4"/>',
    heli: '<path d="M3 5h16M11 5v3"/><path d="M6 13c0-3 2-5 6-5h2c3 0 5 2 5 4v2H8c-1 0-2-.5-2-1z"/><path d="M6 12H2M2 10v4M9 14v3M16 14v3M7 17h11"/>',
    flag: '<path d="M5 21V3"/><path d="M5 4h13l-3 4 3 4H5"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2"/>',
    snow: '<path d="M12 2v20M3.3 7l17.4 10M20.7 7L3.3 17"/><path d="M9.5 3.5L12 5l2.5-1.5M9.5 20.5L12 19l2.5 1.5"/>',
    cards: '<rect x="3" y="6" width="10" height="14" rx="1.5" transform="rotate(-10 8 13)"/><rect x="11" y="4" width="10" height="14" rx="1.5"/><path d="M16 9l1.5 2-1.5 2-1.5-2z"/>',
    bird: '<path d="M3 14c3 0 5-2 6-5 1-2 3-3 5-3 2 0 3 1 3 2l3 1-3 1c0 4-3 7-8 7H5z"/><path d="M14 4l1-2M16 5l2-2M13 9h.01M9 17l-2 4M12 17v4"/>',
    fire: '<path d="M12 3c1 4 5 5 5 10a5 5 0 0 1-10 0c0-3 2-4 2-7 2 1 3 3 3 5 1-1 1-3 0-8z"/><path d="M4 21h16"/>'
  };
  const dayLab = s => "Day " + s.no;
  const ic = n => ICON[n] ? `<svg viewBox="0 0 24 24" aria-hidden="true">${ICON[n]}</svg>` : "";

  /* the skyline under each header: a jagged Himalayan ridge with Everest's pyramid */
  const skyline = `<svg class="skyline" viewBox="0 0 1200 110" preserveAspectRatio="none" aria-hidden="true">
    <path fill="#3d5580" d="M0 110V70l60-22 50 18 70-40 60 30 60-20 70 26 80-48 60 32 50-12 70 34 80-40 60 20 70-30 70 36 60-14 80 30 50-16 70 20 30-6v62z"/>
    <path fill="#dfe7f3" d="M0 110V88l90-26 70 18 90-34 60 20 80-40 50 22 40-30 46 34 64 10 90-52 40 26 30-12 70 42 80-24 70 20 90-28 70 22 70-10v74z"/>
    <path fill="#ffffff" d="M712 40l-18 22 14-4 10 10 10-8 14 6zM486 50l-20 20 12-2 8 8 12-8 10 4z"/>
    <path fill="var(--snow)" d="M0 110v-8c200-10 400 4 600-2s400-6 600 2v8z"/></svg>`;

  const media = m => m.type === "video"
    ? `<video src="${src(m.file)}" poster="${src(m.poster)}" width="${m.w}" height="${m.h}" controls playsinline preload="none" aria-label="${esc(m.description)}"></video>`
    : `<div data-k="${k(m)}" tabindex="0" role="button" aria-label="Open photo: ${esc(m.title)}"><img src="${src(m.file)}" width="${m.w}" height="${m.h}" alt="${esc(m.description)}" loading="lazy"></div>`;
  const photo = m => `<figure class="ph reveal" style="flex:${(K.ratio(m) * 10).toFixed(2)} 1 0"><div class="fr">${media(m)}</div>
    <figcaption><b>${esc(m.title)}</b>${esc(m.description)}${m.time || m.location ? `<br><span>${esc([m.time, m.location].filter(Boolean).join(" · "))}</span>` : ""}</figcaption></figure>`;
  const rowsOf = a => { let h = ""; for (let i = 0; i < a.length; i += 2) { const r = a.slice(i, i + 2); h += `<div class="row${r.length === 1 && K.ratio(r[0]) < 1.2 ? " solo" : ""}">${r.map(photo).join("")}</div>`; } return h; };
  const story = t => t.split(/\n{2,}/).filter(Boolean).map(p => `<p>${esc(p)}</p>`).join("");
  const alti = a => a ? `<span class="alti">${MTN}${esc(String(a))}</span>` : "";
  const thumbOf = c => { const m = (c.cover && K.order.find(x => x.file.endsWith("/" + c.cover))) || c.items.find(x => x.type === "photo") || c.items[0];
    // optional per-photo "cover_focus" in event.json (CSS object-position) keeps faces in the cropped card
    return m ? `<img src="${src(m.type === "video" ? m.poster : m.file)}" alt="" loading="lazy"${m.cover_focus ? ` style="object-position:${esc(m.cover_focus)}"` : ""}>` : ""; };
  const count = c => { const v = c.items.filter(m => m.type === "video").length, p = c.items.length - v;
    return [p ? `${p} photo${p > 1 ? "s" : ""}` : "", v ? `${v} video${v > 1 ? "s" : ""}` : ""].filter(Boolean).join(" · "); };

  const bar = `<div class="flags"><div class="bunting" aria-hidden="true"></div><div class="row1">
    <a class="hub" href="index.html">EVEREST <span>BASE CAMP</span></a>
    <nav class="daynav" aria-label="Days of the trip">${S.map(s => s.page
      ? `<a href="${esc(s.page)}" class="${s.id === sid ? "on" : ""}" ${s.id === sid ? 'aria-current="page"' : ""}>${esc(dayLab(s))}</a>`
      : `<span title="Photos to come">${esc(s.short)}</span>`).join("")}</nav></div></div>`;

  function guide(a, title) {
    if (!a) return "";
    const w = a.web || {};
    return `<section class="guide reveal" aria-label="About ${esc(a.tag || title)}">
      <div class="gh"><span class="gi" aria-hidden="true">i</span><div><small>Trail guide · ${esc(a.tag || title)}</small><b>${esc(a.known_for)}</b></div>
        ${w.img ? `<figure><img src="${esc(w.img)}" alt="${esc(w.label || "")}" loading="lazy"><figcaption>${esc(w.label || "")}</figcaption></figure>` : ""}</div>
      <ul>${(a.facts || []).map(f => `<li>${esc(f)}</li>`).join("")}</ul>
      ${a.try ? `<p class="try"><b>Local speciality</b><span>${esc(a.try)}</span></p>` : ""}
      ${a.pano ? `<figure class="pano"><img src="${esc(a.pano.img)}" alt="${esc(a.pano.label)}" loading="lazy"></figure>` : ""}
      <p class="src">${w.img ? `Image: <a href="${esc(w.source)}" target="_blank" rel="noopener">${esc(w.label)}</a> by ${esc(w.credit)}, Wikimedia Commons (${esc(w.license)}). ` : ""}${a.pano ? `Panorama: <a href="${esc(a.pano.source)}" target="_blank" rel="noopener">${esc(a.pano.label)}</a> by ${esc(a.pano.credit)}, Wikimedia Commons (${esc(a.pano.license)}). ` : ""}${w.wiki ? `<a href="${esc(w.wiki)}" target="_blank" rel="noopener">Read more on Wikipedia →</a>` : ""}</p>
    </section>`;
  }
  const crew = c => c.crew ? `<section class="crew reveal"><span class="badge">${ic("guide")}</span><div><small>${esc(c.crew.role)}</small><h3>${esc(c.crew.name)}</h3><p>${esc(c.crew.text)}</p></div></section>` : "";
  const COL = ["var(--fb)", "var(--fr)", "var(--fg)", "var(--saffron)", "var(--night2)"], ROT = [-6, 4, -2, 7, -4];
  const stickers = c => (c.stickers || []).length ? `<ul class="stk reveal" aria-label="Trail stickers">${c.stickers.map((x, n) =>
    `<li style="--r:${ROT[n % 5]}deg;--c:${COL[n % 5]}">${ic(x.i)}<b>${esc(x.t)}</b>${x.s ? `<small>${esc(x.s)}</small>` : ""}</li>`).join("")}</ul>` : "";
  const news = c => { const n = c.news; if (!n) return "";
    return `<section class="news reveal" aria-label="${esc(n.heading)}"><h2><span>${esc(n.heading)}</span><small>${esc(n.date || "")}</small></h2>
      <div class="cols">${n.items.map(x => `<article><small>${esc(x.place || "")}</small><h3>${esc(x.head)}</h3><p>${esc(x.text)}</p>${x.url ? `<a href="${esc(x.url)}" target="_blank" rel="noopener">${esc(x.source || "source")} ↗</a>` : ""}</article>`).join("")}</div></section>`; };

  /* the trail mascot: a cartoon yak in a cap with a backpack, drawn for this page */
  const yak = `<svg viewBox="0 0 320 220" role="img" aria-label="Cartoon yak in a cap with a backpack in front of snowy peaks">
    <path d="M0 170l60-80 40 40 60-100 70 90 40-30 50 80z" fill="#c9d6ea"/><path d="M160 30l-22 36 12-4 10 10 10-8 12 4z" fill="#fff"/>
    <path d="M0 200c80-20 240-20 320 0v20H0z" fill="#8fbf7a"/>
    <g stroke="#18202e" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">
      <path d="M70 150c0-30 25-48 70-48s76 14 76 44c0 18-10 30-26 34H96c-16-4-26-14-26-30z" fill="#5b4636"/>
      <path d="M86 176v26M112 180v24M176 180v24M200 174v26" />
      <path d="M150 104c10-20 40-22 52-6l-6 34h-40z" fill="#2e8b57"/><path d="M160 112h30" />
      <path d="M206 128c4-18 22-28 40-24 18 4 26 22 20 38-5 13-18 20-32 18-16-2-30-14-28-32z" fill="#6b5442"/>
      <path d="M214 112c-10-10-20-12-30-8M258 108c8-12 18-16 28-12" fill="none"/>
      <path d="M226 104c4-10 30-12 38 0z" fill="#c8322b"/><path d="M262 103l14 2" />
      <circle cx="232" cy="130" r="3" fill="#18202e"/><circle cx="252" cy="130" r="3" fill="#18202e"/>
      <path d="M236 146c5 4 12 4 16 0" fill="none"/><ellipse cx="244" cy="150" rx="12" ry="7" fill="#e7c9a5"/>
      <path d="M70 148c-10 4-14 14-10 22" fill="none"/>
    </g>
    <path d="M10 20c50 20 110 20 160 0" stroke="#18202e" stroke-width="1.5" fill="none"/>
    <g>${["#1f5fbf", "#fff", "#c8322b", "#2e8b57", "#f2c230", "#1f5fbf", "#fff"].map((c, i) => { const x = 18 + i * 21, y = 24 + Math.sin((i + 0.5) / 7 * Math.PI) * 8; return `<rect x="${x}" y="${y}" width="15" height="18" fill="${c}" stroke="#18202e" stroke-width="1.2"/>`; }).join("")}</g></svg>`;

  const foot = (next, label) => `<footer class="end"><div class="wrap">
    ${next ? `<a class="next" href="${esc(next.href)}">${esc(label)}: ${esc(next.title)} →</a>` : ""}
    ${e.closing ? `<p class="close">${esc(e.closing)}</p>` : ""}
    <nav>${sid ? `<a href="index.html">Everest trek: all days</a>` : ""}${K.prev ? `<a href="${src(K.prev.page)}">Earlier: ${esc(K.prev.name)}</a>` : ""}<a href="${K.home}">Back to the journal</a>${K.next ? `<a href="${src(K.next.page)}">Next: ${esc(K.next.name)}</a>` : ""}</nav>
    <div class="chips">${K.chipLinks().map(c => `<a href="${c.href}">${esc(c.label)}</a>`).join("")}</div></div></footer>`;

  /* hub: route map. A sketch from approximate coordinates (east–west stretched); numbered pins open the days,
     the ascent is the solid red line, the walk out the dashed blue one, Kathmandu and Manthali sit on cards */
  function routeMap(rm) {
    if (!rm) return "";
    const W = 1000, H = 640, [lo0, lo1, la0, la1] = rm.box;
    const X = lon => 30 + (lon - lo0) / (lo1 - lo0) * (W - 60), Y = lat => 30 + (la1 - lat) / (la1 - la0) * (H - 60);
    const byId = {}; rm.places.forEach(p => byId[p.id] = Object.assign({}, p, { x: X(p.lon) + ((p.shift || [])[0] || 0), y: Y(p.lat) + ((p.shift || [])[1] || 0) }));
    const card = [[40, 430], [40, 530]], CW = 200, CH = 66;
    rm.insets.forEach((c, i) => byId[c.id] = Object.assign({}, c, { x: card[i][0] + CW, y: card[i][1] + CH / 2, inset: i }));
    const secOf = id => S.find(s => s.id === id), pageOf = p => { const s = (p.days || []).map(secOf).find(s => s && s.page); return s ? s.page : ""; };
    const daysTxt = d => { const n = d.map(id => (secOf(id) || {}).no).filter(v => v != null);
      return n.length ? (n.length === 1 ? "Day " : "Days ") + n.join(", ") : ""; };
    const path = ids => ids.map((id, i) => `${i ? "L" : "M"}${byId[id].x.toFixed(1)} ${byId[id].y.toFixed(1)}`).join(" ");
    const shift = (ids, dx, dy) => ids.map((id, i) => `${i ? "L" : "M"}${(byId[id].x + (byId[id].inset != null ? 0 : dx)).toFixed(1)} ${(byId[id].y + (byId[id].inset != null ? 0 : dy)).toFixed(1)}`).join(" ");
    const inUp = rm.up.filter(id => byId[id].inset == null), inDown = rm.down.filter(id => byId[id].inset == null);
    let n = 0; const order = [];
    rm.up.concat(rm.down).forEach(id => { const p = byId[id]; if (p.kind === "pin" && !order.includes(id)) order.push(id); });
    const pins = order.map(id => { const p = byId[id], no = ++n, [dx, dy, an] = p.lab, href = pageOf(p);
      const g = `<circle cx="${p.x}" cy="${p.y}" r="13"/><text class="no" x="${p.x}" y="${p.y + 5}" text-anchor="middle">${no}</text>
        <text class="nm" x="${p.x + dx}" y="${p.y + dy}" text-anchor="${an}">${esc(p.name)}</text><text class="dd" x="${p.x + dx}" y="${p.y + dy + 17}" text-anchor="${an}">${esc(daysTxt(p.days))} · ${fmt(p.alt)} m</text>`;
      return href ? `<a class="pin" href="${esc(href)}"><title>${esc(p.name)}, ${esc(daysTxt(p.days))}</title>${g}</a>` : `<g class="pin">${g}</g>`; }).join("");
    const ways = rm.places.filter(p => p.kind === "way").map(p => { const q = byId[p.id], [dx, dy, an] = p.lab;
      return `<g class="way"><circle cx="${q.x}" cy="${q.y}" r="5"/><text x="${q.x + dx}" y="${q.y + dy}" text-anchor="${an}">${esc(p.name)} <tspan>${fmt(p.alt)} m</tspan></text></g>`; }).join("");
    const peaks = rm.places.filter(p => p.kind === "peak").map(p => { const q = byId[p.id], [dx, dy, an] = p.lab;
      return `<g class="peak"><path d="M${q.x - 16} ${q.y + 9}L${q.x} ${q.y - 16}L${q.x + 16} ${q.y + 9}Z"/><path class="snow" d="M${q.x - 6} ${q.y - 6}L${q.x} ${q.y - 16}L${q.x + 6} ${q.y - 6}L${q.x + 2} ${q.y - 8}L${q.x} ${q.y - 5}L${q.x - 3} ${q.y - 8}Z"/><text x="${q.x + dx}" y="${q.y + dy}" text-anchor="${an}">${esc(p.name)} <tspan>${fmt(p.alt)} m</tspan></text></g>`; }).join("");
    const cards = rm.insets.map((c, i) => { const [x, y] = card[i], href = pageOf(c);
      const g = `<rect x="${x}" y="${y}" width="${CW}" height="${CH}" rx="10"/><text class="nm" x="${x + 14}" y="${y + 26}">${esc(c.name)} <tspan>${fmt(c.alt)} m</tspan></text><text class="dd" x="${x + 14}" y="${y + 48}">${esc(c.note)}</text>`;
      return href ? `<a class="inset" href="${esc(href)}"><title>${esc(c.name)}</title>${g}</a>` : `<g class="inset">${g}</g>`; }).join("");
    const legs = (rm.legs || []).map(([d, r, how]) => `<li><b>${esc(d)}</b><span>${esc(r)}</span><em>${esc(how)}</em></li>`).join("");
    return `<section class="rmap reveal" aria-label="${esc(rm.title)}"><h2>${esc(rm.title)}</h2><p>${esc(rm.text)}</p>
      <p class="rswipe">Swipe the map to see Kathmandu and Manthali ‹</p><div class="rscroll"><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Sketch map of the trek route from Kathmandu to Everest Base Camp and back">
        <defs><pattern id="rmgrid" width="40" height="40" patternUnits="userSpaceOnUse"><path d="M40 0H0V40" fill="none" stroke="#e7edf6"/></pattern></defs>
        <rect width="${W}" height="${H}" fill="url(#rmgrid)"/>
        <g class="comp" transform="translate(60 60)"><path d="M0 -26L8 4L0 -2L-8 4Z"/><text y="22" text-anchor="middle">N</text></g>
        ${peaks}
        <path class="link" d="${path(rm.up.slice(0, rm.up.indexOf(inUp[0]) + 1))}"/>
        <path class="link" d="${path(rm.down.slice(rm.down.indexOf(inDown[inDown.length - 1])))}"/>
        <path class="down" d="${shift(inDown, 6, 4)}"/>
        <path class="up" d="${path(inUp)}"/>
        ${cards}${ways}${pins}
        <g class="key" transform="translate(720 590)"><path class="up" d="M0 0H36"/><text x="44" y="5">Up to Base Camp</text><path class="down" d="M0 24H36"/><text x="44" y="29">The walk out</text></g>
      </svg></div>
      ${legs ? `<ol class="rlegs">${legs}</ol>` : ""}<p class="rnote">${esc(rm.note || "")}</p></section>`;
  }

  /* hub: altitude profile of the whole trip, day cards, Everest guide and the mascot */
  function hub() {
    const W = 1000, H = 300, padL = 50, padR = 30, top = 30, base = 250, maxA = 6000;
    const xs = S.map((s, i) => padL + i * (W - padL - padR) / (S.length - 1));
    const ys = S.map(s => base - (s.alt / maxA) * (base - top));
    const line = S.map((s, i) => `${i ? "L" : "M"}${xs[i].toFixed(1)} ${ys[i].toFixed(1)}`).join(" ");
    const done = S.filter(s => s.page).length;
    const lineDone = S.slice(0, done).map((s, i) => `${i ? "L" : "M"}${xs[i].toFixed(1)} ${ys[i].toFixed(1)}`).join(" ");
    const grid = [0, 2000, 4000, 6000].map(a => { const y = base - a / maxA * (base - top); return `<line x1="${padL - 8}" x2="${W - padR}" y1="${y}" y2="${y}" stroke="#e3e8f1"/><text x="${padL - 12}" y="${y + 4}" text-anchor="end" font-size="11" fill="#8a93a5">${fmt(a)} m</text>`; }).join("");
    const pts = S.map((s, i) => { const lab = dayLab(s), up = i % 2 ? 22 : -14;
      const g = `<circle cx="${xs[i]}" cy="${ys[i]}" r="${s.page ? 8 : 6}" fill="${s.page ? "#f2c230" : "#fff"}" stroke="${s.page ? "#0e1a31" : "#8a93a5"}" stroke-width="2.5" ${s.page ? "" : 'stroke-dasharray="3 2"'}/>
        <text x="${xs[i]}" y="${ys[i] + up}" text-anchor="middle">${esc(lab)}</text><text class="alt" x="${xs[i]}" y="${ys[i] + up + (up > 0 ? 15 : -15)}" text-anchor="middle">${s.page ? "" : "≈"}${fmt(s.alt)} m</text>`;
      return s.page ? `<a class="pt" href="${esc(s.page)}" aria-label="${esc(s.title)}">${g}</a>` : `<g class="pt">${g}</g>`; }).join("");
    const profile = `<section class="profile reveal" aria-label="Altitude profile of the trip"><h2>Altitude log</h2><p>Every day of the trip by the highest point we reached, from 513 m in Manthali to about 5,380 m on Kala Patthar. Tap a day to open it.</p>
      <svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Altitude profile from Kathmandu to Everest Base Camp and back">${grid}
        <path d="${line} L${xs[xs.length - 1]} ${base} L${xs[0]} ${base}Z" fill="#eef3fa"/>
        <path d="${line}" fill="none" stroke="#9aa8c0" stroke-width="2.5" stroke-dasharray="6 5"/>
        <path d="${lineDone}" fill="none" stroke="#c8322b" stroke-width="4"/>${pts}
        <text x="${W - padR}" y="${top - 12}" text-anchor="end" font-size="12" fill="#5b6577">Everest summit, 8,849 m: off the top of this chart</text></svg></section>`;
    const hero = K.order.find(m => src(m.file) === src(e.hero));
    const cards = S.map(s => { const st = stopsOf(s), n = countOf(s), c0 = st[0];
      const inner = `<span class="th">${s.page && c0 ? thumbOf(s.cover ? Object.assign({}, c0, { cover: s.cover }) : c0) : `<svg viewBox="0 0 120 60" aria-hidden="true"><path d="M0 60l30-34 14 14 24-34 22 26 12-8 18 36z" fill="#dfe7f3"/><path d="M68 6l-8 12 5-1 3 4 4-3 5 2z" fill="#fff"/></svg>`}<span class="dayno">${esc(s.no)}</span></span>
        <span class="cb"><b>${esc(s.title)}</b><em>${esc(s.when)} · ${s.page ? "" : "≈"}${fmt(s.alt)} m</em><span>${esc(s.lede || "")}</span>
        <span class="st">${s.page ? `${n} photos &amp; videos · ${st.length} stop${st.length === 1 ? "" : "s"}${s.one_page ? "" : " · sub-pages"}` : "Photos to come"}</span></span>`;
      return `<li class="reveal">${s.page ? `<a class="day" href="${esc(s.page)}">${inner}</a>` : `<div class="day soon">${inner}</div>`}</li>`; }).join("");
    const first = S.find(s => s.page);
    return `${bar}<header class="top"><div class="wrap"><div class="kick"><span>${esc(K.longDate)}</span><span>·</span><span>${esc(e.location)}</span></div>
      <h1>${esc(e.name)}</h1><p class="sub">${esc(e.description)}</p></div>${skyline}</header>
      <main class="wrap">${profile}
        <section class="intro reveal">${hero ? `<figure><div data-k="${k(hero)}" tabindex="0" role="button" aria-label="Open photo: ${esc(hero.title)}"><img src="${src(hero.file)}" width="${hero.w}" height="${hero.h}" alt="${esc(hero.description)}"></div><figcaption>${esc(hero.title)} · ${esc(hero.location || "")}</figcaption></figure>` : ""}
          <div class="story" style="margin:0">${K.paras.map(p => `<p>${esc(p)}</p>`).join("")}${first ? `<p><a href="${esc(first.page)}">Start with ${esc(first.title)} →</a></p>` : ""}</div></section>
        <h2 class="bh">Day by day <small>${done} of ${S.length} legs logged</small></h2><ol class="days">${cards}</ol>
        ${trek.route_map ? routeMap(trek.route_map) : trek.route ? `<h2 class="bh">The route we took <small>Kathmandu to Kala Patthar and back</small></h2><ul class="route">${trek.route.map(([n, a]) => `<li>${esc(n)}<b>${fmt(a)} m</b></li>`).join("")}</ul><p class="rnote">${esc(trek.route_note || "")}</p>` : ""}
        ${trek.cartoon ? `<section class="cartoon reveal" aria-label="Cartoon">${yak}<div><p class="bub">${esc(trek.cartoon.bubble)}</p><small>${esc(trek.cartoon.caption)}</small></div></section>` : ""}
        ${guide(trek.everest, "Everest")}
      </main>${foot(first ? { href: first.page, title: first.title } : null, "Start")}`;
  }

  /* a day is one page: the story, then every stop of the day in order (a sticky strip jumps between them) */
  function dayView() {
    const st = stopsOf(sec), pages = S.filter(s => s.page), next = pages[pages.indexOf(sec) + 1];
    if (!sec.one_page) return subView(st, next);
    const cap = t => t[0].toUpperCase() + t.slice(1);
    const nav = `<nav class="stops" aria-label="Stops on ${esc(sec.title)}"><div class="wrap"><a href="#top" class="on"><i>⌂</i>Top</a>${st.map((c, n) =>
      `<a href="#${esc(c.id)}"><i>${n + 1}</i>${esc(cap(c.title.split(":").pop().trim()))}</a>`).join("")}</div></nav>`;
    const stop = (c, n) => `<section class="stop" id="${esc(c.id)}" aria-label="${esc(c.title)}">
      <header class="sh reveal"><span class="dayno">${n + 1}</span><div><small>Stop ${n + 1} of ${st.length}${c.about && c.about.tag ? " · " + esc(c.about.tag) : ""}</small>
        <h2>${esc(c.title)}</h2><p class="meta">${esc([c.time, count(c)].filter(Boolean).join(" · "))} ${alti(c.alt)}</p>${c.text ? `<p class="lede">${esc(c.text)}</p>` : ""}</div></header>
      ${crew(c)}${guide(c.about, c.title)}${stickers(c)}${news(c)}<div class="photos">${rowsOf(c.items)}</div></section>`;
    const body = `<header class="top" id="top"><div class="wrap"><div class="kick"><span class="dayno">${esc(sec.no)}</span><span>${esc(sec.when)}</span><span>·</span><span>Highest point ${fmt(sec.alt)} m</span><span>·</span><span>${st.length} stops</span></div>
        <h1>${esc(sec.title)}</h1>${sec.lede ? `<p class="sub">${esc(sec.lede)}</p>` : ""}</div>${skyline}</header>
      ${nav}<main class="wrap">${sec.story ? `<article class="story reveal">${story(sec.story)}</article>` : ""}${st.map(stop).join("")}</main>`;
    document.getElementById("app").innerHTML = bar + body + foot(next ? { href: next.page, title: next.title } : { href: "index.html", title: "All days" }, next ? "Next day" : "Back to");
    document.title = `${sec.title} · Everest Base Camp Trek · ${K.journalTitle}`;
    /* the strip scrolls the page without changing the URL hash, and lights the stop in view */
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

  /* a big day: an overview of stop cards, and each stop is its own sub-page at #<stop id> */
  function subView(st, next) {
    const cap = t => t[0].toUpperCase() + t.slice(1), short = c => cap(c.title.split(":").pop().trim());
    const head = (c, i) => `<header class="top" id="top"><div class="wrap"><div class="kick"><span class="dayno">${esc(sec.no)}</span><span>${esc(sec.when)}</span><span>·</span>${c
        ? `<span>Stop ${i + 1} of ${st.length}</span>` : `<span>Highest point ${fmt(sec.alt)} m</span><span>·</span><span>${st.length} stops</span>`}</div>
        ${c ? `<p class="crumb"><a href="${esc(sec.page)}">${esc(sec.title)}</a></p>` : ""}<h1>${esc(c ? c.title : sec.title)}</h1>${!c && sec.lede ? `<p class="sub">${esc(sec.lede)}</p>` : ""}</div>${skyline}</header>`;
    const strip = cur => `<nav class="stops" aria-label="Stops on ${esc(sec.title)}"><div class="wrap"><a href="${esc(sec.page)}" class="${cur < 0 ? "on" : ""}"><i>⌂</i>Overview</a>${st.map((c, n) =>
      `<a href="#${esc(c.id)}" class="${n === cur ? "on" : ""}" ${n === cur ? 'aria-current="page"' : ""}><i>${n + 1}</i>${esc(short(c))}</a>`).join("")}</div></nav>`;
    const cards = `<h2 class="bh">The stops <small>${countOf(sec)} photos &amp; videos</small></h2><ol class="days subs">${st.map((c, n) => `<li class="reveal"><a class="day" href="#${esc(c.id)}">
      <span class="th">${thumbOf(c)}<span class="dayno">${n + 1}</span></span><span class="cb"><b>${esc(c.title)}</b><em>${esc([c.time, c.alt].filter(Boolean).join(" · "))}</em>
      <span>${esc(c.text || "")}</span><span class="st">${count(c)}</span></span></a></li>`).join("")}</ol>`;
    const stopHtml = (c, n) => `<section class="stop" id="s-${esc(c.id)}" aria-label="${esc(c.title)}">
      <header class="sh reveal"><span class="dayno">${n + 1}</span><div><small>Stop ${n + 1} of ${st.length}${c.about && c.about.tag ? " · " + esc(c.about.tag) : ""}</small>
        <p class="meta">${esc([c.time, count(c)].filter(Boolean).join(" · "))} ${alti(c.alt)}</p>${c.text ? `<p class="lede">${esc(c.text)}</p>` : ""}</div></header>
      ${crew(c)}${guide(c.about, c.title)}${stickers(c)}${news(c)}<div class="photos">${rowsOf(c.items)}</div></section>`;
    const pager = n => { const p = st[n - 1], q = st[n + 1];
      return `<nav class="pager" aria-label="More stops">${p ? `<a href="#${esc(p.id)}">← ${esc(short(p))}</a>` : `<a href="${esc(sec.page)}">← Overview</a>`}${q
        ? `<a href="#${esc(q.id)}">${esc(short(q))} →</a>` : next ? `<a href="${esc(next.page)}">${esc(dayLab(next))}: ${esc(next.title.split("·").pop().trim())} →</a>` : `<a href="index.html">All days →</a>`}</nav>`; };
    let first = true;
    const render = () => {
      const id = decodeURIComponent(location.hash.slice(1)), n = st.findIndex(c => c.id === id), c = st[n];
      const body = c ? `${head(c, n)}${strip(n)}<main class="wrap">${stopHtml(c, n)}${pager(n)}</main>`
        : `${head(null)}${strip(-1)}<main class="wrap">${sec.story ? `<article class="story reveal">${story(sec.story)}</article>` : ""}${cards}</main>`;
      document.getElementById("app").innerHTML = bar + body + foot(next ? { href: next.page, title: next.title } : { href: "index.html", title: "All days" }, next ? "Next day" : "Back to");
      document.title = `${c ? c.title + " · " : ""}${sec.title} · Everest Base Camp Trek · ${K.journalTitle}`;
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

  if (!sec) { document.getElementById("app").innerHTML = hub(); document.title = `${e.name} · ${K.journalTitle}`; wire();
    document.querySelectorAll(".rscroll").forEach(d => { d.scrollLeft = d.scrollWidth; }); }
  else dayView();
  EventKit.lightbox(K, { accent: "#f2c230", font: '"Source Serif 4", Georgia, serif', titleFont: '400 1.8rem/1.1 Anton, Impact, sans-serif', bg: "rgba(14,26,49,.96)", radius: 10 });
})();
