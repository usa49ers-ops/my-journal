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
  function sectionView() {
    const st = stopsOf(sec), next = S[S.indexOf(sec) + 1];
    const homeM = sec.home && K.order.find(m => src(m.file) === src(sec.home));
    const id = decodeURIComponent(location.hash.slice(1));
    const cur = st.find(c => c.id === id), i = st.indexOf(cur);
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
    </div></nav>` : "";

    let body;
    if (cur) {
      const pv = st[i - 1], nx = st[i + 1];
      const pn = (c, dir) => c ? `<a class="pn ${dir}" href="#${esc(c.id)}"><span class="th">${thumb(c)}</span><span><small>${dir === "prev" ? "← Previous stop" : "Next stop →"}</small><b>${esc(c.title)}</b><em>${esc(c.time || "")}</em></span></a>`
        : dir === "next" && next ? `<a class="pn next" href="${esc(next.page)}"><span class="th part">${next.no}</span><span><small>End of the line · next part →</small><b>${esc(next.title)}</b><em>${esc(next.when || "")}</em></span></a>`
        : `<a class="pn ${dir}" href="#"><span class="th part">⌂</span><span><small>${dir === "prev" ? "← Back to" : "Back to"}</small><b>${esc(sec.title)} overview</b><em>${st.length} stops</em></span></a>`;
      body = `<header class="top sm"><div class="wrap"><div class="kick"><a class="spoor" href="#" aria-label="${esc(sec.title)} overview">${sec.no}</a><a href="#">${esc(sec.title)}</a><span>·</span><span>Stop ${i + 1} of ${st.length}</span></div>
        <h1>${esc(cur.title)}</h1><p class="sub">${esc([cur.time, count(cur)].filter(Boolean).join(" · "))}</p>${cur.text ? `<p class="lede">${esc(cur.text)}</p>` : ""}</div></header>
      ${subnav}
      <main class="wrap"><section class="stop one">${rowsOf(itemsOf(cur))}</section>
        <nav class="pns" aria-label="Previous and next stop">${pn(pv, "prev")}${pn(nx, "next")}</nav></main>`;
    } else {
      body = `<header class="top"><div class="wrap"><div class="kick"><span class="spoor">${sec.no}</span><span>Part ${sec.no} of ${S.length}${sec.when ? " · " + esc(sec.when) : ""}</span></div>
        <h1>${esc(sec.title)}</h1>${sec.subtitle ? `<p class="sub">${esc(sec.subtitle)}</p>` : ""}${sec.lede ? `<p class="lede">${esc(sec.lede)}</p>` : ""}</div></header>
      ${subnav}
      <main class="wrap">
        ${homeM ? `<section class="home reveal"><div data-k="${k(homeM)}" tabindex="0" role="button" aria-label="Open photo: ${esc(homeM.title)}"><img src="${src(homeM.file)}" width="${homeM.w}" height="${homeM.h}" alt="${esc(homeM.description)}"></div>
          <div><p class="tk">Address for the month · upstairs</p><h2>${esc(sec.home_title || homeM.title)}</h2><p>${esc(sec.home_text || homeM.description)}</p></div></section>` : ""}
        ${sec.story ? `<article class="story">${story(sec.story)}</article>` : ""}
        ${st.length ? `<section class="map"><h2 class="maph"><span>Stops on this line</span><small>${st.length} stops · pick one to open it</small></h2>
          <ol class="cards">${st.map((c, n) => `<li class="reveal"><a class="card" href="#${esc(c.id)}"><span class="th">${thumb(c)}<i>${n + 1}</i></span>
            <span class="cb"><b>${esc(c.title)}</b><em>${esc([c.time, count(c)].filter(Boolean).join(" · "))}</em>${c.text ? `<span class="ct">${esc(c.text)}</span>` : ""}</span></a></li>`).join("")}</ol></section>`
        : `<section class="soon"><h2>This part is still to come</h2><p>Photos, videos and the story for ${esc(sec.title)} will be added here, one city at a time.</p></section>`}
      </main>`;
    }
    document.getElementById("app").innerHTML = strip + body + foot(next);
    document.title = `${cur ? cur.title + " · " : ""}${sec.title} · ${e.name} · ${K.journalTitle}`;
    const rail = document.querySelector(".rail"), on = rail && rail.querySelector(".on");
    const center = () => { if (!on) return; const r = rail.getBoundingClientRect(), o = on.getBoundingClientRect();
      rail.scrollTo({ left: rail.scrollLeft + o.left - r.left - (r.width - o.width) / 2, behavior: "instant" }); };
    center(); requestAnimationFrame(center); document.fonts && document.fonts.ready.then(center); recenter = center;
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
