/* Europe 2024 · renders the hub (data-section="") and each section page (data-section="<id>")
   from event.json (via journal.js). All text comes from event.json: sections, chapters, media. */
(function () {
  const K = EventKit.init();
  if (!K) return;
  const { e, esc, src } = K;
  const sid = document.body.dataset.section || "";
  const S = e.sections || [];
  const sec = S.find(s => s.id === sid);
  const k = m => K.order.indexOf(m);
  const stopsOf = s => K.chapters.filter(c => c.section === s.id);
  const countOf = s => stopsOf(s).reduce((n, c) => n + c.items.length, 0);
  const flap = t => `<span class="flap" aria-label="${esc(t)}">${[...t].map((ch, i) => `<b aria-hidden="true" style="animation-delay:${(i * 0.03).toFixed(2)}s">${ch === " " ? "&nbsp;" : esc(ch)}</b>`).join("")}</span>`;

  const strip = `<div class="strip"><div class="wrap"><a class="hub" href="index.html">EUROPE</a><div class="line">${S.map(s =>
    `<a href="${esc(s.page)}" class="${s.id === sid ? "on" : ""}" ${s.id === sid ? 'aria-current="page"' : ""}><i></i><span>${esc(s.title)}</span></a>`).join("")}</div>
    <a class="homeb" href="${K.home}" aria-label="Back to the journal home page" title="Journal home"><svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M3 10.5 12 3l9 7.5" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/><path d="M5.5 9v11h5v-6h3v6h5V9" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"/></svg></a></div></div>`;

  const media = m => m.type === "video"
    ? `<video src="${src(m.file)}" poster="${src(m.poster)}" width="${m.w}" height="${m.h}" controls playsinline preload="none" aria-label="${esc(m.description)}"></video>`
    : `<div data-k="${k(m)}" tabindex="0" role="button" aria-label="Open photo: ${esc(m.title)}"><img src="${src(m.file)}" width="${m.w}" height="${m.h}" alt="${esc(m.description)}" loading="lazy"></div>`;
  const photo = m => `<figure class="ph reveal" style="flex:${(K.ratio(m) * 10).toFixed(2)} 1 0"><div class="fr">${media(m)}</div>
    <figcaption><b>${esc(m.title)}</b>${esc(m.description)}${m.time ? `<br><span>${esc(m.time)}</span>` : ""}</figcaption></figure>`;
  const rowsOf = a => { let h = ""; for (let i = 0; i < a.length; i += 2) { const r = a.slice(i, i + 2); h += `<div class="row${r.length === 1 && K.ratio(r[0]) < 1.2 ? " solo" : ""}">${r.map(photo).join("")}</div>`; } return h; };
  const story = t => t.split(/\n{2,}/).filter(Boolean).map(p => p.startsWith("## ") ? `<h3>${esc(p.slice(3))}</h3>` : `<p>${esc(p)}</p>`).join("");

  const foot = next => `<footer class="end"><div class="wrap">
    ${next ? `<a class="next" href="${esc(next.page)}">${sid ? "Next part" : "Start"}: ${esc(next.title)} →</a>` : ""}
    ${e.closing ? `<p class="close">${esc(e.closing)}</p>` : ""}
    <nav>${sid ? `<a href="index.html">Europe: all four parts</a>` : ""}${K.prev ? `<a href="${src(K.prev.page)}">Earlier: ${esc(K.prev.name)}</a>` : ""}<a href="${K.home}">Back to the journal</a>${K.next ? `<a href="${src(K.next.page)}">Next: ${esc(K.next.name)}</a>` : ""}</nav>
    <div class="chips">${K.chipLinks().map(c => `<a href="${c.href}">${esc(c.label)}</a>`).join("")}</div></div></footer>`;

  let html;
  if (!sec) {
    /* the hub: a departure board */
    const hero = K.order.find(m => src(m.file) === src(e.hero));
    html = `${strip}
    <header class="top"><div class="wrap"><div class="kick"><span>${esc(K.longDate)}</span><span>·</span><span>${esc(e.location)}</span></div>
      <h1>${esc(e.name)}</h1><p class="sub">${esc(e.description)}</p></div></header>
    <main class="wrap">
      <section class="board" aria-label="The four parts of the trip"><h2><span>Vertrek · Departures</span><span>${S.length} parts</span></h2>
      ${S.map(s => { const st = stopsOf(s), n = countOf(s);
        return `<a class="dep" href="${esc(s.page)}"><span class="t">${esc(s.when || "To come")}</span>
          <span><span class="to">${flap(s.title)}</span><span class="via">${st.length ? "via " + st.map(c => esc(c.title)).join(" · ") : esc(s.subtitle || "Stops to be announced")}</span></span>
          <span class="sp" aria-label="Part ${s.no}">${s.no}</span>
          <span class="st ${n ? "ok" : "wait"}">${n ? `Arrived · ${n} photos &amp; videos` : "Coming soon"}</span></a>`; }).join("")}
      </section>
      <section class="intro reveal">${hero ? `<figure><div data-k="${k(hero)}" tabindex="0" role="button" aria-label="Open photo: ${esc(hero.title)}" style="cursor:zoom-in"><img src="${src(hero.file)}" width="${hero.w}" height="${hero.h}" alt="${esc(hero.description)}"></div><figcaption class="cap">${esc(hero.title)} · ${esc(hero.location || "")}</figcaption></figure>` : ""}
        <div>${K.paras.map(p => `<p>${esc(p)}</p>`).join("")}<p><a href="${esc(S[0].page)}">Start with ${esc(S[0].title)} →</a></p></div></section>
    </main>${foot(S[0])}`;
  }
  /* hub: render once */
  if (!sec) { document.getElementById("app").innerHTML = html; wire(); }

  /* section pages: an overview, and one sub-page per stop at #<stop id> */
  /* "Station guide": what the place is known for, a little history and a local speciality (chapter.about),
     with an emblem from Wikimedia Commons (about.web) and a link to read more */
  function guide(c) {
    const a = c.about; if (!a) return "";
    const w = a.web || {}, place = c.title.split(":")[0];
    return `<section class="guide reveal" aria-label="About ${esc(place)}">
      <div class="gh"><span class="gi" aria-hidden="true">i</span><div><small>Station guide · ${esc(place)}</small><b>${esc(a.known_for)}</b></div>
        ${w.img ? `<figure class="emb${/\.jpe?g$/i.test(w.img) ? " photo" : ""}"><img src="${esc(w.img)}" alt="${esc(w.label || "")}" loading="lazy"><figcaption>${esc(w.label || "")}</figcaption></figure>` : ""}</div>
      <ul class="facts">${(a.facts || []).map(f => `<li>${esc(f)}</li>`).join("")}</ul>
      ${a.try ? `<p class="try"><b>Local speciality</b><span>${esc(a.try)}</span></p>` : ""}
      ${w.img || w.wiki ? `<p class="src">${w.img ? `Image: <a href="${esc(w.source)}" target="_blank" rel="noopener">${esc(w.label)}</a>${w.credit ? " by " + esc(w.credit) : ""}, Wikimedia Commons${w.license ? " (" + esc(w.license) + ")" : ""}. ` : ""}${w.wiki ? `<a href="${esc(w.wiki)}" target="_blank" rel="noopener">Read more on Wikipedia →</a>` : ""}</p>` : ""}
    </section>`;
  }
  const PASSICON = {
    train: '<svg viewBox="0 0 24 24"><rect x="5" y="3" width="14" height="13" rx="3"/><path d="M5 10h14M9 20l-2 2M15 20l2 2M8 16l-1 4h10l-1-4"/><circle cx="9" cy="13" r=".8"/><circle cx="15" cy="13" r=".8"/></svg>',
    museum: '<svg viewBox="0 0 24 24"><path d="M3 9l9-5 9 5M5 9v9M9.5 9v9M14.5 9v9M19 9v9M3 21h18M4 18h16"/></svg>'
  };
  /* A stop's music (chapter.beatles): a tracklist of songs with notes, and optionally a crate of
     records drawn in CSS (sleeve colour + vinyl disc that slides out and spins on hover or focus) */
  /* A remembrance panel (chapter.memorial): figures about the people who suffered and died there */
  function memorial(c) {
    const m = c.memorial; if (!m) return "";
    return `<section class="memorial reveal" aria-label="${esc(m.heading)}">
      <h2 class="mm-h"><span class="mm-flame" aria-hidden="true"></span>${esc(m.heading)}</h2>
      <ul class="mm-figs">${(m.figures || []).map(f => `<li><b>${esc(f.n)}</b><span>${esc(f.t)}</span></li>`).join("")}</ul>
      ${m.note ? `<p class="mm-note">${esc(m.note)}</p>` : ""}
    </section>`;
  }
  /* A gallery of free-licence prints from the web (chapter.prints {heading, note, items [{img,label,credit,license,source,text}]}),
     saved in web/, each with its credit, licence and a link to the source */
  function prints(c) {
    const g = c.prints; if (!g) return "";
    return `<section class="prints reveal" aria-label="${esc(g.heading)}">
      <h2 class="pr-h">${esc(g.heading)}</h2>
      <ul class="pr-list">${(g.items || []).map(x => `<li><figure><img src="${esc(x.img)}" alt="${esc(x.label)}" loading="lazy"><figcaption><b>${esc(x.label)}</b>${x.text ? `<span>${esc(x.text)}</span>` : ""}<small>${esc(x.credit)} · ${esc(x.license)} · <a href="${esc(x.source)}" target="_blank" rel="noopener">source</a></small></figcaption></figure></li>`).join("")}</ul>
      ${g.note ? `<p class="pr-note">${esc(g.note)}</p>` : ""}
    </section>`;
  }
  /* Gladiators on screen and in comics (chapter.screen {heading, note, items [{kind, title, year, quote, who, text}]}):
     a comic strip of story panels, each with a speech bubble; drawn for this page, no film stills or comic art */
  function screen(c) {
    const g = c.screen; if (!g) return "";
    return `<section class="screen reveal" aria-label="${esc(g.heading)}">
      <h2 class="sc-h">${esc(g.heading)}</h2>
      <ol class="sc-strip">${(g.items || []).map(x => `<li><span class="sc-kind">${esc(x.kind)}</span><h3>${esc(x.title)} <em>${esc(String(x.year || ""))}</em></h3>${x.quote ? `<q class="sc-bub">${esc(x.quote)}</q>${x.who ? `<small class="sc-who">${esc(x.who)}</small>` : ""}` : ""}<p>${esc(x.text)}</p></li>`).join("")}</ol>
      ${g.note ? `<p class="sc-note">${esc(g.note)}</p>` : ""}
    </section>`;
  }
  /* "The Daily Walk" (chapter.news {heading, date, items[{place, head, text, source, url}]}): a newspaper clipping of what
     was in the news that day, each item linked to its source */
  function news(c) {
    const n = c.news; if (!n) return "";
    return `<section class="news reveal" aria-label="${esc(n.heading)}">
      <h2 class="nw-h"><span>${esc(n.heading)}</span><small>${esc(n.date || "")}</small></h2>
      <div class="nw-list">${(n.items || []).map(x => `<article><small>${esc(x.place || "")}</small><h3>${esc(x.head)}</h3><p>${esc(x.text)}</p>${x.url ? `<a href="${esc(x.url)}" target="_blank" rel="noopener">${esc(x.source || "source")} ↗</a>` : ""}</article>`).join("")}</div>
    </section>`;
  }
  /* Souvenir stickers (chapter.stickers [{i: icon, t: label, s: small print}]): die-cut round stickers with
     line icons drawn for this page (no brand logos) */
  const STICKICON = {
    cannon: '<circle cx="7" cy="17" r="4"/><circle cx="7" cy="17" r="1"/><path d="M9 14l11-6 1.5 3-11 6M3 21h8"/>',
    horse: '<path d="M6 21v-6c0-3 2-5 5-6l1-4 2 2c2 0 4 2 5 4l1 3-2 1-2-2-2 2v6M10 21v-5M16 9h.01M14 5l-1-2"/>',
    sabre: '<path d="M4 20c6-4 11-10 15-17M3 21l3-3M6 18l-2-2M5 15l4 4"/>',
    cross: '<path d="M12 3v18M7 8h10M9 21h6"/>',
    eagle: '<path d="M12 6c-1-2-3-3-5-2 1 1 1 2 0 3-2 0-4 1-5 3 2 0 4 0 5 1-1 2-1 4 0 6l3-2 2 4 2-4 3 2c1-2 1-4 0-6 1-1 3-1 5-1-1-2-3-3-5-3-1-1-1-2 0-3-2-1-4 0-5 2z"/>',
    sunflower: '<circle cx="12" cy="9" r="2.6"/><path d="M12 3.5v1.6M12 12.9v1.6M6.5 9h1.6M15.9 9h1.6M8.1 5.1l1.1 1.1M14.8 11.8l1.1 1.1M8.1 12.9l1.1-1.1M14.8 6.2l1.1-1.1M12 14.5V22M12 19c-2 0-3.5-1-4-2.5 2 0 3.5.8 4 2.5zM12 17.5c1.6 0 3-.8 3.6-2.2-1.8 0-3.1.7-3.6 2.2z"/>',
    windmill: '<path d="M10 22l1-10h2l1 10zM12 11l-6-6M12 11l6-6M12 11l-6 6M12 11l6 6M9 22h6"/><circle cx="12" cy="11" r="1"/>',
    bike: '<circle cx="6" cy="16" r="4"/><circle cx="18" cy="16" r="4"/><path d="M6 16l4-8h5l3 8M10 8l2 8h-6M14 5h2.5M9 6h3"/>',
    tulip: '<path d="M12 13c-3 0-5-2-5-6l2.5 2L12 5l2.5 4L17 7c0 4-2 6-5 6zM12 13v9M12 19c-2.5 0-4-1.5-4.5-3.5 2.5 0 4 1.3 4.5 3.5zM12 18c2 0 3.5-1.2 4-3-2 0-3.5 1-4 3z"/>',
    frame: '<rect x="3" y="4" width="18" height="16" rx="1"/><rect x="6" y="7" width="12" height="10"/><path d="M6 15l4-4 3 3 2-2 3 3"/><circle cx="15" cy="9.5" r="1"/>',
    star: '<path d="M12 3l2.6 5.6 6 .7-4.5 4.1 1.2 6L12 16.4 6.7 19.4l1.2-6-4.5-4.1 6-.7z"/>',
    grid: '<rect x="3" y="3" width="18" height="18"/><path d="M3 10h18M10 3v18M10 15h11M16 10v11"/>',
    palette: '<path d="M12 3a9 9 0 1 0 0 18c1.5 0 2-1 2-2s-1-1.5-1-2.5 1-1.5 2-1.5h2a4 4 0 0 0 4-4c0-4.5-4-8-9-8z"/><circle cx="7.5" cy="11" r="1.2"/><circle cx="10" cy="7" r="1.2"/><circle cx="15" cy="7" r="1.2"/>',
    sparkle: '<path d="M12 2l2 7 7 3-7 3-2 7-2-7-7-3 7-3z"/><path d="M19 2v4M17 4h4M5 18v4M3 20h4"/>',
    arc: '<path d="M3 21V6h18v15h-6v-6a3 3 0 0 0-6 0v6z"/><path d="M2 6h20M4 3h16v3H4zM6 10h2M16 10h2"/>',
    croissant: '<path d="M3 15c2-6 6-9 9-9s7 3 9 9c-2 1-4 1-5-1-1 2-3 3-4 3s-3-1-4-3c-1 2-3 2-5 1z"/><path d="M8 10l2 4M16 10l-2 4M12 6v8"/>',
    lock: '<path d="M8 11V8a4 4 0 0 1 8 0v3"/><path d="M12 21c-5-3-7-6-7-8.5a3.5 3.5 0 0 1 7-1.5 3.5 3.5 0 0 1 7 1.5c0 2.5-2 5.5-7 8.5z"/>',
    heart: '<path d="M12 20s-8-5-8-11a4.5 4.5 0 0 1 8-2.8A4.5 4.5 0 0 1 20 9c0 6-8 11-8 11z"/>',
    clapper: '<path d="M3 10h18v10H3z"/><path d="M3 10l1-5 16 0-1 5M7 5l-1 5M12 5l-1 5M17 5l-1 5"/>',
    mandolin: '<path d="M10 14a5 5 0 1 0 0 7 5 5 0 0 0 0-7z"/><path d="M11 15l8-8M17 5l2-2 2 2-2 2M8.5 17.5h.01M13 10l1 1"/>',
    dog: '<path d="M5 9c0-3 2-5 5-5h2c3 0 5 2 5 5v4a5 5 0 0 1-5 5h-2a5 5 0 0 1-5-5z"/><path d="M5 9L3 14M17 9l2 5M9 10h.01M13 10h.01M10 14h2M11 14v1.5"/>',
    mountain: '<path d="M2 20l7-12 4 6 3-4 6 10z"/><path d="M7.5 10.5l1.5 1 1.5-1M15 12l1 .8 1-.8"/>',
    sax: '<path d="M14 3h4M16 3v9c0 4-2 8-6 8s-5-3-5-5 1-3 2-3 2 1 2 2"/><path d="M16 7h2M16 10h2M5 12c1-1 3-1 4 0"/>',
    mic: '<rect x="9" y="2" width="6" height="11" rx="3"/><path d="M6 10a6 6 0 0 0 12 0M12 16v5M8 21h8"/>',
    balloon: '<path d="M12 2a7 7 0 0 0-7 7c0 4 4 7 6 9h2c2-2 6-5 6-9a7 7 0 0 0-7-7z"/><path d="M12 2c-2 2-3 5-3 7s1 6 2 9M12 2c2 2 3 5 3 7s-1 6-2 9M10 18h4l-.5 3h-3z"/>',
    gauge: '<circle cx="6" cy="16" r="3"/><circle cx="18" cy="16" r="3"/><path d="M6 16h12M2 21h20M4 21l2-5M20 21l-2-5M9 8h6M12 5v6M9 8l-2 2M15 8l2 2"/>',
    violin: '<path d="M14 3l7 7M18.5 4.5l1-1M15 10l-6 6"/><path d="M14.5 9.5c-1.5-1.5-4-1.2-5 .3-.7 1-.4 2-1.4 2.6-1.3.7-3.4.2-4.4 1.8-1.3 2 0 5.2 2.1 6.4 2.2 1.3 5 .3 5.6-1.7.4-1.2-.2-2.6.6-3.5.8-.8 2-.3 2.9-1.2 1.3-1.3 1.2-3.3-.4-4.7z"/>',
    fountain: '<path d="M12 4v10M12 6c-3 0-5 2-6 5M12 6c3 0 5 2 6 5M12 9c-1.5 0-2.5 1-3 2.5M12 9c1.5 0 2.5 1 3 2.5M4 17h16M6 17v3h12v-3"/>',
    coffee: '<path d="M4 9h12v5a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5z"/><path d="M16 10h2a2 2 0 0 1 0 4h-2M8 3c0 1.5 1 1.5 1 3M12 3c0 1.5 1 1.5 1 3M3 21h14"/>',
    wheel: '<circle cx="12" cy="10" r="7"/><circle cx="12" cy="10" r="1.2"/><path d="M12 3v14M5 10h14M7 5l10 10M17 5L7 15M9 21l3-11 3 11M7 21h10"/>',
    masks: '<path d="M3 4h9v5a4.5 4.5 0 0 1-9 0z"/><path d="M5.5 7h1M8.5 7h1M5.5 10.5c1 1 3 1 4 0"/><path d="M12 9h9v5a4.5 4.5 0 0 1-9 0z"/><path d="M14.5 12h1M17.5 12h1M14.5 16.5c1-1 3-1 4 0"/>',
    note: '<path d="M9 18V5l11-2v13"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="17.5" cy="16" r="2.5"/>',
    spire: '<path d="M12 2l2 7v12h-4V9zM10 13h4M6 21h12M7 21v-6h3M17 21v-6h-3"/>',
    cake: '<path d="M4 11h16v9H4zM4 15h16M6 11V9h12v2M12 4v5M12 4c-1 1-1 2 0 2s1-1 0-2"/>',
    palace: '<path d="M3 21h18M4 21V11h16v10M2 11l10-6 10 6M8 21v-5h3v5M13 16h3v5M12 5V2"/>',
    crown: '<path d="M3 8l4 4 5-7 5 7 4-4-2 11H5z"/><path d="M5 19h14"/>',
    rose: '<path d="M12 13c-3 0-5-2-5-5 2 0 3 1 3 1s0-3 2-5c2 2 2 5 2 5s1-1 3-1c0 3-2 5-5 5zM12 13v8M12 17c-2 0-3-1-4-2M12 18c2 0 3-1 4-2"/>',
    wave: '<path d="M2 9c2-2 4-2 6 0s4 2 6 0 4-2 6 0M2 14c2-2 4-2 6 0s4 2 6 0 4-2 6 0M2 19c2-2 4-2 6 0s4 2 6 0 4-2 6 0"/>',
    church: '<path d="M12 2v4M10 4h4M8 10l4-4 4 4v11H8zM3 21h18M5 21v-7l3-2M19 21v-7l-3-2M11 21v-4h2v4"/>',
    swan: '<path d="M8 18c-3 0-5-2-5-4h9c2 0 4-2 4-5V7a2 2 0 0 0-4 0"/><path d="M12 7l-2-1M3 14c3 0 5 4 10 4s7-3 8-6c-2 1-4 1-5 0"/><path d="M2 21c2-1 4-1 6 0s4 1 6 0 4-1 6 0"/>',
    edelweiss: '<circle cx="12" cy="12" r="2"/><path d="M12 10c-1-3-1-6 0-8 1 2 1 5 0 8M14 12c3-1 6-1 8 0-2 1-5 1-8 0M12 14c1 3 1 6 0 8-1-2-1-5 0-8M10 12c-3 1-6 1-8 0 2-1 5-1 8 0M13.5 10.5c1.5-2.5 3.5-4.5 5.5-5-.5 2-2.5 4-5.5 5M13.5 13.5c2.5 1.5 4.5 3.5 5 5.5-2-.5-4-2.5-5-5.5M10.5 13.5c-1.5 2.5-3.5 4.5-5.5 5 .5-2 2.5-4 5.5-5M10.5 10.5c-2.5-1.5-4.5-3.5-5-5.5 2 .5 4 2.5 5 5.5"/>',
    gazebo: '<path d="M3 9l9-6 9 6M4 9h16M6 9v10M18 9v10M10 9v10M14 9v10M3 19h18M6 14h12"/>',
    cheese: '<path d="M2 17l14-11 6 5v7H2z"/><path d="M2 17h20"/><circle cx="7" cy="20" r="1"/><circle cx="12" cy="13.5" r="1.4"/><circle cx="17" cy="15" r="1"/><circle cx="16" cy="10" r="1"/>',
    swisscross: '<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M10 7h4v3h3v4h-3v3h-4v-3H7v-4h3z"/>',
    chocolate: '<rect x="5" y="2" width="14" height="20" rx="1.5"/><path d="M5 8h14M5 14h14M12 2v12M5 14l6 8"/>',
    cow: '<path d="M7 8c-2 0-4-1-5-3 2 0 4 0 5 1M17 8c2 0 4-1 5-3-2 0-4 0-5 1"/><path d="M7 7h10l-1 9a4 4 0 0 1-8 0z"/><path d="M9 11h.01M15 11h.01M10 17h4"/>',
    bell: '<path d="M6 17V10a6 6 0 0 1 12 0v7z"/><path d="M4 17h16M9 4h6M12 17v2.5"/><circle cx="12" cy="21" r="1.2"/>',
    grapes: '<path d="M12 6V3M12 4c2-2 4-2 5-1"/><circle cx="9" cy="9" r="2"/><circle cx="15" cy="9" r="2"/><circle cx="12" cy="11" r="2"/><circle cx="9" cy="14" r="2"/><circle cx="15" cy="14" r="2"/><circle cx="12" cy="17" r="2"/><circle cx="12" cy="7" r="2"/>',
    rainbow: '<path d="M2 18a10 10 0 0 1 20 0M5.5 18a6.5 6.5 0 0 1 13 0M9 18a3 3 0 0 1 6 0"/>',
    film: '<rect x="3" y="5" width="18" height="14" rx="1.5"/><path d="M7 5v14M17 5v14M3 9h4M3 15h4M17 9h4M17 15h4M10 9.5v5l4-2.5z"/>',
    sheep: '<path d="M6 11a3 3 0 0 1 4-3 3 3 0 0 1 5 0 3 3 0 0 1 3 4 3 3 0 0 1-2 5H8a3 3 0 0 1-2-6z"/><path d="M6 11c-2 0-3 1-3 2.5S4 16 5.5 15M9 17v3M15 17v3"/>',
    crossbow: '<path d="M4 8c4-4 12-4 16 0M4 8l8 4 8-4M12 4v17M10 18l2 3 2-3"/>',
    apple: '<path d="M12 8c-2-2-7-1-7 4 0 4 3 8 5 8 1 0 1.5-.5 2-.5s1 .5 2 .5c2 0 5-4 5-8 0-5-5-6-7-4z"/><path d="M12 8c0-2 1-4 3-5"/>',
    knife: '<rect x="3" y="12" width="17" height="6" rx="3"/><path d="M6 12L19 5.5c1 .5 1.2 1.8.3 2.5L10 12M10.2 15h3.6M12 13.2v3.6"/>',
    flag: '<path d="M5 21V4M5 4h11l-2 4 2 4H5"/>',
    lion: '<path d="M8 10a4 4 0 1 1 8 0v3a4 4 0 0 1-8 0z"/><path d="M8 9C6 8 5 9 4 11c2 0 3 1 4 2M16 9c2-1 3 0 4 2-2 0-3 1-4 2M10 11h.01M14 11h.01M11 14h2M12 14v1.5"/><path d="M6 6c1-2 3-3 6-3s5 1 6 3"/>',
    rowing: '<path d="M2 16c3 2 17 2 20 0M6 15l2-6M12 15V8M18 15l-2-6M3 8l18 9"/>',
    parliament: '<path d="M2 20h20M3 20v-6h18v6M12 3v3M9 14v-4a3 3 0 0 1 6 0v4M5 14v-3l1-2 1 2v3M17 14v-3l1-2 1 2v3M7 17h1M11 17h2M16 17h1"/>',
    pepper: '<path d="M12 6c-4 0-6 3-6 7 0 4 3 8 5 8s1-3 3-6 3-5 3-6c0-2-2-3-5-3z"/><path d="M12 6c0-2 1-3 3-3"/>',
    bath: '<path d="M3 12h18v3a5 5 0 0 1-5 5H8a5 5 0 0 1-5-5z"/><path d="M8 3c-1 1.5 1 2.5 0 4M12 3c-1 1.5 1 2.5 0 4M16 3c-1 1.5 1 2.5 0 4M6 20l-1 2M18 20l1 2"/>',
    cube: '<path d="M12 2l9 5v10l-9 5-9-5V7z"/><path d="M3 7l9 5 9-5M12 12v10M7.5 4.5l9 5M16.5 4.5l-9 5M3 12l9 5 9-5"/>',
    clock: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><path d="M12 12l3-4M12 12V6M12 3v1.5M21 12h-1.5M12 21v-1.5M3 12h1.5"/>',
    tram: '<rect x="5" y="6" width="14" height="12" rx="2"/><path d="M5 12h14M9 3h6M12 3v3M8 21l1-3M16 21l-1-3"/><circle cx="9" cy="15" r=".8"/><circle cx="15" cy="15" r=".8"/>',
    book: '<path d="M4 5c3-1 6-1 8 1 2-2 5-2 8-1v14c-3-1-6-1-8 1-2-2-5-2-8-1z"/><path d="M12 6v14"/>',
    bridge: '<path d="M2 10h20M2 10v8M22 10v8M2 18c2-5 6-5 7 0M9 18c1-5 5-5 6 0M15 18c1-5 5-5 7 0M5 10V6l1-2 1 2v4M17 10V6l1-2 1 2v4"/>',
    beer: '<path d="M6 7h10v12a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2z"/><path d="M16 10h2a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2h-2M6 7c0-2 1.5-3 3-3 1 0 1.5.5 2 1 .5-.5 1-1 2-1 1.5 0 3 1 3 3M9 11v7M13 11v7"/>',
    lattice: '<path d="M12 2L7 22M12 2l5 20M8.5 15h7M10 9h4M7.5 19l9-4M16.5 19l-9-4M10.5 5h3"/>',
    anchor: '<circle cx="12" cy="5" r="2.5"/><path d="M12 7.5V21M7 11h10M4 14c0 4 4 7 8 7s8-3 8-7M4 14l-1.5 2M4 14l2 1.5M20 14l1.5 2M20 14l-2 1.5"/>',
    umbrella: '<path d="M2 12a10 10 0 0 1 20 0z"/><path d="M12 12v7a2 2 0 0 0 4 0M12 2v1"/>',
    vase: '<path d="M9 3h6M10 3c0 3-4 5-4 10a6 6 0 0 0 12 0c0-5-4-7-4-10"/><path d="M6.5 12h11M8 16.5c2 1 6 1 8 0"/>',
    cat: '<path d="M5 21v-9L4 4l4.5 4h7L20 4l-1 8v9z"/><path d="M9.5 13.5h.01M14.5 13.5h.01M11 17l1 .8 1-.8"/>',
    vaporetto: '<path d="M2 16h20l-2.5 4h-15z"/><path d="M5 16v-5h12l2.5 5M8 11V8h6v3M7.5 13.5h2M11 13.5h2M14.5 13.5h1.5"/>',
    sunset: '<path d="M2 18h20M6 21.5h12M7 15a5 5 0 0 1 10 0"/><path d="M12 4v3M4.6 7.6l2.1 2.1M19.4 7.6l-2.1 2.1"/>',
    helmet: '<path d="M5 14V10a7 7 0 0 1 14 0v4"/><path d="M5 14h4v6H5zM15 14h4v6h-4zM9 14h6M12 3v11M9 8h6M9 11h6"/><path d="M12 3c2-2 5-2 7 0"/>',
    shield: '<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/><path d="M12 3v18M4 12h16"/><circle cx="12" cy="12" r="2"/>',
    swords: '<path d="M4 4l11 11M4 4h3.5L17 13.5M4 4v3.5L13.5 17M20 4L9 15M20 4h-3.5L7 13.5M20 4v3.5L10.5 17"/><path d="M14 16l2.5 2.5M10 16l-2.5 2.5M17.5 17.5L20 20M6.5 17.5L4 20"/>',
    thumb: '<path d="M7 11V21H4V11z"/><path d="M7 20h8.5a2 2 0 0 0 2-1.6l1.3-6A2 2 0 0 0 16.8 10H13V5.5A2.5 2.5 0 0 0 10.5 3L7 11"/>',
    amphi: '<ellipse cx="12" cy="10" rx="9" ry="4"/><ellipse cx="12" cy="10" rx="4.5" ry="1.8"/><path d="M3 10v6c0 2.2 4 4 9 4s9-1.8 9-4v-6M6 13.2v5M9 14v5.6M12 14.2V20M15 14v5.6M18 13.2v5"/>',
    column: '<path d="M6 4h12M7 6h10M8 6v13M12 6v13M16 6v13M6 19h12M5 21h14"/><path d="M6 4c0-1 1-1.5 2-1.5h8c1 0 2 .5 2 1.5"/>',
    pizza: '<path d="M12 21L3 5c6-3 12-3 18 0z"/><path d="M4.5 7.5c5-2.2 10-2.2 15 0"/><circle cx="10" cy="10" r="1.2"/><circle cx="14" cy="11" r="1.2"/><circle cx="12" cy="15" r="1.2"/>',
    wolf: '<path d="M4 20l2-9 -2-6 5 3h6l5-3-2 6 2 9"/><path d="M9 13h.01M15 13h.01M10 17l2 1.5 2-1.5"/>',
    keys: '<path d="M7 4l12 15M17 4L5 19"/><circle cx="6" cy="4" r="2"/><circle cx="18" cy="4" r="2"/><path d="M17 17l2 -1.6M15.8 15.6l1.6 -1.3M7 17l-2 -1.6M8.2 15.6l-1.6 -1.3"/>',
    tiara: '<path d="M7 20h10M7.5 20c-.5-6 1-12 4.5-16 3.5 4 5 10 4.5 16"/><path d="M8 16h8M8.6 12h6.8M9.8 8h4.4M12 4V2M11 3h2"/>',
    dome: '<path d="M4 20h16M6 20v-5h12v5M5 15h14M7 15a5 6 0 0 1 10 0M12 9V6M10.5 6h3M12 6V3.5M11 4.5h2"/><path d="M9.5 15c0-3 1-5 2.5-6M14.5 15c0-3-1-5-2.5-6"/>',
    dove: '<path d="M3 13c3 0 5-1 7-4l3-4 1 4 6 1-4 3c-1 4-5 6-10 5l2-2c-2 0-4-1-5-3z"/><path d="M16 11h.01"/>',
    halberd: '<path d="M12 3v18"/><path d="M12 5c-3 0-5 2-6 5 2-1 4-1 6-1M12 5c2 0 3.5 1 4 3l-4 1"/><path d="M12 3l1.5-1.5"/>',
    smoke: '<path d="M9 21v-7h4v7M8 14h6M5 21h12"/><path d="M11 11c-2 0-2.5-2-1-3-1-2 1-3.5 2.5-2.5 1-1.5 3.5-1 3.5 1 1.5.3 1.5 2.5 0 3"/>',
    coin: '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="5.5"/><path d="M12 9v6M10 10.5c0-1 4-1 4 0s-4 2-4 3 4 1 4 0"/>',
    obelisk: '<path d="M10 20l1-14 1-2 1 2 1 14zM8 20h8M7 22h10M12 4V2"/>',
    chisel: '<path d="M14 3l7 7-3 3-7-7z"/><path d="M11 6L4 17l3 3 11-7"/><path d="M3 21l2-2"/>',
    ball: '<circle cx="12" cy="12" r="9"/><path d="M12 7l4 3-1.5 4.5h-5L8 10z"/><path d="M12 7V3M16 10l4-1M14.5 14.5l2.5 3.5M9.5 14.5L7 18M8 10L4 9"/>',
    hand: '<path d="M2 13h7l9-4a1.6 1.6 0 0 1 1 3l-5 2"/><path d="M9 13l3 1.5h5M10 16h6M11 18.5h4"/><path d="M2 17h6"/>',
    tower: '<path d="M8 21l2.5-17h5L13 21z" transform="rotate(5 12 12)"/><path d="M8.6 17h5.2M9.2 13h5.2M9.8 9h5.2" transform="rotate(5 12 12)"/><path d="M4 21.5h16"/>',
    clog: '<path d="M3 15c0-3 2-4 5-4h3l2-4c1-2 3-2 4-1 2 1 4 3 4 6v3c0 2-1 3-3 3H7c-2 0-4-1-4-3z"/><path d="M11 11c0 2 2 3 4 3"/>',
    family: '<circle cx="6" cy="6" r="2"/><circle cx="18" cy="6" r="2"/><circle cx="12" cy="4.5" r="2"/><path d="M4 21v-6l-1-1 1-4h4l1 4-1 1v6M16 21v-5h-2l2-6h4l2 6h-2v5M10 21v-7l-1-1 1-4h4l1 4-1 1v7"/>',
    pin: '<path d="M12 22s7-6.2 7-12a7 7 0 0 0-14 0c0 5.8 7 12 7 12z"/><circle cx="12" cy="10" r="2.5"/>',
    steps: '<path d="M7 3c2 0 3 2 3 5s-1 5-3 5-3-2-3-5 1-5 3-5zM5 15h4v2a2 2 0 0 1-4 0zM17 8c2 0 3 2 3 5s-1 5-3 5-3-2-3-5 1-5 3-5zM15 20h4v.5a2 2 0 0 1-4 0z"/>',
    film: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M7 5v14M17 5v14M3 9h4M3 13h4M3 17h4M17 9h4M17 13h4M17 17h4"/>',
    gondola: '<path d="M2 15c4 3 14 3 20-2-3 1-6 1-8 1H6c-2 0-3 0-4 1zM20 13l1-4M5 14l2-5M12 14V8M9 6l3 2 3-2"/>',
    moon: '<path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/>',
    gelato: '<path d="M8 11l4 11 4-11M7 11a5 5 0 0 1 10 0z"/><path d="M9 7a3 3 0 0 1 6 0"/>',
    train: '<rect x="5" y="3" width="14" height="13" rx="3"/><path d="M5 10h14M9 20l-2 2M15 20l2 2M8 16l-1 4h10l-1-4"/><circle cx="9" cy="13" r=".8"/><circle cx="15" cy="13" r=".8"/>'
  };
  function stickers(c) {
    const L = c.stickers; if (!L || !L.length) return "";
    const rot = [-6, 4, -2, 7, -4, 3];
    return `<section class="stickers reveal" aria-label="Souvenir stickers"><h2 class="sk-h">Souvenir stickers</h2>
      <ul class="sk">${L.map((x, n) => `<li style="--r:${rot[n % rot.length]}deg">${STICKICON[x.i] ? `<svg viewBox="0 0 24 24" aria-hidden="true">${STICKICON[x.i]}</svg>` : ""}<b>${esc(x.t)}</b>${x.s ? `<small>${esc(x.s)}</small>` : ""}</li>`).join("")}</ul></section>`;
  }
  /* A city's history as a frieze of porcelain tiles (chapter.history): year + event, and a closing note */
  function chronicle(c) {
    const h = c.history; if (!h) return "";
    return `<section class="chron reveal" aria-label="${esc(h.heading)}">
      <h2 class="ch-h"><span class="ch-crown" aria-hidden="true"></span>${esc(h.heading)}</h2>
      <ol class="ch-list">${(h.events || []).map(e => `<li><b>${esc(e.y)}</b><span>${esc(e.t)}</span></li>`).join("")}</ol>
      ${h.note ? `<p class="ch-note">${esc(h.note)}</p>` : ""}
    </section>`;
  }
  function jukebox(c) {
    const b = c.beatles || c.songbook; if (!b) return ""; // songbook: the Sound of Music stop
    const side = /^Side ([AB])/.exec(b.heading || ""), no = n => side ? side[1] + (n + 1) : String(n + 1);
    return `<section class="jukebox reveal" aria-label="${esc(b.heading)}">
      <h2 class="jk-h"><span class="jk-disc" aria-hidden="true"></span>${esc(b.heading)}</h2>
      <ol class="tracks">${(b.songs || []).map((s, n) => `<li><span class="no">${no(n)}</span><div><b>${esc(s.title)}</b> <em>${esc(String(s.year))}</em>${s.note ? `<p>${esc(s.note)}</p>` : ""}</div></li>`).join("")}</ol>
      ${(b.records || []).length ? `<h3 class="jk-sub">Records in the crate</h3><ul class="crate">${b.records.map(r => `<li class="rec" tabindex="0" style="--sl:${esc(r.sleeve)};--lb:${esc(r.label)}" aria-label="${esc(r.title)}, ${r.year}">
          <span class="pk"><span class="disc" aria-hidden="true"><span class="lbl">${esc(String(r.year))}</span></span>
          <span class="sleeve"><b>${esc(r.title)}</b><small>The Beatles · ${r.year}</small></span></span>
          <span class="rn">${esc(r.note || "")}</span></li>`).join("")}</ul>
        <p class="jk-note">Record sleeves drawn for this page, not the original album covers.</p>` : ""}
    </section>`;
  }
  function sectionView() {
    const st = stopsOf(sec), next = S[S.indexOf(sec) + 1];
    const homeM = sec.home && K.order.find(m => src(m.file) === src(sec.home));
    const id = decodeURIComponent(location.hash.slice(1));
    const cur = st.find(c => c.id === id), i = st.indexOf(cur);
    document.body.dataset.theme = (cur && cur.theme) || ""; // e.g. "beatles" (Liverpool), "berlin", "forest" (Saxon Switzerland), "dresden", "prague", "vienna", "budapest", "soundofmusic", "swisscheese" (Switzerland), "swissknife" (Lucerne), "swissalps" (GoldenPass Express), "yashchopra" (Interlaken), "parisromance" (Paris), "parislove" (Paris, city of love); amersfoort.html: "sunflowers" (Amersfoort), "goldenage" (Amsterdam, Rijksmuseum), "starrynight" (Van Gogh Museum), "destijl" (Mondriaan House), "waterloo" (Waterloo battlefield), "windmill" (Zaanse Schans); italy.html: "familywalk" (Vishnu with Mom and Dad), "venicenight" (Venice at night), "lagoon" (Venice by day: lagoon, paline and the family in a gondola), "michelangelo" (Florence and Pisa: Sistine fresco sky, Florence and Pisa skyline, a Prisoner emerging from marble), "colosseum" (a day in Rome: velarium, Colosseum skyline, gladiator helmet and shield), "vatican" (St Peter's and the Pope: papal bunting, colonnade and dome skyline, crossed keys and tiara, white smoke)
    const itemsOf = c => c.items.filter(m => m !== homeM);
    const short = c => c.title.split(":")[0];
    const thumb = c => { const m = (c.cover && K.order.find(x => x.file === c.cover || x.file.endsWith("/" + c.cover))) || itemsOf(c).find(x => x.type === "photo") || itemsOf(c)[0];
      return m ? `<img src="${src(m.type === "video" ? m.poster : m.file)}" alt="" loading="lazy">` : ""; };
    const count = c => { const n = itemsOf(c), v = n.filter(m => m.type === "video").length;
      return `${n.length - v} photos${v ? ` · ${v} video${v > 1 ? "s" : ""}` : ""}`; };

    /* the sticky stop navigator: the line's stations, the current one lit */
    const subnav = st.length ? `<nav class="subnav" aria-label="Stops on ${esc(sec.title)}"><div class="wrap">
      <a class="arrow" href="${cur ? (i > 0 ? "#" + esc(st[i - 1].id) : "#") : "#"}" aria-label="Previous stop" ${!cur ? 'aria-disabled="true"' : ""}>‹</a>
      <div class="rail"><a href="#" class="ov${cur ? "" : " on"}" ${cur ? "" : 'aria-current="page"'}><i>⌂</i><span>Overview<small>${st.length} stops</small></span></a>
      ${st.map((c, n) => `<a href="#${esc(c.id)}" class="${c === cur ? "on" : ""}" ${c === cur ? 'aria-current="page"' : ""} title="${esc(c.title)}"><i>${n + 1}</i><span>${esc(short(c))}<small>${esc(c.time || "")}</small></span></a>`).join("")}</div>
      <a class="arrow" href="#${esc((cur ? st[i + 1] : st[0])?.id || "")}" aria-label="Next stop" ${cur && i === st.length - 1 ? 'aria-disabled="true"' : ""}>›</a>
    </div><div class="wrap rs"><span aria-hidden="true">‹</span><input type="range" class="railslide" min="0" max="1000" value="0" step="1" aria-label="Slide along the stops"><span aria-hidden="true">›</span></div></nav>` : "";

    let body;
    if (cur) {
      const pv = st[i - 1], nx = st[i + 1];
      const pn = (c, dir) => c ? `<a class="pn ${dir}" href="#${esc(c.id)}"><span class="th">${thumb(c)}</span><span><small>${dir === "prev" ? "← Previous stop" : "Next stop →"}</small><b>${esc(c.title)}</b><em>${esc(c.time || "")}</em></span></a>`
        : dir === "next" && next ? `<a class="pn next" href="${esc(next.page)}"><span class="th part">${next.no}</span><span><small>End of the line · next part →</small><b>${esc(next.title)}</b><em>${esc(next.when || "")}</em></span></a>`
        : `<a class="pn ${dir}" href="#"><span class="th part">⌂</span><span><small>${dir === "prev" ? "← Back to" : "Back to"}</small><b>${esc(sec.title)} overview</b><em>${st.length} stops</em></span></a>`;
      body = `<header class="top sm"><div class="wrap"><div class="kick"><a class="spoor" href="#" aria-label="${esc(sec.title)} overview">${sec.no}</a><a href="#">${esc(sec.title)}</a><span>·</span><span>Stop ${i + 1} of ${st.length}</span></div>
        <h1>${esc(cur.title)}</h1><p class="sub">${esc([cur.time, count(cur)].filter(Boolean).join(" · "))}</p>${cur.text ? `<p class="lede">${esc(cur.text)}</p>` : ""}</div></header>
      ${subnav}
      <main class="wrap">${guide(cur)}${stickers(cur)}${chronicle(cur)}${memorial(cur)}${news(cur)}${prints(cur)}${screen(cur)}${jukebox(cur)}<section class="stop one">${rowsOf(itemsOf(cur))}</section>
        <nav class="pns" aria-label="Previous and next stop">${pn(pv, "prev")}${pn(nx, "next")}</nav></main>`;
    } else {
      body = `<header class="top"><div class="wrap"><div class="kick"><span class="spoor">${sec.no}</span><span>Part ${sec.no} of ${S.length}${sec.when ? " · " + esc(sec.when) : ""}</span></div>
        <h1>${esc(sec.title)}</h1>${sec.subtitle ? `<p class="sub">${esc(sec.subtitle)}</p>` : ""}${sec.lede ? `<p class="lede">${esc(sec.lede)}</p>` : ""}</div></header>
      ${subnav}
      <main class="wrap">
        ${homeM ? `<section class="home reveal"><div data-k="${k(homeM)}" tabindex="0" role="button" aria-label="Open photo: ${esc(homeM.title)}"><img src="${src(homeM.file)}" width="${homeM.w}" height="${homeM.h}" alt="${esc(homeM.description)}"></div>
          <div><p class="tk">Address for the month · upstairs</p><h2>${esc(sec.home_title || homeM.title)}</h2>${sec.home_address ? `<p class="addr"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 22s7-6.2 7-12a7 7 0 0 0-14 0c0 5.8 7 12 7 12z"/><circle cx="12" cy="10" r="2.5"/></svg>${esc(sec.home_address)}</p>` : ""}<p>${esc(sec.home_text || homeM.description)}</p></div></section>` : ""}
        ${(sec.passes || []).length ? `<section class="passes reveal" aria-label="Passes we travelled with"><h2 class="maph"><span>Passes in our pocket</span><small>tap in · tap out</small></h2>
          <div class="tix">${sec.passes.map(p => `<article class="tix1"><span class="ti" aria-hidden="true">${PASSICON[p.icon] || ""}</span><div><small>${esc(p.sub || "")}</small><h3>${esc(p.name)}</h3><p>${esc(p.text)}</p>${p.fact ? `<p class="tf">${esc(p.fact)}</p>` : ""}</div></article>`).join("")}</div></section>` : ""}
        ${sec.story ? `<article class="story">${story(sec.story)}</article>` : ""}
        ${st.length ? `<section class="map"><h2 class="maph"><span>Stops on this line</span><small>${st.length} stops · pick one to open it</small></h2>
          <ol class="cards">${st.map((c, n) => `<li class="reveal"><a class="card" href="#${esc(c.id)}"><span class="th">${thumb(c)}<i>${n + 1}</i></span>
            <span class="cb">${c.about && c.about.tag ? `<span class="tagx">${esc(c.about.tag)}</span>` : ""}<b>${esc(c.title)}</b><em>${esc([c.time, count(c)].filter(Boolean).join(" · "))}</em>${c.text ? `<span class="ct">${esc(c.text)}</span>` : ""}</span></a></li>`).join("")}</ol></section>`
        : `<section class="soon"><h2>This part is still to come</h2><p>Photos, videos and the story for ${esc(sec.title)} will be added here, one city at a time.</p></section>`}
      </main>`;
    }
    document.getElementById("app").innerHTML = strip + body + foot(next);
    document.title = `${cur ? cur.title + " · " : ""}${sec.title} · ${e.name} · ${K.journalTitle}`;
    const rail = document.querySelector(".rail"), on = rail && rail.querySelector(".on");
    const center = () => { if (!on) return; const r = rail.getBoundingClientRect(), o = on.getBoundingClientRect();
      rail.scrollTo({ left: rail.scrollLeft + o.left - r.left - (r.width - o.width) / 2, behavior: "instant" }); };
    /* the slider under the line: drag it, drag the line itself, or roll the wheel to slide left and right */
    const sl = document.querySelector(".railslide"), rs = sl && sl.parentNode;
    const sync = () => { if (!sl) return; const max = rail.scrollWidth - rail.clientWidth;
      rs.hidden = max < 4; sl.value = max > 0 ? Math.round(rail.scrollLeft / max * 1000) : 0;
      sl.style.setProperty("--tw", Math.max(44, Math.round(sl.clientWidth * rail.clientWidth / rail.scrollWidth)) + "px");
      sl.style.setProperty("--p", sl.value / 10 + "%"); };
    if (sl) {
      const ar = document.querySelector(".subnav .arrow"); if (ar) rs.style.setProperty("--rsc", getComputedStyle(ar).backgroundColor);
      sl.addEventListener("input", () => { rail.style.scrollBehavior = "auto"; rail.scrollLeft = sl.value / 1000 * (rail.scrollWidth - rail.clientWidth); rail.style.scrollBehavior = ""; sl.style.setProperty("--p", sl.value / 10 + "%"); });
      sl.addEventListener("keydown", ev => ev.stopPropagation());
      rail.addEventListener("scroll", sync, { passive: true });
      rail.addEventListener("wheel", ev => { if (Math.abs(ev.deltaY) > Math.abs(ev.deltaX) && rail.scrollWidth > rail.clientWidth) { ev.preventDefault(); rail.style.scrollBehavior = "auto"; rail.scrollLeft += ev.deltaY; rail.style.scrollBehavior = ""; } }, { passive: false });
      let dx = null, sx = 0, moved = false;
      rail.addEventListener("pointerdown", ev => { if (ev.pointerType !== "mouse" || ev.button) return; dx = ev.clientX; sx = rail.scrollLeft; moved = false; });
      addEventListener("pointermove", ev => { if (dx === null) return; const d = ev.clientX - dx; if (Math.abs(d) > 5) { moved = true; rail.classList.add("drag"); }
        if (moved) { rail.style.scrollBehavior = "auto"; rail.scrollLeft = sx - d; } });
      addEventListener("pointerup", () => { dx = null; rail.style.scrollBehavior = ""; setTimeout(() => rail.classList.remove("drag"), 0); });
      rail.addEventListener("click", ev => { if (moved) { ev.preventDefault(); moved = false; } }, true);
      rail.addEventListener("dragstart", ev => ev.preventDefault());
    }
    const center0 = center;
    const centerSync = () => { center0(); sync(); };
    centerSync(); requestAnimationFrame(centerSync); document.fonts && document.fonts.ready.then(centerSync); recenter = centerSync;
    wire();
    return { st, cur, i };
  }

  /* one video at a time; parts roll on; keyboard opens photos */
  function wire() {
    const vids = [...document.querySelectorAll("video")];
    vids.forEach((v, i) => {
      v.addEventListener("play", () => vids.forEach(o => o !== v && o.pause()));
      v.addEventListener("ended", () => { const nx = vids[i + 1], a = v.getAttribute("src"), b = nx && nx.getAttribute("src");
        if (b && /-\d+-\d+\.mp4$/.test(a) && /-\d+-\d+\.mp4$/.test(b) && a.replace(/-\d+\.mp4$/, "") === b.replace(/-\d+\.mp4$/, "")) { nx.scrollIntoView({ behavior: "smooth", block: "center" }); nx.play(); } });
    });
    document.querySelectorAll("[data-k]").forEach(t => t.addEventListener("keydown", ev => { if (ev.key === "Enter" || ev.key === " ") { ev.preventDefault(); t.click(); } }));
    EventKit.reveal();
  }

  let recenter = () => {};
  addEventListener("resize", () => recenter());
  if (sec) {
    let view = sectionView();
    addEventListener("hashchange", () => { view = sectionView(); scrollTo({ top: 0, behavior: "instant" }); });
    /* ← and → walk the stops (unless the lightbox is open or a control has focus) */
    addEventListener("keydown", ev => {
      if (document.querySelector(".ek-lb.open") || ev.altKey || ev.metaKey || ev.ctrlKey || /INPUT|VIDEO|TEXTAREA/.test(document.activeElement?.tagName || "")) return;
      const { st, cur, i } = view; if (!st.length) return;
      if (ev.key === "ArrowRight") location.hash = cur ? (st[i + 1] ? st[i + 1].id : "") : st[0].id;
      if (ev.key === "ArrowLeft" && cur) location.hash = i > 0 ? st[i - 1].id : "";
    });
  }
  EventKit.lightbox(K, { accent: "#ffc917", font: "Literata, Georgia, serif", titleFont: '700 1.7rem/1.15 "Red Hat Display", sans-serif', bg: "rgba(0,22,64,.96)", radius: 8 });
})();
