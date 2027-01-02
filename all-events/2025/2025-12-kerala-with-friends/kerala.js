/* Kerala with Friends · "Kettuvallam": renders index.html (the hub) and day-N.html from event.json. */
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
  const mediaUrl = f => /^https?:\/\//i.test(f || "") ? f : src(e.folder + f);  // web/ pictures are not media; build them from the folder
  const paras = t => (t || "").split(/\n{2,}/).filter(Boolean).map(p => `<p>${esc(p)}</p>`).join("");

  /* coconut palms along the water, drawn once and reused */
  const PALMS = `<svg class="palms" viewBox="0 0 1200 160" preserveAspectRatio="none" aria-hidden="true">
    <path d="M0 130 Q150 118 300 128 T600 126 T900 130 T1200 124 V160 H0Z" fill="#0b3a30"/>
    ${[[70, 1], [180, -1], [960, 1], [1090, -1], [1150, 1]].map(([x, f]) => `
    <g transform="translate(${x} 128) scale(${f} 1)" fill="#0b3a30">
      <path d="M0 0 C6 -40 14 -80 30 -112" stroke="#0b3a30" stroke-width="7" fill="none"/>
      <path d="M30 -112 C0 -124 -30 -112 -46 -92 C-20 -104 6 -106 30 -112Z"/>
      <path d="M30 -112 C54 -128 84 -120 98 -100 C72 -110 50 -110 30 -112Z"/>
      <path d="M30 -112 C20 -142 44 -158 66 -156 C48 -146 38 -132 30 -112Z"/>
      <path d="M30 -112 C8 -140 -22 -140 -34 -128 C-10 -128 12 -122 30 -112Z"/>
      <path d="M30 -112 C46 -100 60 -74 58 -56 C50 -76 40 -96 30 -112Z"/>
    </g>`).join("")}
  </svg>`;

  const HOUSEBOAT = `<svg viewBox="0 0 640 300" role="img" aria-label="Cartoon: the boys on a houseboat">
    <rect width="640" height="300" rx="22" fill="#fff3d6"/>
    <circle cx="540" cy="70" r="34" fill="#f6a04d"/>
    <path d="M0 220 Q80 208 160 220 T320 220 T480 220 T640 220 V300 H0Z" fill="#2a8c7a"/>
    <path d="M0 240 Q80 230 160 240 T320 240 T480 240 T640 240" stroke="#bfe8de" stroke-width="3" fill="none"/>
    <g fill="#2f7d32"><path d="M40 222 C44 170 52 130 66 100" stroke="#6b4a2a" stroke-width="6" fill="none"/>
      <path d="M66 100 C40 88 14 96 2 116 C24 106 46 104 66 100Z"/><path d="M66 100 C90 86 118 92 130 112 C106 102 86 102 66 100Z"/>
      <path d="M66 100 C60 72 80 58 100 60 C84 68 72 82 66 100Z"/></g>
    <path d="M120 214 Q320 250 560 206 L540 180 L140 184Z" fill="#7a4a22"/>
    <path d="M150 184 Q320 110 530 180Z" fill="#d9a441"/>
    <path d="M170 178 Q320 122 510 176" stroke="#b07a3f" stroke-width="3" fill="none" stroke-dasharray="10 6"/>
    ${[[230, "#fff", 1], [300, "#e0b98a", 0], [370, "#c98c5a", 2], [440, "#d7a06b", 3]].map(([x, c, k]) => `
      <g transform="translate(${x} 166)"><circle r="17" fill="${c === "#fff" ? "#c98c5a" : c}"/>
      ${k === 1 ? `<path d="M-17 -6 Q0 -30 17 -6Z" fill="#fff"/>` : ""}
      ${k === 2 ? `<rect x="-13" y="-6" width="11" height="6" rx="2" fill="#222"/><rect x="2" y="-6" width="11" height="6" rx="2" fill="#222"/>` : `<circle cx="-6" cy="-3" r="2" fill="#222"/><circle cx="6" cy="-3" r="2" fill="#222"/>`}
      ${k === 3 ? `<circle r="12" cx="0" cy="-3" fill="none" stroke="#222" stroke-width="2"/>` : ""}
      <path d="M-7 6 Q0 12 7 6" stroke="#222" stroke-width="2" fill="none"/></g>`).join("")}
    <g transform="translate(482 150) rotate(-10)"><rect x="-8" y="-4" width="16" height="18" rx="3" fill="#fff"/><path d="M8 0 q8 4 0 10" stroke="#fff" stroke-width="3" fill="none"/><path d="M-3 -8 q3 -6 0 -12 M3 -8 q3 -6 0 -12" stroke="#fff" stroke-width="2" fill="none"/></g>
    <text x="320" y="286" text-anchor="middle" font-family="Cherry Swash, serif" font-size="20" fill="#fff">KETTUVALLAM · BOYS ONLY</text>
  </svg>`;

  /* --- media rows, two per row; a lone tall photo stands alone --- */
  function cell(m) {
    const k = kOf(m), r = K.ratio(m);
    const inner = m.type === "video"
      ? `<video controls preload="none" playsinline poster="${K.thumb(m)}" src="${src(m.file)}"></video>`
      : `<img loading="lazy" src="${src(m.file)}" alt="${esc(m.title)}">`;
    return `<div class="item" style="flex:${r.toFixed(3)} 1 0">
      <div class="cell" ${m.type === "video" ? "" : `data-k="${k}"`} style="aspect-ratio:${r.toFixed(4)}">${inner}</div>
      <div class="cap"><b>${esc(m.title)}</b> ${esc(m.description || "")}<span class="m">${esc([m.time, m.location].filter(Boolean).join(" · "))}</span></div></div>`;
  }
  function rows(items) {
    let h = "";
    for (let i = 0; i < items.length; i += 2) {
      const a = items[i], b = items[i + 1];
      if (!b) { h += `<div class="row${K.ratio(a) < 1 ? " solo" : ""}">${cell(a)}</div>`; break; }
      h += `<div class="row">${cell(a)}${cell(b)}</div>`;
    }
    return h;
  }
  const guide = a => !a ? "" : `<section class="guide reveal">
      <figure><img loading="lazy" src="${mediaUrl(a.web.img)}" alt="${esc(a.web.label)}">
        <figcaption>${esc(a.web.label)} · ${esc(a.web.credit)} · <a href="${esc(a.web.source)}" target="_blank" rel="noopener">${esc(a.web.license)}, Wikimedia Commons</a></figcaption></figure>
      <div class="g"><span class="tag">Kayal guide · ${esc(a.tag)}</span><h3>${esc(a.tag)}</h3><p>${esc(a.known_for)}</p>
        <ul>${a.facts.map(f => `<li>${esc(f)}</li>`).join("")}</ul><p class="try"><b>Try:</b> ${esc(a.try)}</p></div></section>`;
  const news = n => !n ? "" : `<aside class="news reveal"><div class="p"><span>${esc(n.paper)}</span><span>${esc(n.date)}</span></div>
      <h4>${esc(n.head)}</h4><p>${esc(n.text)}</p><a href="${esc(n.url)}" target="_blank" rel="noopener">Read the report</a></aside>`;

  const roof = `<div class="roof"><a class="brand" href="index.html">🌴 Kerala with Friends</a><nav class="days">
      ${S.map(s => `<a href="${s.page}" class="${s.id === secId ? "on" : ""}">${esc(s.short)}</a>`).join("")}</nav></div>`;
  const hero = (img, kick, title, lede) => `<header class="hero"><img class="bg" src="${img}" alt="">${PALMS}
      <div class="in"><div class="kick">${esc(kick)}</div><h1>${esc(title)}</h1><p>${esc(lede)}</p></div></header><div class="water"></div>`;

  function footNav(prev, next) {
    return `<nav><span>${prev ? `<a href="${prev[0]}">← ${esc(prev[1])}</a>` : ""}</span><span><a href="${K.home}">All events</a></span>
      <span>${next ? `<a href="${next[0]}">${esc(next[1])} →</a>` : ""}</span></nav>`;
  }

  if (sec) {
    /* ---------- a day page ---------- */
    const chs = chOf(sec.id);
    let n = 0;
    const i = S.indexOf(sec);
    app.innerHTML = roof + hero(mediaUrl(sec.cover), `${sec.short} · ${sec.when}`, sec.title.replace(/^Day \d+ · /, ""), sec.lede) + `<main>
      <div class="story reveal">${paras(sec.story)}</div>
      <nav class="stops">${chs.map(c => `<a href="#${c.id}">${esc(c.title)}</a>`).join("")}</nav>
      ${chs.map(c => `<section class="ch" id="${c.id}"><header><div class="n">${++n}</div><div><div class="t">${esc(c.time)}</div><h2>${esc(c.title)}</h2></div></header>
        <p class="txt">${esc(c.text)}</p>${guide(c.about)}${news(c.news)}
        ${c.cartoon ? `<div class="cartoon reveal">${HOUSEBOAT}<p>The boys' boat: no silence rule, no phones-off rule, only chai.</p></div>` : ""}
        ${rows(c.items)}</section>`).join("")}
      <div class="foot">${footNav(i > 0 ? [S[i - 1].page, S[i - 1].short] : ["index.html", "The trip"], i < S.length - 1 ? [S[i + 1].page, S[i + 1].short] : ["index.html", "The trip"])}</div></main>`;
  } else {
    /* ---------- the hub ---------- */
    const P = { Mysore: [252, 47], "Isha, Coimbatore": [282, 273], Kozhinjampara: [309, 312], Thrissur: [123, 350], "Fort Kochi": [132, 444], Ernakulam: [180, 440], Alappuzha: [174, 523] };
    const pin = (name, [x, y], dx = 10, anchor = "start", dy = 5) => `<circle cx="${x}" cy="${y}" r="7" fill="#e8643a" stroke="#fff" stroke-width="2.5"/>
      <text x="${x + dx}" y="${y + dy}" text-anchor="${anchor}" font-family="Sarabun, sans-serif" font-weight="700" font-size="15" fill="#0e4a3c">${name}</text>`;
    const map = `<svg viewBox="0 0 400 560" role="img" aria-label="Sketch map of the route">
      <path d="M0 0 H56 C66 120 58 250 80 340 C96 410 112 470 136 560 H0Z" fill="#bfe3dc"/>
      <text x="22" y="300" font-family="Cherry Swash, serif" font-size="16" fill="#2a8c7a" transform="rotate(-80 22 300)">Arabian Sea</text>
      <path d="M150 470 C170 490 190 500 182 540" stroke="#8fd1c4" stroke-width="12" fill="none" stroke-linecap="round"/>
      <path d="M282 273 C300 290 306 300 309 312 C260 320 170 330 123 350 C126 390 128 420 132 444 C150 470 166 500 174 523" stroke="#0e4a3c" stroke-width="4" fill="none" stroke-linecap="round"/>
      <path d="M174 523 C190 490 186 460 180 440 C230 380 300 300 282 273 C270 200 260 120 252 47" stroke="#b07a3f" stroke-width="3" stroke-dasharray="8 7" fill="none"/>
      <text x="190" y="322" font-family="Sarabun, sans-serif" font-size="12" font-style="italic" fill="#5d6b63" transform="rotate(-8 190 322)">Palakkad gap</text>
      ${pin("Mysore", P.Mysore)}${pin("Isha", P["Isha, Coimbatore"])}${pin("Kozhinjampara", P.Kozhinjampara, -40, "middle", 26)}
      ${pin("Thrissur", P.Thrissur)}${pin("Fort Kochi", P["Fort Kochi"], -12, "end")}${pin("Ernakulam", P.Ernakulam)}${pin("Alappuzha", P.Alappuzha)}
      <text x="392" y="552" text-anchor="end" font-family="Sarabun, sans-serif" font-size="11" fill="#5d6b63">Sketch, not to scale · dashed: the road home</text>
    </svg>`;
    app.innerHTML = roof + hero(src(K.hero), K.longDate, e.name, e.description) + `<main>
      <div class="story reveal">${K.paras.map(p => `<p>${esc(p)}</p>`).join("")}</div>
      <div class="map reveal">${map}<div><h2 style="font:30px var(--display);color:var(--lagoon);margin:0 0 8px">The route</h2>
        <p>From the Isha Yoga Center near Coimbatore through the Palakkad gap to Thrissur and Fort Kochi, south to the Alappuzha backwaters, then back through Kochi and home to Mysore.</p>
        <p><b>With:</b> Subhash, Azhar, Shankar, Raju, Jaki, Ashok Bhai and Ramdas.</p></div></div>
      <div class="cards">${S.map(s => `<a class="card reveal" href="${s.page}"><img loading="lazy" src="${mediaUrl(s.cover)}" alt="">
        <div class="b"><div class="d">${esc(s.short)} · ${esc(s.when)}</div><h3>${esc(s.title.replace(/^Day \d+ · /, ""))}</h3><p>${esc(s.leaf)}</p></div></a>`).join("")}</div>
      <div class="foot"><p class="close">${esc(e.closing || "")}</p>
        <div class="chips">${K.chipLinks().map(c => `<a href="${c.href}">${esc(c.label)}</a>`).join("")}</div>
        ${footNav(K.prev ? [src(K.prev.page || ("event.html?e=" + K.prev.id)), K.prev.name] : null, K.next ? [src(K.next.page || ("event.html?e=" + K.next.id)), K.next.name] : null)}</div></main>`;
  }

  EventKit.lightbox(K, { accent: "#0e4a3c", font: '"Sarabun", sans-serif', titleFont: '"Cherry Swash", serif', bg: "rgba(8,32,26,.96)", radius: "14px" });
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
