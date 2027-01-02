/* India Trip 2007 · "Kaali-peeli": renders index.html (the hub) and each day page from event.json. */
(function () {
  const K = EventKit.init();
  if (!K) return;
  const { e, esc, src } = K;
  const app = document.getElementById("app");
  const secId = document.body.dataset.section || "";
  const S = e.sections || [];
  const sec = S.find(s => s.id === secId);
  const chOf = id => K.chapters.filter(c => c.section === id);
  const kOf = m => K.order.indexOf(m);
  const mediaUrl = f => /^https?:\/\//i.test(f || "") ? f : src(e.folder + f);   // section covers and web/ pictures
  const coverUrl = f => { const m = e.media.find(x => x.file === f || x.file.endsWith("/" + f)); return m ? src(m.file) : mediaUrl(f); };  // use the media entry (already mapped to Drive or a local fallback)
  const paras = t => (t || "").split(/\n{2,}/).filter(Boolean).map(p => `<p>${esc(p)}</p>`).join("");
  const TAXI = `<svg viewBox="0 0 60 40" aria-hidden="true"><rect x="22" y="2" width="16" height="7" rx="2" fill="#f7c600"/><path d="M6 20 L14 10 H46 L54 20 Z" fill="#f7c600"/><rect x="2" y="19" width="56" height="13" rx="4" fill="#151414" stroke="#f7c600" stroke-width="2"/><rect x="16" y="12" width="12" height="7" fill="#9bd"/><rect x="32" y="12" width="12" height="7" fill="#9bd"/><circle cx="15" cy="33" r="5" fill="#333" stroke="#f7c600" stroke-width="2"/><circle cx="45" cy="33" r="5" fill="#333" stroke="#f7c600" stroke-width="2"/></svg>`;

  /* cartoon: a Mumbai taxi loaded for an all-India trip */
  const CARTOON = `<svg viewBox="0 0 720 300" role="img" aria-label="Cartoon: a black-and-yellow taxi piled with suitcases drives past the Taj Mahal, India Gate, the Gateway of India and a temple tower">
    <rect width="720" height="300" rx="12" fill="#fde9b8"/>
    <circle cx="610" cy="60" r="34" fill="#f08a00"/>
    <g fill="#e9cfa0" stroke="#b8966a" stroke-width="2">
      <path d="M40 200 V150 h10 v-20 a22 22 0 0 1 44 0 v20 h10 v50Z"/><circle cx="72" cy="112" r="6"/><rect x="28" y="120" width="8" height="80"/><rect x="108" y="120" width="8" height="80"/>
      <path d="M160 200 V120 h70 v80 h-20 v-40 a15 15 0 0 0 -30 0 v40Z"/><rect x="155" y="112" width="80" height="10"/>
      <path d="M470 200 V130 h80 v70 h-24 v-34 a16 16 0 0 0 -32 0 v34Z"/><rect x="476" y="118" width="12" height="14"/><rect x="532" y="118" width="12" height="14"/><circle cx="510" cy="122" r="10"/>
      <path d="M600 200 L612 90 h46 L670 200Z"/><path d="M612 120 h46 M608 150 h54 M604 178 h62" fill="none"/></g>
    <text x="72" y="222" text-anchor="middle" font-family="Anek Latin, sans-serif" font-size="13" fill="#7a5a30">Agra</text>
    <text x="195" y="222" text-anchor="middle" font-family="Anek Latin, sans-serif" font-size="13" fill="#7a5a30">Delhi</text>
    <text x="510" y="222" text-anchor="middle" font-family="Anek Latin, sans-serif" font-size="13" fill="#7a5a30">Mumbai</text>
    <text x="635" y="222" text-anchor="middle" font-family="Anek Latin, sans-serif" font-size="13" fill="#7a5a30">Nanjangud</text>
    <rect x="0" y="232" width="720" height="68" fill="#5b5550"/><path d="M0 266 H720" stroke="#fff" stroke-width="4" stroke-dasharray="28 22"/>
    <g transform="translate(250 150)">
      <rect x="40" y="-42" width="60" height="26" rx="4" fill="#8b5a2b" stroke="#151414" stroke-width="3"/><rect x="104" y="-36" width="46" height="20" rx="4" fill="#0f7f88" stroke="#151414" stroke-width="3"/><rect x="70" y="-62" width="44" height="20" rx="4" fill="#d9356f" stroke="#151414" stroke-width="3"/>
      <path d="M20 40 L50 -10 H170 L205 40Z" fill="#f7c600" stroke="#151414" stroke-width="4"/>
      <rect x="0" y="38" width="230" height="46" rx="12" fill="#151414"/>
      <path d="M62 -2 H104 V34 H48Z M114 -2 H160 L188 34 H114Z" fill="#bfe3f0" stroke="#151414" stroke-width="3"/>
      <circle cx="80" cy="18" r="11" fill="#b5835a"/><circle cx="97" cy="22" r="8" fill="#c48e62"/><circle cx="134" cy="18" r="11" fill="#b5835a"/><circle cx="152" cy="23" r="8" fill="#c48e62"/>
      <path d="M124 12 q10 -12 20 0" fill="#151414"/><path d="M70 10 q10 -14 22 0" fill="#151414"/>
      <rect x="92" y="-20" width="46" height="12" rx="3" fill="#f7c600" stroke="#151414" stroke-width="3"/><text x="115" y="-10" text-anchor="middle" font-family="Bakbak One, sans-serif" font-size="9" fill="#151414">TAXI</text>
      <text x="115" y="68" text-anchor="middle" font-family="Bakbak One, sans-serif" font-size="15" fill="#f7c600">HORN OK PLEASE</text>
      <circle cx="50" cy="86" r="18" fill="#333" stroke="#f7c600" stroke-width="4"/><circle cx="182" cy="86" r="18" fill="#333" stroke="#f7c600" stroke-width="4"/>
      <path d="M232 60 q16 -4 24 -14 M232 70 q20 0 30 -6" stroke="#151414" stroke-width="3" fill="none"/>
      <text x="-26" y="30" font-family="Anek Latin, sans-serif" font-weight="700" font-size="15" fill="#151414">pom pom!</text></g>
  </svg>`;

  /* route board: the stops as a metro-style line */
  const ROUTE = (() => {
    const P = [["Delhi", 240, 70, "5–10 Dec", "delhi.html"], ["Agra", 330, 130, "5 Dec", "agra.html"], ["Mumbai", 110, 300, "11–12 Dec", "mumbai-2.html"], ["Nanjangud · Mysore", 235, 470, "21 Jan", "nanjangud.html"]];
    return `<svg viewBox="0 0 440 540" role="img" aria-label="Route board: Delhi and Agra, then Mumbai, then Nanjangud near Mysore">
      <path d="M0 0 H70 C64 160 90 300 150 420 C180 480 210 520 222 540 H0Z" fill="#cfe7ea"/>
      <text x="40" y="330" font-family="Anek Latin, sans-serif" font-size="15" font-style="italic" fill="#0f7f88" transform="rotate(-72 40 330)">Arabian Sea</text>
      <path d="M240 70 L330 130" stroke="#151414" stroke-width="10" stroke-linecap="round"/>
      <path d="M240 70 C170 130 130 220 110 300" stroke="#151414" stroke-width="6" stroke-dasharray="4 10" stroke-linecap="round" fill="none"/>
      <path d="M110 300 C150 380 200 430 235 470" stroke="#151414" stroke-width="6" stroke-dasharray="4 10" stroke-linecap="round" fill="none"/>
      ${P.map(([n, x, y, d, pg], i) => `<a href="${pg}"><circle cx="${x}" cy="${y}" r="15" fill="#f7c600" stroke="#151414" stroke-width="5"/>
        <text x="${x}" y="${y + 5}" text-anchor="middle" font-family="Bakbak One, sans-serif" font-size="13" fill="#151414">${i + 1}</text>
        <text x="${x + (i === 1 ? -2 : i === 0 ? -24 : 24)}" y="${y + (i === 1 ? 38 : 0)}" text-anchor="${i === 1 ? "middle" : i === 0 ? "end" : "start"}" font-family="Bakbak One, sans-serif" font-size="19" fill="#151414">${n}</text>
        <text x="${x + (i === 1 ? -2 : i === 0 ? -24 : 24)}" y="${y + (i === 1 ? 56 : 18)}" text-anchor="${i === 1 ? "middle" : i === 0 ? "end" : "start"}" font-family="Anek Latin, sans-serif" font-size="14" fill="#6f6357">${d}</text></a>`).join("")}
      <text x="432" y="530" text-anchor="end" font-family="Anek Latin, sans-serif" font-size="12" fill="#6f6357">Sketch, not to scale · dashed: long hops</text>
    </svg>`;
  })();

  function cell(m) {
    const k = kOf(m), r = K.ratio(m);
    const inner = m.type === "video"
      ? `<video controls preload="none" playsinline poster="${K.thumb(m)}" src="${src(m.file)}"></video>`
      : `<img loading="lazy" src="${src(m.file)}" alt="${esc(m.description || m.title)}">`;
    return `<div class="item reveal" style="flex:${r.toFixed(3)} 1 0">
      <div class="cell" ${m.type === "video" ? "" : `data-k="${k}" tabindex="0" role="button" aria-label="Open photo: ${esc(m.title)}"`} style="aspect-ratio:${r.toFixed(4)}">${inner}</div>
      <div class="cap"><b>${esc(m.title)}.</b> ${esc(m.description || "")}<span class="m">${esc([m.time, m.location].filter(Boolean).join(" · "))}</span></div></div>`;
  }
  function rows(items) {
    let h = "";
    for (let i = 0; i < items.length; i += 2) {
      const a = items[i], b = items[i + 1];
      if (!b) { h += `<div class="row${K.ratio(a) < 1.2 ? " solo" : ""}">${cell(a)}</div>`; break; }
      h += `<div class="row">${cell(a)}${cell(b)}</div>`;
    }
    return h;
  }
  const guide = a => !a ? "" : `<section class="guide reveal">
      <figure><img loading="lazy" src="${mediaUrl(a.web.img)}" alt="${esc(a.web.label)}">
        <figcaption>${esc(a.web.label)}. Photo: ${esc(a.web.credit)}, <a href="${esc(a.web.source)}" target="_blank" rel="noopener">${esc(a.web.license)}</a>, via Wikimedia Commons</figcaption></figure>
      <div><span class="tag">Sightseeing · ${esc(a.tag)}</span><h3>${esc(a.tag)}</h3><p>${esc(a.known_for)}</p>
        <ul>${a.facts.map(f => `<li>${esc(f)}</li>`).join("")}</ul><p class="try"><b>Try:</b> ${esc(a.try)}</p></div></section>`;
  const news = n => !n ? "" : `<aside class="news reveal"><div class="p"><span>${esc(n.paper)}</span><span>${esc(n.date)}</span></div>
      <h4>${esc(n.head)}</h4><p>${esc(n.text)}</p><a href="${esc(n.url)}" target="_blank" rel="noopener">Read the report →</a></aside>`;

  const roof = `<div class="roof"><a class="brand" href="index.html">${TAXI}<span>India Trip 2007</span></a><nav aria-label="Days">
      ${S.map(s => `<a href="${s.page}" class="${s.id === secId ? "on" : ""}">${esc(s.short)}</a>`).join("")}</nav></div>`;
  const hero = (img, meterL, meterR, title, lede) => `<header class="hero"><img class="bg" src="${img}" alt="">
      <div class="in"><span class="meter"><b>${esc(meterL)}</b>${esc(meterR)}</span><h1>${esc(title)}</h1><p>${esc(lede)}</p></div></header><div class="bunting" aria-hidden="true"></div>`;
  const footNav = (prev, next) => `<nav><span>${prev ? `<a href="${prev[0]}">← ${esc(prev[1])}</a>` : ""}</span><span><a href="${K.home}">All events</a></span>
      <span>${next ? `<a href="${next[0]}">${esc(next[1])} →</a>` : ""}</span></nav>`;

  if (sec) {
    const chs = chOf(sec.id), i = S.indexOf(sec);
    let n = 0;
    app.innerHTML = roof + hero(coverUrl(sec.cover), sec.short, sec.when, sec.title, sec.lede) + `<main>
      ${sec.story ? `<div class="story reveal">${paras(sec.story)}</div>` : ""}
      ${chs.length > 1 ? `<nav class="stops" aria-label="Stops">${chs.map(c => `<a href="#${c.id}">${esc(c.title)}</a>`).join("")}</nav>` : ""}
      ${chs.map(c => `<section class="ch" id="${c.id}"><header class="reveal"><div class="n">${++n}</div><div><div class="t">${esc(c.time)}</div><h2>${esc(c.title)}</h2></div></header>
        <p class="txt">${esc(c.text)}</p>${rows(c.items)}${news(c.news)}${guide(c.about)}</section>`).join("")}
      <div class="foot">${footNav(i > 0 ? [S[i - 1].page, S[i - 1].short] : ["index.html", "The trip"], i < S.length - 1 ? [S[i + 1].page, S[i + 1].short] : ["index.html", "The trip"])}</div></main>`;
  } else {
    app.innerHTML = roof + hero(src(K.hero), "INDIA", K.longDate, e.name, e.description) + `<main>
      <div class="story reveal">${K.paras.map(p => `<p>${esc(p)}</p>`).join("")}</div>
      <div class="routebox reveal">${ROUTE}<div><h2>The route</h2>
        <p>Delhi, with a dawn trip to the Taj Mahal at Agra; then Mumbai; and finally down south to Mysore, with a dawn visit to the temple at Nanjangud.</p>
        <p><b>With:</b> Subhash, Anitha, Sohan and Vishnu, with Ashok in Mumbai and Amar, Jaki and Raju at Nanjangud.</p>
        <p style="color:var(--muted);font-size:15px">The pictures have no GPS, so the places come from what's in them: landmarks, signs and the Taj photographer's dated prints.</p></div></div>
      <div class="cartoon reveal">${CARTOON}<p>Four people, three suitcases, one taxi and a very busy horn.</p></div>
      <span class="horn">◆ THE DAYS ◆</span>
      <div class="cards">${S.map(s => `<a class="card reveal" href="${s.page}"><img loading="lazy" src="${coverUrl(s.cover)}" alt="">
        <div class="b"><span class="d">${esc(s.short)} · ${esc(s.when)}</span><h3>${esc(s.title)}</h3><p>${esc(s.leaf)}</p></div></a>`).join("")}</div>
      <div class="foot"><p class="close">${esc(e.closing || "")}</p>
        <div class="chips">${K.chipLinks().map(c => `<a href="${c.href}">${esc(c.label)}</a>`).join("")}</div>
        ${footNav(K.prev ? [src(K.prev.page || ("event.html?e=" + K.prev.id)), K.prev.name] : null, K.next ? [src(K.next.page || ("event.html?e=" + K.next.id)), K.next.name] : null)}</div></main>`;
  }

  document.querySelectorAll("[data-k]").forEach(t => t.addEventListener("keydown", ev => { if (ev.key === "Enter" || ev.key === " ") { ev.preventDefault(); t.dispatchEvent(new MouseEvent("click", { bubbles: true })); } }));
  EventKit.lightbox(K, { accent: "#f7c600", font: '"Anek Latin", sans-serif', titleFont: '"Bakbak One", sans-serif', bg: "rgba(21,20,20,.96)", radius: "12px" });
  EventKit.reveal();

  /* one video at a time; parts named video-NN-k.mp4 play back to back */
  const vids = [...document.querySelectorAll("video")];
  vids.forEach((v, i) => {
    v.addEventListener("play", () => vids.forEach(o => o !== v && o.pause()));
    v.addEventListener("ended", () => {
      const nx = vids[i + 1];
      if (/-\d+-\d+\.mp4$/.test(v.src) && nx && /-\d+-\d+\.mp4$/.test(nx.src) &&
          v.src.replace(/-\d+\.mp4$/, "") === nx.src.replace(/-\d+\.mp4$/, "")) { nx.scrollIntoView({ behavior: "smooth", block: "center" }); nx.play(); }
    });
  });
})();
