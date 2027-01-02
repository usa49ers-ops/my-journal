/* India Trip for Our 25th Wedding Anniversary · "Forts & Pagris"
   Renders the hub (body data-section="") and each city page (data-section="<id>") from event.json (via journal.js).
   Every city is one page (a one_page section): its story, an optional city guide, then every stop in order with a
   sticky strip to jump between them. All text comes from event.json: sections, chapters, media, hub. */
(function () {
  const K = EventKit.init();
  if (!K) return;
  const { e, esc, src } = K;
  const sid = document.body.dataset.section || "";
  const S = e.sections || [];
  const sec = S.find(s => s.id === sid);
  const hubData = e.hub || {};
  const k = m => K.order.indexOf(m);
  const stopsOf = s => K.chapters.filter(c => c.section === s.id);
  const countOf = s => stopsOf(s).reduce((n, c) => n + c.items.length, 0);
  const cap = t => t ? t[0].toUpperCase() + t.slice(1) : t;
  if (sec) document.documentElement.style.setProperty("--city", sec.pagri || "#d6457a");
  if (sec && sec.ink) document.documentElement.style.setProperty("--cityink", sec.ink);

  /* line icons drawn for this page (no logos) */
  const ICON = {
    bean: '<ellipse cx="12" cy="12" rx="6.5" ry="9" transform="rotate(30 12 12)"/><path d="M15.5 4.5c-4 3-3 9-7 15"/>',
    bottle: '<path d="M10 2h4v5l2 3v11a1 1 0 0 1-1 1H9a1 1 0 0 1-1-1V10l2-3z"/><path d="M8 13h8v5H8z"/>',
    plane: '<path d="M2 14l20-7-3 5-9 3-2 5-2-1 1-4-4 1z"/>',
    bag: '<rect x="4" y="8" width="16" height="12" rx="2"/><path d="M9 8V5h6v3M4 13h16"/>',
    mask: '<path d="M4 9c3-1 13-1 16 0v5c-3 3-13 3-16 0z"/><path d="M4 10H2v3l2 1M20 10h2v3l-2 1M8 11h8M8 13.5h8"/>',
    car: '<path d="M3 16v-4l2-5h12l3 5h1v4z"/><path d="M5.5 12h14"/><circle cx="7.5" cy="17" r="2"/><circle cx="16.5" cy="17" r="2"/>',
    chai: '<path d="M5 9h11v4a5 5 0 0 1-5 5h-1a5 5 0 0 1-5-5z"/><path d="M16 10h2a2 2 0 0 1 0 4h-2M8 3c0 2 2 2 2 4M12 3c0 2 2 2 2 4M4 21h14"/>',
    temple: '<path d="M12 2l3 5H9zM8 7h8v3H8zM6 10h12v11H6zM3 21h18M10 21v-5h4v5"/>',
    sun: '<circle cx="12" cy="13" r="4"/><path d="M12 4v2M4 13H2M22 13h-2M6 7l1.5 1.5M18 7l-1.5 1.5M3 19h18"/>',
    dog: '<path d="M6 9c0-3 2-5 5-5h2c3 0 5 2 5 5v4a5 5 0 0 1-5 5h-2a5 5 0 0 1-5-5z"/><path d="M6 9L4 14M18 9l2 5M10 10h.01M14 10h.01M11 14h2"/>',
    ticket: '<path d="M3 7h18v4a2 2 0 0 0 0 3v4H3v-4a2 2 0 0 0 0-3z"/><path d="M14 7v11" stroke-dasharray="2 2"/>',
    minaret: '<path d="M10 22V8h4v14M9 8h6M10 13h4M10 18h4M12 8V5M11 5h2a1 1 0 0 0-2 0M7 22h10"/>',
    river: '<path d="M2 8c3-2 5 2 8 0s5-2 8 0 3 1 4 0M2 13c3-2 5 2 8 0s5-2 8 0 3 1 4 0M2 18c3-2 5 2 8 0s5-2 8 0 3 1 4 0"/>',
    camera: '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M8 7l2-3h4l2 3"/><circle cx="12" cy="13.5" r="3.5"/>',
    thali: '<circle cx="12" cy="12" r="9"/><circle cx="8" cy="9" r="2"/><circle cx="14" cy="8" r="2"/><circle cx="16.5" cy="13" r="2"/><circle cx="9" cy="15" r="2.5"/>',
    fire: '<path d="M12 3c1 4 5 5 5 10a5 5 0 0 1-10 0c0-3 2-4 2-7 2 1 3 3 3 5 1-1 1-3 0-8z"/><path d="M5 21l14-3M5 18l14 3"/>',
    leaf: '<path d="M12 21C5 17 4 10 6 4c4 0 10 2 12 7 1 4-2 8-6 10z"/><path d="M12 21c-1-5-2-9-5-13"/>',
    carrot: '<path d="M4 20l6-14 8 8z"/><path d="M14 8l3-5M16 10l5-2M15 9l4-4M8 12l2 2M7 15l2 2"/>',
    onion: '<path d="M12 4c-1 3-7 6-7 11a7 6 0 0 0 14 0c0-5-6-8-7-11z"/><path d="M12 4V2M10 20c-2-3-2-8 2-12M14 20c2-3 2-8-2-12"/>',
    rickshaw: '<path d="M3 16V8l3-3h9l2 5h3v6z"/><path d="M6 5v5h11M3 12h6"/><circle cx="7" cy="17" r="2"/><circle cx="17" cy="17" r="2"/>',
    earring: '<path d="M12 2v4"/><circle cx="12" cy="8" r="2"/><path d="M7 15c0-3 2-5 5-5s5 2 5 5z"/><path d="M8 15l-1 4M12 15v5M16 15l1 4"/>',
    bird: '<path d="M3 14c3 0 5-2 6-5 1-2 3-3 5-3 2 0 3 1 3 2l3 1-3 1c0 4-3 7-8 7H5z"/><path d="M13 9h.01M9 17l-2 4M12 17v4"/>',
    elephant: '<path d="M4 18v-6a6 6 0 0 1 6-6h4a6 6 0 0 1 6 6v3c0 2-1 3-2 3"/><path d="M8 18v-3M12 18v-3M16 18v-3M20 12c0 4 1 7-1 9M7 9a3 3 0 0 0-3 3M15 10h.01"/>',
    clapper: '<path d="M3 10h18v10H3z"/><path d="M3 10l2-5 16-1 -1 5M8 5l-1 5M13 4.5l-1 5.5M18 4l-1 6"/>',
    star: '<path d="M12 3l2.6 5.6 6 .7-4.5 4.1 1.2 6L12 16.5 6.7 19.4l1.2-6L3.4 9.3l6-.7z"/>',
    arch: '<path d="M4 21V11a8 8 0 0 1 16 0v10"/><path d="M8 21v-9a4 4 0 0 1 8 0v9M2 21h20"/>',
    mirror: '<path d="M12 2l3 5-3 5-3-5zM12 12l3 5-3 5-3-5zM2 12l5-3 5 3-5 3zM12 12l5-3 5 3-5 3z"/>',
    turban: '<path d="M4 14c0-6 4-9 8-9s8 3 8 9z"/><path d="M4 14c3-3 13-3 16 0M5 11c4-2 10-2 14 0M7 7c3 1 7 4 9 7M12 5c1-2 3-3 5-2"/><path d="M8 14v3a4 4 0 0 0 8 0v-3"/>',
    spice: '<path d="M6 9h12l-1 11H7z"/><path d="M8 9c0-3 2-5 4-5s4 2 4 5M9 13h6M9.5 16h5"/>',
    fabric: '<path d="M4 4h12l4 4v12H4z"/><path d="M16 4v4h4M8 9l2 2-2 2-2-2zM14 13l2 2-2 2-2-2zM8 16h.01M14 9h.01"/>',
    gem: '<path d="M6 4h12l4 6-10 11L2 10z"/><path d="M2 10h20M9 4l-2 6 5 11 5-11-2-6"/>',
    ring: '<circle cx="12" cy="15" r="6"/><path d="M9 5h6l-3 4zM12 9v0"/><circle cx="12" cy="15" r="3.5"/>',
    rat: '<path d="M3 16c0-4 4-7 9-7 4 0 6 2 7 4l2 1-2 1c-1 2-3 3-6 3H6"/><path d="M6 17c-3 0-4 2-3 4M16 12h.01M13 9.5a2 2 0 0 1 3-1"/>',
    nope: '<circle cx="12" cy="12" r="9"/><path d="M5.6 5.6l12.8 12.8"/>',
    shoe: '<path d="M3 17v-6l5 1 4 3 6 1c2 0 3 1 3 2v1H3z"/><path d="M8 12l1-4M3 20h18"/>',
    pin: '<path d="M12 21s-7-6-7-12a7 7 0 0 1 14 0c0 6-7 12-7 12z"/><circle cx="12" cy="9" r="2.5"/>',
    camel: '<path d="M3 9l2-2h2l1 2v3c2 0 3-4 5-4s2 3 4 3 2-2 3-1l1 3-2 1v7M7 12v8M10 13v7M16 14v6M19 14v6"/>',
    dune: '<path d="M2 19c4-6 8-6 11-2 2-3 5-5 9-2M2 21h20"/><circle cx="17" cy="6" r="2.5"/>',
    jeep: '<path d="M3 16v-5h3l2-4h8v4h4l1 5z"/><path d="M8 7v4M3 11h18"/><circle cx="7.5" cy="17" r="2"/><circle cx="16.5" cy="17" r="2"/>',
    tent: '<path d="M2 20L12 4l10 16z"/><path d="M12 4v16M9 20l3-6 3 6"/>',
    drum: '<ellipse cx="12" cy="7" rx="7" ry="3"/><path d="M5 7v10c0 1.7 3.1 3 7 3s7-1.3 7-3V7M5 9l7 9 7-9"/>',
    fort: '<path d="M3 21V9h3V7h2v2h2V7h4v2h2V7h2v2h3v12z"/><path d="M10 21v-5a2 2 0 0 1 4 0v5M3 13h18"/>',
    puppet: '<path d="M8 2l2 6M16 2l-2 6"/><circle cx="12" cy="9" r="2.5"/><path d="M9 4c1-1 5-1 6 0M7 21l2-9h6l2 9z"/><path d="M9 14l-3-2M15 14l3-2"/>',
    lake: '<path d="M2 15c3-2 5 2 8 0s5-2 8 0 3 1 4 0M2 19c3-2 5 2 8 0s5-2 8 0 3 1 4 0"/><path d="M8 12V7a4 4 0 0 1 8 0v5M6 12h12"/>',
    boat: '<path d="M3 15h18l-3 4H6z"/><path d="M12 15V4l6 9h-6M8 10l4-3"/>',
    guitar: '<path d="M14 10l6-6M18 3l3 3"/><path d="M14 10a4 4 0 0 0-5-1 4 4 0 0 1-5 4 4 4 0 0 0 5 6 4 4 0 0 1 4-5 4 4 0 0 0 1-4z"/><circle cx="9.5" cy="14.5" r="1.5"/>',
    medal: '<path d="M8 2h8l-2 7h-4z"/><circle cx="12" cy="15" r="6"/><path d="M12 11.5l1 2.2 2.4.3-1.8 1.6.5 2.4-2.1-1.2-2.1 1.2.5-2.4-1.8-1.6 2.4-.3z"/>',
    tank: '<path d="M3 15h18v2a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><path d="M6 15v-3h10v3M9 12V9h5v3M14 10h8"/><circle cx="7" cy="17" r="1"/><circle cx="12" cy="17" r="1"/><circle cx="17" cy="17" r="1"/>',
    flag: '<path d="M5 21V3"/><path d="M5 4h14v4H5M5 8h14v4H5"/><circle cx="12" cy="8" r="1.5"/>',
    razor: '<path d="M4 20l9-9"/><path d="M11 9l4-6 6 6-6 4z"/><path d="M13 11l-2-2"/>',
    packet: '<path d="M6 3h12l-1 3v12l1 3H6l1-3V6z"/><path d="M8 9h8M8 13h8M10 16h4"/>',
    clock: '<path d="M9 22V9h6v13M7 22h10M9 9l3-6 3 6"/><circle cx="12" cy="13" r="2.2"/><path d="M12 13v-1.2M12 13h1"/>',
    ball: '<circle cx="12" cy="12" r="9"/><path d="M12 7l4 3-1.5 4.5h-5L8 10z"/><path d="M12 7V3M16 10l4-1.5M14.5 14.5l2.5 3.5M9.5 14.5L7 18M8 10L4 8.5"/>',
    trophy: '<path d="M8 3h8v6a4 4 0 0 1-8 0z"/><path d="M8 5H5a3 3 0 0 0 3 4M16 5h3a3 3 0 0 1-3 4M12 13v4M8 21h8M9 17h6v4H9z"/>',
    bike: '<circle cx="6" cy="17" r="3"/><circle cx="18" cy="17" r="3"/><path d="M6 17l4-6h5l3 6M10 11l-1-3H7M15 11l1-3h2M12 14h3"/>',
    zip: '<path d="M2 3l20 7"/><path d="M11 6.2v3.3M9.5 9.5h3l-.5 2.5h-2z"/><circle cx="11" cy="14" r="1.6"/><path d="M11 15.6v3.4M8.5 21.5l2.5-2.5 2.5 2.5M8.5 17h5"/>',
    gondola: '<path d="M2 3l20 4"/><path d="M12 5v4"/><rect x="6" y="9" width="12" height="11" rx="2.5"/><path d="M6 14h12M10 9.5v4.5M14 9.5v4.5"/>',
    palace: '<path d="M3 21h18M4 21V11h16v10M8 11V8a4 4 0 0 1 8 0v3M12 4V2M7 21v-4a1.5 1.5 0 0 1 3 0v4M14 21v-4a1.5 1.5 0 0 1 3 0v4M3 11h2M19 11h2"/>',
    trishul: '<path d="M12 22V5M7 3v5a5 5 0 0 0 10 0V3M12 2l-1.5 3h3zM10 14h4"/>',
    horse: '<path d="M5 21l1-7 3-3h6l2-4 1-3 2 3 1 3-2 1-1 2v8M9 21v-5M15 21v-5M5 14c-2 0-3 1-3 3"/>',
    fountain: '<path d="M12 14V5M12 5c-3 0-5 2-6 5M12 5c3 0 5 2 6 5M12 2v3"/><path d="M4 14h16l-2 6H6z"/>',
    monkey: '<circle cx="12" cy="10" r="5"/><circle cx="6" cy="9" r="1.8"/><circle cx="18" cy="9" r="1.8"/><path d="M10 9h.01M14 9h.01M10 12.5c1 1 3 1 4 0M8 15l-2 6h12l-2-6M18 19c3 0 4-2 3-4"/>',
    mountain: '<path d="M2 20l6-10 4 6 3-4 7 8z"/><path d="M8 10l2 3"/>',
    diya: '<path d="M3 14h18c-1 4-5 6-9 6s-8-2-9-6z"/><path d="M12 11c-2-2-1-5 0-7 1 2 2 5 0 7zM18 14l3-2"/>',
    lotus: '<path d="M12 20c-3-3-3-9 0-13 3 4 3 10 0 13z"/><path d="M12 20c-5 0-8-4-8-8 4 0 7 3 8 8zM12 20c5 0 8-4 8-8-4 0-7 3-8 8zM3 20h18"/>',
    bat: '<path d="M14 3l3 3-9 9-3-1-1-3z"/><path d="M4 17l-2 2 3 3 2-2M4.5 16.5l3 3"/><circle cx="18" cy="17" r="2.5"/>',
    fish: '<path d="M2 12c3-5 9-6 14-3l5-3-1 6 1 6-5-3c-5 3-11 2-14-3z"/><path d="M7 11h.01M11 9c1 2 1 4 0 6"/>',
    palm: '<path d="M12 21c0-6 1-10 3-13"/><path d="M15 8c-2-3-6-3-9-1 3 0 5 1 6 3M15 8c1-3 5-4 8-2-3 0-5 1-6 3M15 8c3-1 6 1 7 4M15 8c-3 0-6 2-7 5M4 21h16"/>',
    church: '<path d="M12 2v4M10 4h4M8 10l4-4 4 4v11H8zM4 21v-7l4-3M20 21v-7l-4-3M11 21v-4h2v4M3 21h18"/>',
    scooter: '<circle cx="6" cy="18" r="2.5"/><circle cx="18" cy="18" r="2.5"/><path d="M8.5 18h7M6 15.5l2-5h4l3 7.5M16 6h2l-3 9.5M15 6l-1-2"/>',
    train: '<rect x="5" y="3" width="14" height="14" rx="3"/><path d="M5 10h14M9 21l2-4M15 21l-2-4M8.5 13.5h.01M15.5 13.5h.01"/>',
    cake: '<path d="M4 20h16v-8H4zM4 14.5h16M4 17h16M7 12V9M12 12V9M17 12V9"/><path d="M7 7c-1-1 0-2 0-3 1 1 1 2 0 3zM12 7c-1-1 0-2 0-3 1 1 1 2 0 3zM17 7c-1-1 0-2 0-3 1 1 1 2 0 3z"/>',
    wave: '<path d="M2 16c2-3 4-3 6 0s4 3 6 0 4-3 6 0M2 11c2-3 4-3 6 0s4 3 6 0 4-3 6 0"/><path d="M14 6c2-2 5-2 7 1"/>',
    heart: '<path d="M12 20s-8-5-8-11a4.5 4.5 0 0 1 8-2.5A4.5 4.5 0 0 1 20 9c0 6-8 11-8 11z"/>',
    house: '<path d="M3 11l9-7 9 7M5 9.5V20h14V9.5M10 20v-5h4v5M7.5 12h2M14.5 12h2"/>'
  };
  const ic = n => ICON[n] ? `<svg viewBox="0 0 24 24" aria-hidden="true">${ICON[n]}</svg>` : "";

  /* a fort wall with merlons, two bastions and a chhatri, along the bottom of each header */
  const fort = `<svg class="fort" viewBox="0 0 1200 120" preserveAspectRatio="none" aria-hidden="true">
    <path fill="#b9743e" d="M0 120V70h30v-12h20v12h30v-12h20v12h30v-12h20v12h30v-12h20v12h40V40l10-10h50l10 10v30h40v-12h20v12h30v-12h20v12h30v-12h20v12h30v-12h20v12h40V54l12-14h12l-2-8a18 18 0 0 1 36 0l-2 8h12l12 14v16h40v-12h20v12h30v-12h20v12h30v-12h20v12h40V36l10-10h50l10 10v34h30v-12h20v12h30v-12h20v12h30v-12h20v12h30v-12h20v12h20v50z"/>
    <path fill="#8a4f27" d="M0 120V92h1200v28z"/>
    <g fill="#5e3216"><path d="M195 70a8 8 0 0 1 16 0v10h-16zM945 66a8 8 0 0 1 16 0v14h-16zM590 74a8 8 0 0 1 16 0v8h-16z"/></g>
    <path fill="var(--city)" d="M0 120v-10h1200v10z"/></svg>`;

  const media = m => m.type === "video"
    ? `<video src="${src(m.file)}" poster="${src(m.poster)}" width="${m.w}" height="${m.h}" controls playsinline preload="none" aria-label="${esc(m.description)}"></video>`
    : `<div data-k="${k(m)}" tabindex="0" role="button" aria-label="Open photo: ${esc(m.title)}"><img src="${src(m.file)}" width="${m.w}" height="${m.h}" alt="${esc(m.description)}" loading="lazy"></div>`;
  const photo = m => `<figure class="ph reveal" style="flex:${(K.ratio(m) * 10).toFixed(2)} 1 0"><div class="fr">${media(m)}</div>
    <figcaption><b>${esc(m.title)}</b>${esc(m.description)}${m.time || m.location ? `<br><span>${esc([m.time, m.location].filter(Boolean).join(" · "))}</span>` : ""}</figcaption></figure>`;
  const rowsOf = a => { let h = ""; for (let i = 0; i < a.length; i += 2) { const r = a.slice(i, i + 2); h += `<div class="row${r.length === 1 && K.ratio(r[0]) < 1.2 ? " solo" : ""}">${r.map(photo).join("")}</div>`; } return h; };
  const story = t => t.split(/\n{2,}/).filter(Boolean).map(p => `<p>${esc(p)}</p>`).join("");
  const count = c => { const v = c.items.filter(m => m.type === "video").length, p = c.items.length - v;
    return [p ? `${p} photo${p > 1 ? "s" : ""}` : "", v ? `${v} video${v > 1 ? "s" : ""}` : ""].filter(Boolean).join(" · "); };
  const thumbOf = s => { const m = (s.cover && K.order.find(x => x.file.endsWith("/" + s.cover))) || (stopsOf(s)[0] || { items: [] }).items.find(x => x.type === "photo");
    return m ? `<img src="${src(m.file)}" alt="" loading="lazy"${m.cover_focus ? ` style="object-position:${esc(m.cover_focus)}"` : ""}>` : ""; };

  /* the leheriya (wave-dyed turban) band with the city gates */
  const bar = `<div class="band"><div class="leh" aria-hidden="true"></div><div class="row1">
    <a class="hub" href="index.html">25 <span>Years · India</span></a>
    <nav class="gates" aria-label="Cities of the trip">${S.map(s => `<a href="${esc(s.page)}" style="--g:${esc(s.pagri)};--gi:${esc(s.ink || "#fff")}" class="${s.id === sid ? "on" : ""}" ${s.id === sid ? 'aria-current="page"' : ""}><i>${esc(s.no)}</i>${esc(s.short)}</a>`).join("")}</nav></div></div>`;

  function guide(a, title) {
    if (!a) return "";
    const w = a.web || {}, [head, ...rest] = String(a.known_for || "").split(":");
    return `<section class="farman reveal" aria-label="About ${esc(a.tag || title)}">
      <span class="seal" aria-hidden="true">${ic("turban")}</span>
      <div class="fh"><div><small>Royal route guide · ${esc(a.tag || title)}</small><h3>${esc(rest.length ? head : a.tag || title)}</h3><p>${esc(cap((rest.length ? rest.join(":") : a.known_for).trim()))}</p></div>
        ${w.img ? `<figure><img src="${esc(w.img)}" alt="${esc(w.label || "")}" loading="lazy"><figcaption>${esc(w.label || "")}</figcaption></figure>` : ""}</div>
      <ul>${(a.facts || []).map(f => `<li>${esc(f)}</li>`).join("")}</ul>
      ${a.try ? `<p class="try"><b>Local speciality</b><span>${esc(a.try)}</span></p>` : ""}
      <p class="src">${w.img ? `Image: <a href="${esc(w.source)}" target="_blank" rel="noopener">${esc(w.label)}</a> by ${esc(w.credit)}, Wikimedia Commons (${esc(w.license)}). ` : ""}${w.wiki ? `<a href="${esc(w.wiki)}" target="_blank" rel="noopener">Read more on Wikipedia →</a>` : ""}</p>
    </section>`;
  }
  const COL = ["var(--pink)", "var(--saffron)", "var(--indigo)", "var(--maroon)", "var(--green)"], ROT = [-5, 4, -2, 6, -4];
  const stickers = c => (c.stickers || []).length ? `<ul class="stk reveal" aria-label="Trip stickers">${c.stickers.map((x, n) =>
    `<li style="--r:${ROT[n % 5]}deg;--c:${COL[n % 5]}">${ic(x.i)}<b>${esc(x.t)}</b>${x.s ? `<small>${esc(x.s)}</small>` : ""}</li>`).join("")}</ul>` : "";
  const news = c => { const n = c.news; if (!n) return "";
    return `<section class="gazette reveal" aria-label="${esc(n.heading)}"><h2><span>The Royal Route Gazette</span><small>${esc(n.heading)} · ${esc(n.date || "")}</small></h2>
      <div class="cols">${n.items.map(x => `<article><small>${esc(x.place || "")}</small><h3>${esc(x.head)}</h3><p>${esc(x.text)}</p>${x.url ? `<a href="${esc(x.url)}" target="_blank" rel="noopener">Read it at ${esc(x.source || "the source")} ↗</a>` : ""}</article>`).join("")}</div></section>`; };

  /* cartoon: a white rat in a pink turban, and Subhash politely declining the luck */
  const rat = `<svg viewBox="0 0 320 200" role="img" aria-label="Cartoon of a white rat in a pink turban on a marble floor">
    <rect x="0" y="150" width="320" height="50" fill="#efe6d6"/><g fill="#cdbfa7"><rect x="0" y="150" width="40" height="25"/><rect x="80" y="150" width="40" height="25"/><rect x="160" y="150" width="40" height="25"/><rect x="240" y="150" width="40" height="25"/><rect x="40" y="175" width="40" height="25"/><rect x="120" y="175" width="40" height="25"/><rect x="200" y="175" width="40" height="25"/><rect x="280" y="175" width="40" height="25"/></g>
    <g stroke="#3b1f12" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">
      <path d="M86 128c-30 4-52-4-62-24" fill="none"/>
      <ellipse cx="150" cy="122" rx="68" ry="34" fill="#fff"/>
      <path d="M110 152l-6 8M190 152l6 8" fill="none"/>
      <path d="M196 96c14-10 40-8 52 8l18 18c4 4 2 10-4 10h-36c-18 0-32-8-34-20z" fill="#fff"/>
      <circle cx="206" cy="90" r="15" fill="#fff"/><circle cx="206" cy="90" r="7" fill="#f2b6c4" stroke="none"/>
      <circle cx="236" cy="110" r="3.5" fill="#3b1f12" stroke="none"/><circle cx="268" cy="128" r="5" fill="#e5788f"/>
      <path d="M262 132l30 4M262 128l28-8M260 136l24 14" fill="none" stroke-width="1.6"/>
      <path d="M212 96c-2-24 14-38 34-36s32 18 26 38c-18-8-40-8-60-2z" fill="#d6457a"/>
      <path d="M216 86c16-8 36-8 52 0M220 74c12-6 30-6 42 0" fill="none" stroke="#f4a3bf" stroke-width="3"/>
      <path d="M262 64c10-8 22-6 28 2-8 2-16 4-22 10" fill="#e8a317"/>
    </g>
    <g fill="#e8a317"><circle cx="40" cy="40" r="3"/><circle cx="60" cy="24" r="2"/><circle cx="280" cy="30" r="3"/><circle cx="300" cy="56" r="2"/></g></svg>`;
  /* cartoon: Subhash dangling from the Chirwa zip line, wondering about the safety */
  const zip = `<svg viewBox="0 0 320 200" role="img" aria-label="Cartoon of a man in a white cap hanging from a zip line over a valley">
    <path d="M0 200V120l50-40 40 30 50-60 60 50 40-30 80 60v70z" fill="#9bb77a"/><path d="M0 200v-40l70-20 80 30 90-30 80 30v30z" fill="#6f9a57"/>
    <path d="M150 200c10-20 30-30 20-60" stroke="#c9b48a" stroke-width="10" fill="none"/>
    <g stroke="#3b1f12" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">
      <path d="M0 18L320 78" fill="none"/>
      <circle cx="160" cy="48" r="7" fill="#c9ccd3"/>
      <path d="M160 55L147 104M160 55L173 104" fill="none" stroke="#e8a317" stroke-width="3.5"/>
      <path d="M150 168l4-34M170 168l-4-34" fill="none" stroke-width="5"/><path d="M144 170h10M166 170h10" fill="none" stroke-width="5"/>
      <path d="M145 140c-2-24 2-40 15-40s17 16 15 40z" fill="#4f7fc0"/>
      <path d="M145 126h30" fill="none" stroke="#e8a317" stroke-width="5"/>
      <path d="M148 106l2-26M172 106l-2-26" fill="none" stroke-width="5"/>
      <circle cx="160" cy="88" r="12" fill="#e0b58c"/>
      <path d="M147 84c0-12 26-12 26 0z" fill="#fff"/>
      <path d="M155 89h.01M165 89h.01" stroke-width="4"/><ellipse cx="160" cy="95" rx="2.6" ry="3.4" fill="#3b1f12"/>
    </g>
    <g fill="#3b1f12" font-family="Sarpanch, sans-serif" font-size="22" font-weight="800"><text x="190" y="104">?!</text><text x="118" y="98">!</text></g></svg>`;
  /* cartoon: a Ratnagiri langur with designs on our snacks */
  const langur = `<svg viewBox="0 0 320 200" role="img" aria-label="Cartoon of a grey langur on temple steps eyeing a banana">
    <rect x="0" y="0" width="320" height="200" fill="#dfe8f2"/><path d="M0 150h320v50H0z" fill="#b8573f"/><path d="M0 170h320M0 188h320" stroke="#8f3f2c" stroke-width="3"/>
    <g stroke="#3b1f12" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">
      <path d="M118 150c-40 0-60-30-46-70 6-16 24-10 18 6-8 22 2 46 30 48" fill="none" stroke-width="5"/>
      <ellipse cx="150" cy="122" rx="36" ry="34" fill="#c9c4b8"/>
      <path d="M126 150l-6 6h14M172 150l6 6h-14" fill="#3b1f12"/>
      <circle cx="150" cy="70" r="30" fill="#c9c4b8"/>
      <path d="M132 64c4-14 32-14 36 0 2 10-4 24-18 24s-20-14-18-24z" fill="#2b2b2b"/>
      <circle cx="142" cy="66" r="3.5" fill="#fff" stroke="none"/><circle cx="158" cy="66" r="3.5" fill="#fff" stroke="none"/>
      <path d="M144 79c4 2 8 2 12 0" fill="none" stroke="#fff" stroke-width="2"/>
      <path d="M134 106c14 8 32 8 44-4l18-18" fill="none" stroke-width="6"/>
    </g>
    <path d="M214 76c14 2 26 12 26 28-8-12-18-16-30-16z" fill="#f2c94c" stroke="#3b1f12" stroke-width="3" stroke-linejoin="round"/>
    <g fill="#3b1f12" font-family="Sarpanch, sans-serif" font-size="20" font-weight="800"><text x="236" y="70">!!</text></g></svg>`;
  /* cartoon: a glass of chai with a cricket bat and ball, for Chai Pe Charcha */
  const chai = `<svg viewBox="0 0 320 200" role="img" aria-label="Cartoon of a glass of chai next to a cricket bat and ball">
    <rect x="0" y="0" width="320" height="200" fill="#fbecd3"/><path d="M0 160h320v40H0z" fill="#e0b27a"/>
    <g stroke="#3b1f12" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">
      <path d="M96 70h64l-8 90h-48z" fill="#fff" fill-opacity=".6"/><path d="M100 96h56l-6 64h-44z" fill="#c68a4c"/>
      <path d="M112 58c-6-10 6-14 0-24M128 58c-6-10 6-14 0-24M144 58c-6-10 6-14 0-24" fill="none" stroke="#a48b6a"/>
      <path d="M226 30l16 10-38 106-14 4-8-10z" fill="#e8c992"/><path d="M190 150l-10 22 10 6 10-22" fill="#7a4a2a"/>
      <circle cx="252" cy="152" r="12" fill="#c0392b"/><path d="M243 145c6 4 12 10 16 16" fill="none" stroke="#fff" stroke-width="2" stroke-dasharray="3 3"/>
    </g>
    <g font-family="Sarpanch, sans-serif" font-weight="800" fill="#7a1f2b"><text x="40" y="188" font-size="16">CHAI PE CHARCHA</text><text x="180" y="26" font-size="12" fill="#3b1f12">JAIPUR · SAN DIEGO</text></g></svg>`;
  /* cartoon: a Calangute crab in a Santa hat, taking it easy */
  const crab = `<svg viewBox="0 0 320 200" role="img" aria-label="Cartoon of a red crab in a Santa hat on a beach at sunset">
    <rect x="0" y="0" width="320" height="200" fill="#ffd7a8"/><circle cx="250" cy="96" r="30" fill="#ff8c42"/><path d="M0 110h320v20H0z" fill="#3f86c6"/><path d="M0 128h320v72H0z" fill="#f3d9a4"/>
    <path d="M0 128c40-8 80 8 120 0s80-8 120 0 60 4 80 0" fill="none" stroke="#fff" stroke-width="4"/>
    <g stroke="#3b1f12" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">
      <path d="M112 166l-22 14M116 172l-16 20M208 166l22 14M204 172l16 20" fill="none"/>
      <ellipse cx="160" cy="156" rx="52" ry="30" fill="#e2483d"/>
      <path d="M112 146c-22-6-30-24-22-40" fill="none"/><path d="M80 98c-8 4-8 18 4 18 8 0 10-8 6-14l-4 6z" fill="#e2483d"/>
      <path d="M208 146c22-6 30-24 22-40" fill="none"/><path d="M240 98c8 4 8 18-4 18-8 0-10-8-6-14l4 6z" fill="#e2483d"/>
      <path d="M144 128v-14M176 128v-14" fill="none"/><circle cx="144" cy="110" r="7" fill="#fff"/><circle cx="176" cy="110" r="7" fill="#fff"/>
      <path d="M150 166c6 6 14 6 20 0" fill="none"/>
      <path d="M128 96c6-26 52-30 62-6l10 10-6 4z" fill="#d62828"/><path d="M124 100c18-8 52-10 72-2" fill="none" stroke="#fff" stroke-width="8"/>
    </g>
    <circle cx="146" cy="111" r="3" fill="#3b1f12"/><circle cx="178" cy="111" r="3" fill="#3b1f12"/><circle cx="203" cy="104" r="6" fill="#fff" stroke="#3b1f12" stroke-width="2"/></svg>`;
  /* cartoon: a Coorg filter coffee in its davara, steaming among the coffee bushes */
  const coffee = `<svg viewBox="0 0 320 200" role="img" aria-label="Cartoon of a smiling South Indian filter coffee tumbler and davara among coffee bushes">
    <rect x="0" y="0" width="320" height="200" fill="#e9f1dc"/><path d="M0 120c50-30 100-20 160-34s110 4 160-10v124H0z" fill="#9cc27a"/><path d="M0 150c60-20 120-6 180-20s100 0 140-8v78H0z" fill="#5f8f3e"/>
    <g fill="#3f6e2a">${[[38, 132], [74, 120], [262, 118], [290, 136]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="22" ry="12"/><ellipse cx="${x + 6}" cy="${y - 12}" rx="16" ry="9"/>`).join("")}</g>
    <g fill="#c0392b">${[[44, 124], [50, 128], [80, 112], [268, 110], [296, 128], [290, 124]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3.5"/>`).join("")}</g>
    <g stroke="#3b1f12" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">
      <path d="M96 168h128l-10 18H106z" fill="#c9ccd3"/><path d="M92 166c0-10 136-10 136 0" fill="#e3e5ea"/>
      <path d="M128 70h64l-8 98h-48z" fill="#d6d9df"/><ellipse cx="160" cy="70" rx="32" ry="7" fill="#b07a4f"/>
      <path d="M148 58c-8-10 8-16 0-28M172 58c-8-10 8-16 0-28" fill="none" stroke="#a9744a" stroke-width="2.5"/>
      <circle cx="149" cy="104" r="7" fill="#fff"/><circle cx="171" cy="104" r="7" fill="#fff"/><path d="M148 124c6 8 18 8 24 0" fill="none"/>
    </g>
    <circle cx="150" cy="105" r="3" fill="#3b1f12"/><circle cx="172" cy="105" r="3" fill="#3b1f12"/><circle cx="140" cy="118" r="4" fill="#f4a3a3"/><circle cx="180" cy="118" r="4" fill="#f4a3a3"/>
    <g font-family="Sarpanch, sans-serif" font-weight="800"><text x="16" y="28" font-size="15" fill="#5b3a1e">COORG</text><text x="16" y="44" font-size="11" fill="#3b1f12">FILTER KAAPI</text></g></svg>`;
  /* cartoon: a piece of Mysore Pak in a party hat, in front of the lit-up palace */
  const pak = `<svg viewBox="0 0 320 200" role="img" aria-label="Cartoon of a smiling piece of Mysore Pak in a party hat in front of the illuminated Mysore Palace">
    <rect x="0" y="0" width="320" height="200" fill="#1d1a3a"/>
    <g fill="#ffd36b">${Array.from({ length: 22 }, (_, i) => `<circle cx="${(18 + (i * 53) % 290).toFixed(0)}" cy="${(14 + (i * 37) % 60).toFixed(0)}" r="1.6"/>`).join("")}</g>
    <g fill="#3a2f55" stroke="#ffd36b" stroke-width="1.5" stroke-dasharray="2 3"><path d="M20 150V104h40v-20h16v-16l8-12 8 12v16h16v20h40v46z"/><path d="M196 150V104h40v-20h16v-16l8-12 8 12v16h16v20h24v46z"/></g>
    <path d="M0 150h320v50H0z" fill="#2e6b3a"/>
    <g stroke="#3b1f12" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">
      <path d="M112 112l96 0 10 56H102z" fill="#e6b54a"/><path d="M112 112l8-10h88l-0 10z" fill="#f2cf74"/>
      <g fill="#c98f2c" stroke="none"><circle cx="124" cy="150" r="3"/><circle cx="196" cy="156" r="2.5"/><circle cx="182" cy="126" r="2"/><circle cx="132" cy="124" r="2"/></g>
      <circle cx="146" cy="134" r="7" fill="#fff"/><circle cx="174" cy="134" r="7" fill="#fff"/><path d="M148 150c6 8 18 8 24 0" fill="none"/>
      <path d="M144 102l16-38 16 38z" fill="#d6457a"/>
    </g>
    <circle cx="147" cy="135" r="3" fill="#3b1f12"/><circle cx="175" cy="135" r="3" fill="#3b1f12"/><circle cx="160" cy="62" r="5" fill="#ffd36b"/>
    <g font-family="Sarpanch, sans-serif" font-weight="800"><text x="236" y="186" font-size="16" fill="#ffd36b">2023</text><text x="14" y="186" font-size="11" fill="#fff">MYSORE PAK</text></g></svg>`;
  /* cartoon: a jet-lagged momo under a rain cloud, in the Khasi Hills (Meghalaya, the abode of clouds) */
  const momo = `<svg viewBox="0 0 320 200" role="img" aria-label="Cartoon of a sleepy smiling momo on the green Khasi Hills under a small rain cloud">
    <rect x="0" y="0" width="320" height="200" fill="#dfe9f1"/>
    <path d="M0 150C40 110 80 118 120 136S200 104 240 120 300 112 320 118V200H0z" fill="#7fae7a"/><path d="M0 170C60 146 110 160 170 158S270 146 320 152V200H0z" fill="#4f8a55"/>
    <g fill="#2f5d3a">${[30, 58, 262, 290].map(x => `<path d="M${x} 162l9-26 9 26z"/>`).join("")}</g>
    <g stroke="#3b1f12" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">
      <path d="M96 40c0-14 20-20 30-10 6-14 32-14 38 2 14-4 26 6 22 18H96z" fill="#fff"/>
      <g stroke="#4a6d8c" stroke-width="2.5"><path d="M112 60l-4 10M132 62l-4 10M152 60l-4 10M172 62l-4 10"/></g>
      <path d="M104 160c-6-34 20-58 56-58s62 24 56 58z" fill="#fbf6ea"/>
      <path d="M160 102c-4 8-14 10-18 4M160 102c4 8 14 10 18 4M160 102v-8" fill="none"/>
      <path d="M142 132q6-5 12 0M166 132q6-5 12 0" fill="none"/><path d="M150 146c6 6 14 6 20 0" fill="none"/>
    </g>
    <g font-family="Sarpanch, sans-serif" font-weight="800"><text x="222" y="40" font-size="13" fill="#4a6d8c">zzz</text><text x="14" y="190" font-size="11" fill="#fff">MEGHALAYA · ABODE OF CLOUDS</text></g></svg>`;
  /* cartoon: a one-horned rhino in the Kaziranga grass, calling us down from the hills */
  const rhino = `<svg viewBox="0 0 320 200" role="img" aria-label="Cartoon of a smiling one-horned rhinoceros in tall elephant grass, with green hills and a cloud behind">
    <rect x="0" y="0" width="320" height="200" fill="#e9f0dc"/>
    <path d="M0 118C50 96 90 104 140 114S230 92 320 104V200H0z" fill="#a9c48a"/>
    <path d="M220 40c0-10 14-14 22-7 5-10 24-9 27 3 10-2 18 5 15 13h-64z" fill="#fff" stroke="#3b1f12" stroke-width="2.5"/>
    <g stroke="#3b1f12" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">
      <path d="M86 150c-4-34 22-54 62-54 30 0 52 8 62 22l26 4c10 2 14 12 8 20l-10 10H98z" fill="#8d8f96"/>
      <path d="M236 122l14-26 4 30z" fill="#e8dcc4"/>
      <path d="M196 104l6-14 8 14" fill="#8d8f96"/>
      <path d="M104 150v22h16v-22M134 152v20h16v-20M176 152v20h16v-20M202 150v22h16v-22" fill="#7d7f86"/>
      <path d="M120 118c10-4 22-4 32 0M150 122c10-4 22-4 30 0" fill="none" stroke-width="2"/>
      <path d="M86 140c-8 0-12 6-10 12" fill="none"/>
      <path d="M226 138c4 4 10 4 14 0" fill="none"/>
    </g>
    <circle cx="214" cy="122" r="3.2" fill="#3b1f12"/>
    <g stroke="#5f7d3c" stroke-width="3" stroke-linecap="round">${Array.from({ length: 26 }, (_, i) => { const x = 6 + i * 12.4, h = 24 + (i * 7) % 18; return `<path d="M${x.toFixed(0)} 200l${(i % 2 ? 4 : -4)} -${h}"/>`; }).join("")}</g>
    <g font-family="Sarpanch, sans-serif" font-weight="800"><text x="14" y="190" font-size="11" fill="#fff">KAZIRANGA · ONE-HORNED RHINO</text></g></svg>`;
  /* cartoon: a Kaziranga tiger with a wristwatch, hurrying past the safari jeep */
  const tiger = `<svg viewBox="0 0 320 200" role="img" aria-label="Cartoon of a tiger wearing a wristwatch striding past in a hurry, with tall grass and the back of a safari jeep">
    <rect x="0" y="0" width="320" height="200" fill="#f3ead2"/>
    <path d="M0 150h320v50H0z" fill="#b9c98f"/>
    <g fill="#5f7d3c">${Array.from({ length: 30 }, (_, i) => `<path d="M${(i * 11).toFixed(0)} 200l4 -${22 + (i * 5) % 26}l4 ${22 + (i * 5) % 26}z"/>`).join("")}</g>
    <g stroke="#3b1f12" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">
      <path d="M232 92h60v40h-60z" fill="#3f5a3a"/><circle cx="262" cy="112" r="12" fill="#555" /><circle cx="244" cy="142" r="9" fill="#333"/><circle cx="282" cy="142" r="9" fill="#333"/><path d="M236 92v-14h52v14" fill="none"/>
      <path d="M60 110c0-18 20-26 48-26h40c18 0 28 10 28 22v10c0 10-8 16-20 16H74c-8 0-14-8-14-22z" fill="#e8892c"/>
      <path d="M176 100c6-14 24-18 34-8 8 8 6 22-4 28l-22 4z" fill="#e8892c"/>
      <path d="M60 112c-14-4-24-16-26-28" fill="none"/>
      <path d="M80 130l-14 26M98 132l8 26M140 132l-10 26M160 130l14 24" fill="none" stroke-width="6"/>
      <g stroke-width="3"><path d="M96 88l6 16M116 86l4 18M136 86l2 18M156 88l-2 16"/></g>
      <path d="M196 106c4 3 8 3 12 0" fill="none"/>
      <rect x="166" y="150" width="16" height="9" rx="2" fill="#fff"/>
    </g>
    <circle cx="200" cy="100" r="3" fill="#3b1f12"/><path d="M188 90l4-8 6 6z" fill="#e8892c" stroke="#3b1f12" stroke-width="2.5"/>
    <g stroke="#3b1f12" stroke-width="2" stroke-linecap="round"><path d="M20 96h24M14 110h26M22 124h20"/></g>
    <g font-family="Sarpanch, sans-serif" font-weight="800"><text x="14" y="190" font-size="11" fill="#fff">KAZIRANGA · A TIGER IN A HURRY</text></g></svg>`;
  /* cartoon: a smiling ferry chugging across the Brahmaputra to Umananda (Peacock Island) at sunset, a peacock waiting on the shore */
  const ferry = `<svg viewBox="0 0 320 200" role="img" aria-label="Cartoon of a smiling little ferry boat crossing a wide river at sunset towards a round green island with a small temple and a peacock">
    <rect x="0" y="0" width="320" height="200" fill="#fbe3bf"/>
    <circle cx="70" cy="92" r="24" fill="#f4a13a"/>
    <path d="M0 104C40 96 90 98 130 104S230 96 320 102V200H0z" fill="#8fb4c4"/>
    <path d="M0 132c30-5 60 5 90 0s60-5 90 0 60 5 90 0 40-4 50-2" stroke="#fff" stroke-width="2.5" fill="none" opacity=".7"/>
    <path d="M0 160c30-5 60 5 90 0s60-5 90 0 60 5 90 0 40-4 50-2" stroke="#fff" stroke-width="2.5" fill="none" opacity=".5"/>
    <path d="M196 104c4-30 26-48 50-48s48 18 56 48z" fill="#4f7a3a" stroke="#3b1f12" stroke-width="2.5"/>
    <path d="M232 70h20v-10l-10-10-10 10z" fill="#fff8ec" stroke="#3b1f12" stroke-width="2"/>
    <path d="M242 50v-8" stroke="#3b1f12" stroke-width="2"/><path d="M242 42l7 3-7 3z" fill="#c4452c"/>
    <path d="M280 96c-2-8 0-14 4-16" stroke="#1d6f8a" stroke-width="3" fill="none" stroke-linecap="round"/>
    <circle cx="285" cy="78" r="3.5" fill="#1d6f8a"/><path d="M288 78l4 1-4 1z" fill="#e0a21c"/>
    <path d="M276 98c-14 2-22-4-28-10 10 0 20 2 28 6z" fill="#2f8a5a" stroke="#1d5a3a" stroke-width="1.5"/>
    <circle cx="258" cy="92" r="2" fill="#1d6f8a"/><circle cx="266" cy="95" r="2" fill="#1d6f8a"/>
    <path d="M40 142h120l-14 22H58z" fill="#fff8ec" stroke="#3b1f12" stroke-width="3" stroke-linejoin="round"/>
    <rect x="66" y="120" width="62" height="22" rx="4" fill="#c4452c" stroke="#3b1f12" stroke-width="2.5"/>
    <rect x="74" y="125" width="10" height="9" rx="2" fill="#bfe0ee"/><rect x="90" y="125" width="10" height="9" rx="2" fill="#bfe0ee"/><rect x="106" y="125" width="10" height="9" rx="2" fill="#bfe0ee"/>
    <rect x="112" y="104" width="10" height="16" fill="#3b1f12"/>
    <circle cx="120" cy="96" r="6" fill="#ddd" opacity=".8"/><circle cx="130" cy="86" r="8" fill="#ddd" opacity=".6"/>
    <circle cx="70" cy="152" r="2.5" fill="#3b1f12"/><circle cx="86" cy="152" r="2.5" fill="#3b1f12"/>
    <path d="M72 158c4 4 10 4 14 0" stroke="#3b1f12" stroke-width="2.5" fill="none" stroke-linecap="round"/>
    <path d="M160 142l8-4" stroke="#3b1f12" stroke-width="3" stroke-linecap="round"/>
  </svg>`;
  /* cartoon: a Kamakhya macaque on a temple dome, keeping an eye on the queue and the prasad */
  const macaque = `<svg viewBox="0 0 320 200" role="img" aria-label="Cartoon of a cheeky monkey sitting on top of a beehive-shaped temple dome, watching a long queue of pilgrims and holding a marigold">
    <rect x="0" y="0" width="320" height="200" fill="#fdeede"/>
    <path d="M0 150C60 136 120 142 180 148S280 138 320 144V200H0z" fill="#8fae6a"/>
    <path d="M70 160c0-52 20-84 50-96 30 12 50 44 50 96z" fill="#d8b48a" stroke="#3b1f12" stroke-width="3"/>
    <path d="M80 140h80M76 120h88M84 100h72M94 82h52" stroke="#3b1f12" stroke-width="2" opacity=".45"/>
    <path d="M120 64v-16" stroke="#3b1f12" stroke-width="3"/><circle cx="120" cy="44" r="6" fill="#e0a21c" stroke="#3b1f12" stroke-width="2"/>
    <rect x="62" y="158" width="116" height="14" fill="#c4452c" stroke="#3b1f12" stroke-width="2.5"/>
    <g transform="translate(150 30)">
      <path d="M22 62c-14 8-10 26 4 28" stroke="#8a5a34" stroke-width="5" fill="none" stroke-linecap="round"/>
      <ellipse cx="0" cy="40" rx="20" ry="24" fill="#a8774a" stroke="#3b1f12" stroke-width="2.5"/>
      <circle cx="0" cy="8" r="16" fill="#a8774a" stroke="#3b1f12" stroke-width="2.5"/>
      <ellipse cx="0" cy="12" rx="10" ry="9" fill="#f0b9a0"/>
      <circle cx="-5" cy="6" r="2.5" fill="#3b1f12"/><circle cx="5" cy="6" r="2.5" fill="#3b1f12"/>
      <path d="M-5 15c3 3 7 3 10 0" stroke="#3b1f12" stroke-width="2" fill="none" stroke-linecap="round"/>
      <circle cx="-16" cy="6" r="5" fill="#f0b9a0" stroke="#3b1f12" stroke-width="2"/><circle cx="16" cy="6" r="5" fill="#f0b9a0" stroke="#3b1f12" stroke-width="2"/>
      <path d="M-18 36c-10 4-12 14-6 18" stroke="#3b1f12" stroke-width="2.5" fill="#a8774a"/>
      <circle cx="-24" cy="56" r="7" fill="#f4a13a" stroke="#c4452c" stroke-width="2"/>
    </g>
    <g fill="#3b1f12">
      <circle cx="210" cy="152" r="5"/><rect x="206" y="157" width="8" height="16" rx="3"/>
      <circle cx="232" cy="150" r="5"/><rect x="228" y="155" width="8" height="18" rx="3" fill="#c4452c"/>
      <circle cx="254" cy="152" r="5"/><rect x="250" y="157" width="8" height="16" rx="3" fill="#4a6d8c"/>
      <circle cx="276" cy="150" r="5"/><rect x="272" y="155" width="8" height="18" rx="3" fill="#9a7420"/>
      <circle cx="298" cy="152" r="5"/><rect x="294" y="157" width="8" height="16" rx="3" fill="#2f8a5a"/>
    </g>
  </svg>`;
  /* cartoon: a Pobitora elephant with a riding pad, waiting at dawn for tomorrow's ride, an alarm clock in its trunk */
  const jumbo = `<svg viewBox="0 0 320 200" role="img" aria-label="Cartoon of a smiling elephant with a red riding pad, holding an alarm clock in its trunk, in tall grass at dawn with a rhino peeping out">
    <rect x="0" y="0" width="320" height="200" fill="#f6dccb"/>
    <circle cx="250" cy="70" r="22" fill="#f4a13a" opacity=".9"/>
    <path d="M0 96h320" stroke="#e9b5a0" stroke-width="10" opacity=".6"/><path d="M0 112h320" stroke="#c9a0c0" stroke-width="8" opacity=".5"/>
    <path d="M0 150C60 138 120 144 180 148S280 140 320 146V200H0z" fill="#9fbf7a"/>
    <path d="M86 150c-6-26 4-58 40-66 30-6 62 4 74 26 8 14 8 30 4 40z" fill="#9aa3ad" stroke="#3b1f12" stroke-width="3"/>
    <path d="M108 86c6-12 30-16 52-8 10 4 16 12 18 20-24-6-50-6-70-12z" fill="#c4452c" stroke="#3b1f12" stroke-width="2.5"/>
    <path d="M118 88l4 14M134 86l3 14M150 86l2 14M166 90l1 12" stroke="#e0a21c" stroke-width="3"/>
    <rect x="96" y="146" width="16" height="26" rx="6" fill="#9aa3ad" stroke="#3b1f12" stroke-width="3"/>
    <rect x="176" y="146" width="16" height="26" rx="6" fill="#9aa3ad" stroke="#3b1f12" stroke-width="3"/>
    <circle cx="206" cy="108" r="26" fill="#9aa3ad" stroke="#3b1f12" stroke-width="3"/>
    <path d="M190 96c-16-6-24 8-18 24 4 10 14 10 20 4z" fill="#b8c0c8" stroke="#3b1f12" stroke-width="2.5"/>
    <circle cx="214" cy="102" r="3" fill="#3b1f12"/>
    <path d="M208 116c4 4 10 4 14 0" stroke="#3b1f12" stroke-width="2.5" fill="none" stroke-linecap="round"/>
    <path d="M226 118c10 10 14 24 8 36" stroke="#3b1f12" stroke-width="12" fill="none" stroke-linecap="round"/><path d="M226 118c10 10 14 24 8 36" stroke="#9aa3ad" stroke-width="7" fill="none" stroke-linecap="round"/>
    <path d="M222 124l8-3" stroke="#fff8ec" stroke-width="5" stroke-linecap="round"/>
    <circle cx="238" cy="164" r="12" fill="#fff8ec" stroke="#3b1f12" stroke-width="2.5"/><path d="M238 157v7l5 3" stroke="#3b1f12" stroke-width="2" fill="none"/>
    <circle cx="230" cy="151" r="4" fill="#c4452c" stroke="#3b1f12" stroke-width="1.5"/><circle cx="246" cy="151" r="4" fill="#c4452c" stroke="#3b1f12" stroke-width="1.5"/>
    <path d="M40 156c4-16 22-24 38-18 6 2 8 10 6 18z" fill="#8a8f96" stroke="#3b1f12" stroke-width="2.5"/><path d="M42 150l-6-10 10 6" fill="#fff8ec" stroke="#3b1f12" stroke-width="2"/><circle cx="52" cy="148" r="2" fill="#3b1f12"/>
    <path d="M0 160c10-14 14-14 18 0M60 166c6-18 10-18 14 0M268 160c8-16 12-16 16 0M290 164c6-14 10-14 14 0" stroke="#5f8a3f" stroke-width="3" fill="none"/>
  </svg>`;
  /* cartoon: a CTR benne masala dosa, golden and folded, with a pat of butter on top and a cup of filter coffee beside it */
  const dosa = `<svg viewBox="0 0 320 200" role="img" aria-label="Cartoon of a smiling golden folded dosa with a melting pat of butter on top, on a steel plate with chutney, next to a steaming filter coffee">
    <rect x="0" y="0" width="320" height="200" fill="#fdf0d8"/>
    <rect x="0" y="150" width="320" height="50" fill="#e7c9a0"/>
    <ellipse cx="140" cy="150" rx="118" ry="26" fill="#d9dde2" stroke="#3b1f12" stroke-width="3"/>
    <ellipse cx="140" cy="148" rx="100" ry="19" fill="#eef0f2"/>
    <path d="M44 146C60 96 110 74 160 78c44 4 70 30 78 64z" fill="#e3a23b" stroke="#3b1f12" stroke-width="3" stroke-linejoin="round"/>
    <path d="M70 128c20-6 40-18 56-30M110 138c24-10 52-26 70-44M160 140c18-10 38-22 52-36" stroke="#b86e1c" stroke-width="3" fill="none" stroke-linecap="round" opacity=".7"/>
    <path d="M132 76c-4-10 4-18 18-18s22 6 20 16z" fill="#fff6c8" stroke="#3b1f12" stroke-width="2.5"/>
    <path d="M140 76c-2 6-2 12 2 16M160 74c2 5 2 10-1 14" stroke="#fff6c8" stroke-width="4" stroke-linecap="round"/>
    <circle cx="118" cy="114" r="3.5" fill="#3b1f12"/><circle cx="142" cy="110" r="3.5" fill="#3b1f12"/>
    <path d="M120 124c8 6 18 6 24-2" stroke="#3b1f12" stroke-width="3" fill="none" stroke-linecap="round"/>
    <ellipse cx="64" cy="154" rx="16" ry="6" fill="#f4f0e2" stroke="#3b1f12" stroke-width="2"/>
    <ellipse cx="214" cy="156" rx="16" ry="6" fill="#d9542c" stroke="#3b1f12" stroke-width="2"/>
    <path d="M262 112h30l-4 40h-22z" fill="#c9cdd2" stroke="#3b1f12" stroke-width="3"/>
    <ellipse cx="277" cy="152" rx="24" ry="6" fill="#c9cdd2" stroke="#3b1f12" stroke-width="3"/>
    <ellipse cx="277" cy="113" rx="15" ry="4" fill="#8a5a34"/>
    <path d="M270 100c-4-8 4-12 0-20M284 100c-4-8 4-12 0-20" stroke="#bbb" stroke-width="3" fill="none" stroke-linecap="round"/>
  </svg>`;
  /* cartoon: a smiling modak, Ganesha's favourite sweet, on a banana leaf with a marigold, for Siddhivinayak */
  const modak = `<svg viewBox="0 0 320 200" role="img" aria-label="Cartoon of a smiling pleated modak sweet on a banana leaf with a marigold and a small oil lamp">
    <rect x="0" y="0" width="320" height="200" fill="#fff1dc"/>
    <path d="M30 170c60-30 200-30 260 0-60 18-200 18-260 0z" fill="#5f9a3a" stroke="#3b1f12" stroke-width="3"/>
    <path d="M40 170h240" stroke="#86bd5a" stroke-width="2"/>
    <path d="M160 40c-6 16-14 20-22 30-16 20-44 40-44 70 0 18 30 28 66 28s66-10 66-28c0-30-28-50-44-70-8-10-16-14-22-30z" fill="#fbf3e2" stroke="#3b1f12" stroke-width="3" stroke-linejoin="round"/>
    <path d="M160 44c-2 30-6 70-4 120M160 44c-14 26-34 60-44 116M160 44c14 26 34 60 44 116M160 44c-26 28-52 62-62 104M160 44c26 28 52 62 62 104" stroke="#e7d3ae" stroke-width="3" fill="none"/>
    <circle cx="160" cy="40" r="6" fill="#f0c56a" stroke="#3b1f12" stroke-width="2"/>
    <circle cx="146" cy="118" r="4" fill="#3b1f12"/><circle cx="174" cy="118" r="4" fill="#3b1f12"/>
    <path d="M148 132c6 6 18 6 24 0" stroke="#3b1f12" stroke-width="3" fill="none" stroke-linecap="round"/>
    <circle cx="136" cy="128" r="5" fill="#f2a3a3" opacity=".7"/><circle cx="184" cy="128" r="5" fill="#f2a3a3" opacity=".7"/>
    <g transform="translate(62 150)"><circle r="14" fill="#f28c1c" stroke="#3b1f12" stroke-width="2"/><circle r="8" fill="#f7b23b"/><circle r="3" fill="#c25a0c"/></g>
    <path d="M238 158c0-8 10-12 22-12s22 4 22 12c0 6-10 8-22 8s-22-2-22-8z" fill="#c9762c" stroke="#3b1f12" stroke-width="2.5"/>
    <path d="M260 146c-6-8-2-16 0-22 2 6 6 14 0 22z" fill="#f4a13a" stroke="#c25a0c" stroke-width="1.5"/>
  </svg>`;
  /* cartoon: a smiling silver-jubilee cake with a "25" candle and two jasmine-and-rose garlands, for the anniversary at uncle's place near Maddur */
  const cake25 = `<svg viewBox="0 0 320 200" role="img" aria-label="Cartoon of a smiling yellow anniversary cake with a 25 candle, between two jasmine and rose garlands">
    <rect x="0" y="0" width="320" height="200" fill="#f3f0f7"/>
    <ellipse cx="160" cy="172" rx="120" ry="14" fill="#d8d3e2"/>
    <rect x="92" y="96" width="136" height="70" rx="8" fill="#f6d34a" stroke="#3b1f12" stroke-width="3"/>
    <path d="M92 110c12 10 22 10 34 0s22-10 34 0 22 10 34 0 22-10 34 0" fill="none" stroke="#fff8e0" stroke-width="6" stroke-linecap="round"/>
    <circle cx="136" cy="136" r="4" fill="#3b1f12"/><circle cx="184" cy="136" r="4" fill="#3b1f12"/>
    <path d="M146 148c8 7 20 7 28 0" stroke="#3b1f12" stroke-width="3" fill="none" stroke-linecap="round"/>
    <circle cx="124" cy="146" r="5" fill="#f2a3a3" opacity=".7"/><circle cx="196" cy="146" r="5" fill="#f2a3a3" opacity=".7"/>
    <rect x="146" y="58" width="28" height="38" rx="4" fill="#c9ced8" stroke="#3b1f12" stroke-width="2.5"/>
    <text x="160" y="84" text-anchor="middle" font-family="Georgia,serif" font-size="17" font-weight="700" fill="#3b1f12">25</text>
    <path d="M160 56c-7-8-2-16 0-22 2 6 7 14 0 22z" fill="#f4a13a" stroke="#c25a0c" stroke-width="1.5"/>
    <g fill="#fffdf4" stroke="#3b1f12" stroke-width="1.5">
      <circle cx="40" cy="60" r="7"/><circle cx="36" cy="78" r="7"/><circle cx="36" cy="96" r="7"/><circle cx="40" cy="114" r="7"/><circle cx="48" cy="130" r="7"/><circle cx="62" cy="142" r="7"/>
      <circle cx="280" cy="60" r="7"/><circle cx="284" cy="78" r="7"/><circle cx="284" cy="96" r="7"/><circle cx="280" cy="114" r="7"/><circle cx="272" cy="130" r="7"/><circle cx="258" cy="142" r="7"/>
    </g>
    <g fill="#d2283c" stroke="#3b1f12" stroke-width="1.5"><circle cx="52" cy="48" r="8"/><circle cx="76" cy="150" r="8"/><circle cx="268" cy="48" r="8"/><circle cx="244" cy="150" r="8"/></g>
    <path d="M52 48c30-22 60-28 108-28s78 6 108 28" fill="none" stroke="#3b1f12" stroke-width="1.5" stroke-dasharray="4 5"/>
  </svg>`;
  const ART = { rat, zip, langur, chai, crab, coffee, pak, momo, rhino, tiger, ferry, macaque, jumbo, dosa, modak, cake25 };
  const cartoonOf = cn => cn ? `<section class="cartoon reveal" aria-label="Cartoon">${ART[cn.art] || rat}<div><p class="bub">${esc(cn.bubble)}</p><small>${esc(cn.caption)}</small></div></section>` : "";
  const cartoon = () => cartoonOf(hubData.cartoon);

  /* silver jubilee seal: 25 years, 1997–2022 */
  const seal25 = `<svg class="s25" viewBox="0 0 200 200" role="img" aria-label="Silver jubilee seal: 25 years, 1997 to 2022">
    <defs><path id="sr" d="M100 100m-72 0a72 72 0 1 1 144 0a72 72 0 1 1 -144 0"/></defs>
    <circle cx="100" cy="100" r="96" fill="#c9ccd3"/><circle cx="100" cy="100" r="86" fill="#eef0f4" stroke="#8d929d" stroke-width="2"/>
    ${Array.from({ length: 24 }, (_, i) => { const a = i / 24 * Math.PI * 2; return `<circle cx="${(100 + Math.cos(a) * 92).toFixed(1)}" cy="${(100 + Math.sin(a) * 92).toFixed(1)}" r="3" fill="#8d929d"/>`; }).join("")}
    <text font-family="Sarpanch, sans-serif" font-size="15" letter-spacing="3" fill="#5b616c"><textPath href="#sr">SILVER JUBILEE · 1997 · 2022 · SILVER JUBILEE ·</textPath></text>
    <text x="100" y="122" text-anchor="middle" font-family="Sarpanch, sans-serif" font-weight="800" font-size="64" fill="#3b1f12">25</text>
    <text x="100" y="142" text-anchor="middle" font-family="Martel, serif" font-size="11" fill="#5b616c">years married</text></svg>`;

  const foot = (next, label) => `<footer class="end"><div class="wrap">
    ${next ? `<a class="next" href="${esc(next.href)}">${esc(label)}: ${esc(next.title)} →</a>` : ""}
    ${e.closing ? `<p class="close">${esc(e.closing)}</p>` : ""}
    <nav>${sid ? `<a href="index.html">All cities</a>` : ""}${K.prev ? `<a href="${src(K.prev.page)}">Earlier: ${esc(K.prev.name)}</a>` : ""}<a href="${K.home}">Back to the journal</a>${K.next ? `<a href="${src(K.next.page)}">Next: ${esc(K.next.name)}</a>` : ""}</nav>
    <div class="chips">${K.chipLinks().map(c => `<a href="${c.href}">${esc(c.label)}</a>`).join("")}</div></div></footer>`;

  /* hub: the route map, the jubilee seal, a gate card per city, the turban stamp and the cartoon */
  function hub() {
    const lon0 = 70.3, lon1 = 78.8, lat0 = 24.2, lat1 = 29.0, Wd = 900, Hd = 520, pad = 50;
    const X = lo => pad + (lo - lon0) / (lon1 - lon0) * (Wd - 2 * pad), Y = la => pad + (lat1 - la) / (lat1 - lat0) * (Hd - 2 * pad);
    const MS = S.filter(s => !s.offmap), OFF = S.filter(s => s.offmap && !s.inset_at), EX = S.filter(s => s.inset_at);
    /* off-map stops sit in inset cards at the bottom right: left to right along the bottom, then up */
    const insetXY = i => [[522, 438], [704, 438], [704, 364], [522, 364]][i] || [704, 438 - i * 74];
    const pts = MS.map(s => [X(s.lon), Y(s.lat)]);
    /* the drive back to the airport, and the flight out */
    const endS = MS[MS.length - 1], endAt = endS && endS.end_at && S.find(s => s.id === endS.end_at);
    const back = endAt ? `<path d="M${X(endS.lon).toFixed(1)} ${Y(endS.lat).toFixed(1)} L${X(endAt.lon).toFixed(1)} ${Y(endAt.lat).toFixed(1)}" stroke="${esc(endS.pagri)}" stroke-width="3" fill="none" stroke-dasharray="3 7" stroke-linecap="round"/>
        <g transform="translate(${(X(endAt.lon) - 62).toFixed(1)} ${(Y(endAt.lat) + 40).toFixed(1)})"><svg x="0" y="0" width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#3b1f12" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${ICON.plane}</svg><text x="30" y="19" class="reg">TO GOA</text></g>` : "";
    const road = pts.map((p, i) => `${i ? "L" : "M"}${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(" ");
    const pins = MS.map((s, i) => { const [x, y] = pts[i], up = (i === 2 || i === 4) ? 36 : -24;
      return `<a class="pt" href="${esc(s.page)}" aria-label="${esc(s.title)}"><circle cx="${x}" cy="${y}" r="15" fill="${esc(s.pagri)}" stroke="#3b1f12" stroke-width="3"/>
        <text x="${x}" y="${y + 5}" text-anchor="middle" class="n" fill="${esc(s.ink || "#fff")}">${esc(s.no)}</text>
        ${s.id === "udaipur" ? `<text x="${x + 22}" y="${y + 6}" text-anchor="start" class="lab">${esc(s.short)}</text>` : `<text x="${x}" y="${y + up}" text-anchor="middle" class="lab">${esc(s.short)}</text>`}</a>`; }).join("");
    const map = `<section class="map reveal" aria-label="Route map"><h2>The royal route</h2><p>Twenty-one stops, from late November to New Year's Eve: first a flight east to the hills of Meghalaya, the rhinos of Kaziranga, Umananda and Kamakhya at Guwahati, the layered sunset of Pobitora, two weddings in Bangalore, Anitha's pilgrimage to Mumbai and Shirdi, our niece Suchi's wedding (and our own 25th) near Maddur, and a few days back home in Mysore, then about 2,125 km by road from Delhi through the Thar to the lakes of Udaipur, the dargah at Ajmer and holy Pushkar and back to Jaipur, then a flight south to the beaches of Goa, the Konkan Railway down the coast, Kukke Subramanya and the coffee hills of Coorg, and New Year's week at home in Mysore. Tap a city to open it.</p>
      <svg viewBox="0 0 ${Wd} ${Hd}" role="img" aria-label="A flight from Delhi to Guwahati and the road to Shillong; then the route from Delhi via Agra, Abhaneri, Jaipur, Deshnoke and Bikaner to Jaisalmer, Jodhpur, Udaipur and Pushkar, then back to Jaipur, a flight to Goa, the train to Mangalore and the drive through Kukke and Coorg to Mysore">
        <rect x="0" y="0" width="${Wd}" height="${Hd}" rx="18" fill="#f6e7c8"/>
        <path d="M0 ${Hd * 0.55} C ${Wd * 0.15} ${Hd * 0.4}, ${Wd * 0.25} ${Hd * 0.7}, ${Wd * 0.42} ${Hd * 0.62}" stroke="#e7cf9f" stroke-width="60" fill="none" stroke-linecap="round" opacity=".7"/>
        <text x="${X(72.0)}" y="${Y(28.3)}" class="reg">THAR DESERT</text><text x="${X(75.6)}" y="${Y(25.6)}" text-anchor="middle" class="reg">RAJASTHAN</text><text x="${X(72.6)}" y="${Y(24.75)}" text-anchor="middle" class="reg">MEWAR</text><text x="${X(78.75)}" y="${Y(25.95)}" text-anchor="end" class="reg">UTTAR PRADESH</text>
        <path d="${road}" stroke="#3b1f12" stroke-width="7" fill="none" stroke-linecap="round" stroke-linejoin="round" opacity=".18"/>
        <path d="${road}" stroke="#7a1f2b" stroke-width="3.5" fill="none" stroke-dasharray="10 8" stroke-linecap="round"/>${back}${pins}${OFF.length > 1 ? `<path d="${OFF.map((s, i) => { const [x, y] = insetXY(i); return `${i ? "L" : "M"}${x + 30} ${y + 32}`; }).join(" ")}" stroke="#3b1f12" stroke-width="2.5" fill="none" stroke-dasharray="3 6" stroke-linecap="round"/>` : ""}${OFF.map((s, i) => { const [ix, iy] = insetXY(i); return `<a class="pt" href="${esc(s.page)}" aria-label="${esc(s.title)}"><g transform="translate(${ix} ${iy})"><rect width="174" height="64" rx="14" fill="#fff8ec" stroke="#3b1f12" stroke-width="2.5" stroke-dasharray="6 5"/><circle cx="30" cy="32" r="16" fill="${esc(s.pagri)}" stroke="#3b1f12" stroke-width="3"/><text x="30" y="38" text-anchor="middle" class="n" fill="${esc(s.ink || "#fff")}">${esc(s.no)}</text><text x="54" y="30" class="lab">${esc(s.short)}</text><text x="54" y="50" class="reg">${esc(s.inset || "")}</text></g></a>`; }).join("")}${EX.map((s, i) => { const [ix, iy] = s.inset_at, d0 = MS[0], pv = i ? EX[i - 1].inset_at : null, EH = EX.filter(x => x.inset_at[0] === EX[0].inset_at[0]).length > 3 ? 36 : EX.length > 2 ? 46 : 64, h2 = EH / 2, ly = EH > 40 ? h2 - 2 : 15, ry = EH > 40 ? h2 + 16 : 30; return `<path d="${pv ? (ix < pv[0] ? `M${pv[0]} ${pv[1] + h2} L${ix + 150} ${iy + h2}` : iy === pv[1] ? `M${pv[0] + 150} ${pv[1] + h2} L${ix} ${iy + h2}` : iy < pv[1] ? `M${pv[0] + 30} ${pv[1]} L${ix + 30} ${iy + EH}` : `M${pv[0] + 30} ${pv[1] + EH} L${ix + 30} ${iy}`) : `M${(X(d0.lon) + 15).toFixed(1)} ${Y(d0.lat).toFixed(1)} L${ix} ${iy + h2}`}" stroke="#3b1f12" stroke-width="2.5" fill="none" stroke-dasharray="3 6" stroke-linecap="round"/><a class="pt" href="${esc(s.page)}" aria-label="${esc(s.title)}"><g transform="translate(${ix} ${iy})"><rect width="150" height="${EH}" rx="14" fill="#fff8ec" stroke="#3b1f12" stroke-width="2.5" stroke-dasharray="6 5"/><circle cx="30" cy="${h2}" r="${EH > 56 ? 16 : EH > 40 ? 14 : 12}" fill="${esc(s.pagri)}" stroke="#3b1f12" stroke-width="3"/><text x="30" y="${h2 + 6}" text-anchor="middle" class="n" fill="${esc(s.ink || "#fff")}">${esc(s.no)}</text><text x="54" y="${ly}" class="lab"${s.short.length > 7 ? ' textLength="86" lengthAdjust="spacingAndGlyphs"' : ""}>${esc(s.short)}</text><text x="54" y="${ry}" class="reg">${esc(s.inset || "")}</text></g></a>`; }).join("")}</svg>
      <ul class="legs">${EX.flatMap(s => s.legs || []).map(([a, b]) => `<li><b>${esc(a)}</b><span>${esc(b)}</span></li>`).join("")}${MS.slice(1).map((s, i) => `<li><b>${esc(MS[i].short)} → ${esc(s.short)}</b><span>≈${s.km - MS[i].km} km</span></li>`).join("")}${OFF.flatMap(s => s.legs || []).map(([a, b]) => `<li><b>${esc(a)}</b><span>${esc(b)}</span></li>`).join("")}</ul></section>`;
    const hero = K.order.find(m => src(m.file) === src(e.hero));
    const cards = S.map(s => `<li class="reveal"><a class="gatecard" href="${esc(s.page)}" style="--g:${esc(s.pagri)};--gi:${esc(s.ink || "#fff")}">
        <span class="th">${thumbOf(s)}</span><span class="cb"><i>${esc(s.no)}</i><b>${esc(s.title)}</b><em>${esc(s.when)}</em><span>${esc(s.lede || "")}</span>
        <span class="st">${countOf(s)} photos &amp; videos · ${stopsOf(s).length} stop${stopsOf(s).length === 1 ? "" : "s"}</span></span></a></li>`).join("");
    const st = hubData.stamp;
    return `${bar}<header class="top"><div class="wrap"><div class="kick"><span>${esc(K.longDate)}</span><span>·</span><span>${esc(e.location)}</span></div>
      <h1>${esc(e.name)}</h1><p class="sub">${esc(e.description)}</p></div>${fort}</header>
      <main class="wrap">
        <section class="intro reveal">${hero ? `<figure class="archfr"><div data-k="${k(hero)}" tabindex="0" role="button" aria-label="Open photo: ${esc(hero.title)}"><img src="${src(hero.file)}" width="${hero.w}" height="${hero.h}" alt="${esc(hero.description)}"></div><figcaption>${esc(hero.title)} · ${esc(hero.location || "")}</figcaption></figure>` : ""}
          <div class="story">${seal25}${K.paras.map(p => `<p>${esc(p)}</p>`).join("")}<p><a href="${esc(S[0].page)}">Start in ${esc(S[0].title)} →</a></p></div></section>
        ${map}
        <h2 class="bh">City by city <small>${K.order.length} photos &amp; videos</small></h2><ol class="cities">${cards}</ol>
        ${st ? `<section class="stamp reveal" aria-label="Rajasthani turban stamp"><figure><img src="${esc(st.img)}" alt="${esc(st.label)}" loading="lazy"></figure>
          <div><small>Theme of the trip</small><h3>Forts and pagris</h3><p>In Rajasthan the turban (pagri or safa) says where you are from and what the day is: saffron and pink for weddings and festivals, leheriya waves for the monsoon. On these pages every city wears its own: cloud blue for Meghalaya, rhino slate for Kaziranga, muga gold for Guwahati, sunset violet for Pobitora, Garden City green for Bangalore, Sai saffron for Mumbai and Shirdi, wedding-silk wine for Maddur, sandalwood for the days back in Mysore, marigold for Delhi, marble white for Agra, stepwell indigo for Abhaneri, pink for Jaipur, desert red for Bikaner, golden sand for Jaisalmer, Brahmin blue for Jodhpur, lake green for Udaipur, rose for Pushkar, Fontainhas coral for Goa, areca green for Kukke, coffee brown for Coorg and silk crimson for Mysore.</p>
          <p class="src">Image: <a href="${esc(st.source)}" target="_blank" rel="noopener">${esc(st.label)}</a>, ${esc(st.credit)}, Wikimedia Commons (${esc(st.license)}).</p></div></section>` : ""}
        ${cartoon()}
      </main>${foot({ href: S[0].page, title: S[0].title }, "Start")}`;
  }

  /* a city is one page: the story, an optional city guide, then every stop in order */
  function cityView() {
    const st = stopsOf(sec), next = S[S.indexOf(sec) + 1];
    const nav = `<nav class="stops" aria-label="Stops in ${esc(sec.title)}"><div class="wrap"><a href="#top" class="on"><i>⌂</i>Top</a>${st.map((c, n) =>
      `<a href="#${esc(c.id)}"><i>${n + 1}</i>${esc(cap(c.title.split(":").pop().trim()))}</a>`).join("")}</div></nav>`;
    const stop = (c, n) => `<section class="stop" id="${esc(c.id)}" aria-label="${esc(c.title)}">
      <header class="sh reveal"><span class="jh">${n + 1}</span><div><small>Stop ${n + 1} of ${st.length}${c.about && c.about.tag ? " · " + esc(c.about.tag) : ""}</small>
        <h2>${esc(c.title)}</h2><p class="meta">${esc([c.time, count(c)].filter(Boolean).join(" · "))}</p>${c.text ? `<p class="lede">${esc(c.text)}</p>` : ""}</div></header>
      ${guide(c.about, c.title)}${stickers(c)}${news(c)}<div class="photos">${rowsOf(c.items)}</div>${c.id === "karni" ? cartoon() : cartoonOf(c.cartoon)}</section>`;
    const body = `<header class="top" id="top"><div class="wrap"><div class="kick"><span class="jh">${esc(sec.no)}</span><span>${esc(sec.when)}</span><span>·</span><span>${st.length} stop${st.length === 1 ? "" : "s"}</span><span>·</span><span>${countOf(sec)} photos &amp; videos</span></div>
        <p class="crumb"><a href="index.html">${esc(e.name)}</a></p><h1>${esc(sec.title)}</h1>${sec.lede ? `<p class="sub">${esc(sec.lede)}</p>` : ""}</div>${fort}</header>
      ${nav}<main class="wrap">${sec.story ? `<article class="story reveal">${story(sec.story)}</article>` : ""}${guide(sec.guide, sec.title)}${st.map(stop).join("")}</main>`;
    document.getElementById("app").innerHTML = bar + body + foot(next ? { href: next.page, title: next.title } : { href: "index.html", title: "All cities" }, next ? "Next city" : "Back to");
    document.title = `${sec.title} · ${e.name} · ${K.journalTitle}`;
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
    if (location.hash) { const t = document.getElementById(decodeURIComponent(location.hash.slice(1))); if (t) setTimeout(() => scrollTo({ top: t.getBoundingClientRect().top + scrollY - 120 }), 60); }
    wire();
  }

  /* one video at a time; parts roll on; keyboard opens photos */
  function wire() {
    const g = document.querySelector(".gates"), on = g && g.querySelector(".on");
    if (on && g.scrollWidth > g.clientWidth) g.scrollLeft = on.offsetLeft - g.offsetLeft - g.clientWidth / 2 + on.offsetWidth / 2;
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
  else cityView();
  EventKit.lightbox(K, { accent: "#e8a317", font: 'Martel, Georgia, serif', titleFont: '800 1.7rem/1.1 Sarpanch, Impact, sans-serif', bg: "rgba(43,20,10,.96)", radius: 10 });
})();
