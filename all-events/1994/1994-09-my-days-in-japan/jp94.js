/* My Days in Japan 1994 · "Sukurappu bukku": renders index.html (the hub) and each section page from event.json. */
(function () {
  const K = EventKit.init();
  if (!K) return;
  const { e, esc, src } = K;
  const app = document.getElementById("app");
  const secId = document.body.dataset.section || "";
  const S = e.sections || [];
  const sec = S.find(s => s.id === secId);
  const chOf = id => K.chapters.filter(c => (c.section || "") === id);
  const kOf = m => K.order.indexOf(m);
  const mediaUrl = f => /^https?:\/\//i.test(f || "") ? f : src(e.folder + f);
  const coverUrl = f => { const m = e.media.find(x => x.file === f || x.file.endsWith("/" + f)); return m ? src(m.file) : mediaUrl(f); };
  const paras = t => (t || "").split(/\n{2,}/).filter(Boolean).map(p => `<p>${esc(p)}</p>`).join("");
  let seed = 7; const rnd = () => (seed = (seed * 9301 + 49297) % 233280) / 233280;
  const tilt = (a = 2.4) => ((rnd() - .5) * 2 * a).toFixed(2);
  const TAPES = ["t1", "t2", "t3", "t4", "t5"];
  const tape = () => TAPES[Math.floor(rnd() * TAPES.length)];

  /* cartoon 1: the daily commute as a JR line diagram, with a sleepy commuter */
  const COMMUTE = `<svg viewBox="0 0 760 280" role="img" aria-label="Cartoon: the daily commute line from Nakano through Shinjuku and Tokyo Station to Kaihin-Makuhari, with a sleepy commuter in a suit holding a train strap">
    <rect width="760" height="280" rx="14" fill="#fffaf0"/>
    <path d="M60 150 H400" stroke="#f08300" stroke-width="12" stroke-linecap="round"/>
    <path d="M400 150 H650" stroke="#c9252c" stroke-width="12" stroke-linecap="round"/>
    ${[["中野", "Nakano", 60, "home"], ["新宿", "Shinjuku", 170, ""], ["東京", "Tokyo", 400, ""], ["海浜幕張", "Kaihin-Makuhari", 650, "IBM"]].map(([j, r, x, t]) => `
      <circle cx="${x}" cy="150" r="15" fill="#fff" stroke="#222" stroke-width="5"/>
      <text x="${x}" y="110" text-anchor="middle" font-family="Reggae One, sans-serif" font-size="22" fill="#222">${j}</text>
      <text x="${x}" y="190" text-anchor="middle" font-family="Kiwi Maru, serif" font-size="15" fill="#555">${r}</text>
      ${t ? `<text x="${x}" y="212" text-anchor="middle" font-family="Kiwi Maru, serif" font-size="13" fill="#c9252c">${t}</text>` : ""}`).join("")}
    <text x="115" y="136" text-anchor="middle" font-family="Kiwi Maru, serif" font-size="12" fill="#f08300">Chuo Line</text>
    <text x="525" y="136" text-anchor="middle" font-family="Kiwi Maru, serif" font-size="12" fill="#c9252c">Keiyo Line, along Tokyo Bay</text>
    <g transform="translate(236 -6)">
      <path d="M40 0 V28" stroke="#888" stroke-width="3"/><circle cx="40" cy="36" r="9" fill="none" stroke="#888" stroke-width="4"/>
      <circle cx="40" cy="66" r="18" fill="#c68a5a"/><path d="M22 60 q18 -22 36 0 q-4 -16 -18 -16 q-14 0 -18 16Z" fill="#222"/>
      <path d="M31 74 q9 4 18 0" stroke="#222" stroke-width="3" fill="none"/><path d="M32 66 h6 M44 66 h6" stroke="#222" stroke-width="2.5"/>
      <path d="M40 45 L40 50" stroke="#c68a5a" stroke-width="5"/>
      <path d="M16 112 q0 -26 24 -26 q24 0 24 26 v10 H16Z" fill="#2d3a55"/><path d="M36 88 l4 22 l4 -22Z" fill="#c9252c"/>
      <text x="72" y="58" font-family="Kiwi Maru, serif" font-size="18" fill="#555">zzz…</text>
    </g>
    <text x="20" y="262" font-family="Kiwi Maru, serif" font-size="13" fill="#777">Two trains each way, five days a week. Sketch, not to scale.</text>
  </svg>`;

  /* cartoon 2: the weekend: unlimited pizza, a burger, a TV and a basketball */
  const WEEKEND = `<svg viewBox="0 0 760 240" role="img" aria-label="Cartoon: the weekend, with unlimited pizza slices, a burger and fries, a new TV from the electronics shops and a basketball">
    <rect width="760" height="240" rx="14" fill="#fff3da"/>
    <g transform="translate(40 40)"><path d="M0 150 L80 0 L160 150Z" fill="#f4c04e" stroke="#a8641e" stroke-width="5"/><path d="M-4 150 H164" stroke="#a8641e" stroke-width="14" stroke-linecap="round"/>
      <circle cx="70" cy="70" r="12" fill="#c9252c"/><circle cx="100" cy="110" r="12" fill="#c9252c"/><circle cx="55" cy="120" r="12" fill="#c9252c"/>
      <text x="80" y="185" text-anchor="middle" font-family="Reggae One, sans-serif" font-size="17" fill="#222">食べ放題!</text><text x="80" y="200" text-anchor="middle" font-family="Kiwi Maru, serif" font-size="12" fill="#555">all-you-can-eat pizza</text></g>
    <g transform="translate(250 60)"><path d="M0 50 q60 -70 120 0Z" fill="#d99a4e" stroke="#7a4a1a" stroke-width="4"/><rect x="-4" y="52" width="128" height="12" rx="5" fill="#5bae4a"/><rect x="0" y="64" width="120" height="16" rx="6" fill="#6b3a1e"/><path d="M0 82 h120 q0 18 -20 18 H20 q-20 0 -20 -18Z" fill="#d99a4e" stroke="#7a4a1a" stroke-width="4"/>
      <rect x="140" y="30" width="50" height="70" rx="4" fill="#c9252c"/><g fill="#f4c04e"><rect x="146" y="6" width="8" height="34"/><rect x="158" y="0" width="8" height="40"/><rect x="170" y="8" width="8" height="32"/></g>
      <text x="95" y="142" text-anchor="middle" font-family="Kiwi Maru, serif" font-size="12" fill="#555">burger, fries and an NBA sticker</text></g>
    <g transform="translate(500 50)"><rect x="0" y="0" width="120" height="96" rx="12" fill="#333"/><rect x="10" y="10" width="84" height="76" rx="8" fill="#7fc4d8"/><circle cx="106" cy="30" r="6" fill="#aaa"/><circle cx="106" cy="52" r="6" fill="#aaa"/><path d="M30 0 L10 -26 M90 0 L110 -26" stroke="#333" stroke-width="4"/>
      <text x="60" y="130" text-anchor="middle" font-family="Kiwi Maru, serif" font-size="12" fill="#555">new from the electronics shops</text></g>
    <g transform="translate(690 110)"><circle r="40" fill="#e8742a" stroke="#222" stroke-width="4"/><path d="M-40 0 H40 M0 -40 V40 M-28 -28 q28 28 0 56 M28 -28 q-28 28 0 56" stroke="#222" stroke-width="3" fill="none"/></g>
    <text x="380" y="226" text-anchor="middle" font-family="Reggae One, sans-serif" font-size="18" fill="#c9252c">Friday night → Sunday night</text>
  </svg>`;

  function print(m, big) {
    const k = kOf(m), r = K.ratio(m);
    return `<figure class="print reveal" style="--r:${tilt(big ? 1.2 : 2)}deg;flex:${r.toFixed(3)} 1 0">
      <span class="tape ${tape()}"></span>
      <div class="cell" data-k="${k}" tabindex="0" role="button" aria-label="Open photo: ${esc(m.title)}" style="aspect-ratio:${r.toFixed(4)}">
        <img loading="lazy" src="${src(m.file)}" alt="${esc(m.description || m.title)}"></div>
      <figcaption><b>${esc(m.title)}</b> ${esc(m.description || "")}<span class="m">${esc([m.time, m.location].filter(Boolean).join(" · "))}</span></figcaption></figure>`;
  }
  function rows(items) {
    let h = "";
    for (let i = 0; i < items.length; i += 2) {
      const a = items[i], b = items[i + 1];
      if (!b) { h += `<div class="row${K.ratio(a) < 1.2 ? " solo" : ""}">${print(a)}</div>`; break; }
      h += `<div class="row">${print(a)}${print(b)}</div>`;
    }
    return h;
  }
  const wall = items => `<div class="wall">${items.map(m => `<figure class="keep reveal" style="--r:${tilt(5)}deg">
      <span class="tape ${tape()}"></span><div class="cell" data-k="${kOf(m)}" tabindex="0" role="button" aria-label="Open: ${esc(m.title)}">
      <img loading="lazy" src="${src(m.file)}" alt="${esc(m.description || m.title)}"></div>
      <figcaption><b>${esc(m.title)}</b><span>${esc(m.description || "")}</span></figcaption></figure>`).join("")}</div>`;
  const guide = a => !a ? "" : `<section class="guide reveal">
      <figure><span class="tape t2"></span><img loading="lazy" src="${mediaUrl(a.web.img)}" alt="${esc(a.web.label)}">
        <figcaption>${esc(a.web.label)}. Photo: ${esc(a.web.credit)}, <a href="${esc(a.web.source)}" target="_blank" rel="noopener">${esc(a.web.license)}</a>, via Wikimedia Commons</figcaption></figure>
      <div><span class="tag">観光案内 · Travel guide</span><h3>${esc(a.tag)}</h3><p>${esc(a.known_for)}</p>
        <ul>${a.facts.map(f => `<li>${esc(f)}</li>`).join("")}</ul><p class="try"><b>Try:</b> ${esc(a.try)}</p></div></section>`;
  const news = n => !n ? "" : `<aside class="news reveal" style="--r:${tilt(1.5)}deg"><div class="p"><span>${esc(n.paper)}</span><span>${esc(n.date)}</span></div>
      <h4>${esc(n.head)}</h4><p>${esc(n.text)}</p><a href="${esc(n.url)}" target="_blank" rel="noopener">Read the source →</a></aside>`;

  const nav = `<div class="line"><a class="brand" href="index.html"><span class="hk">日本</span><span>My Days in Japan 1994</span></a><nav aria-label="Pages">
      ${S.map(s => `<a href="${s.page}" class="${s.id === secId ? "on" : ""}">${esc(s.short)}</a>`).join("")}</nav></div>`;
  const hero = (img, stamp, when, title, lede) => `<header class="hero"><div class="page">
      <figure class="heroimg"><span class="tape t1"></span><span class="tape t4 r"></span><img src="${img}" alt=""></figure>
      <div class="ht"><span class="hanko">${esc(stamp)}</span><span class="when">${esc(when)}</span><h1>${esc(title)}</h1><p>${esc(lede)}</p></div></div></header>`;
  const board = (c, i, list) => {
    const p = list[i - 1], n = list[i + 1];
    return `<header class="board reveal"><span class="prev">${p ? "◀ " + esc(p.title) : ""}</span>
      <div class="mid"><div class="t">${esc(c.time)}</div><h2>${esc(c.title)}</h2></div><span class="next">${n ? esc(n.title) + " ▶" : ""}</span></header>`;
  };
  const footNav = (prev, next) => `<nav class="fn"><span>${prev ? `<a href="${prev[0]}">← ${esc(prev[1])}</a>` : ""}</span><span><a href="${K.home}">All events</a></span>
      <span>${next ? `<a href="${next[0]}">${esc(next[1])} →</a>` : ""}</span></nav>`;

  if (sec) {
    const chs = chOf(sec.id), i = S.indexOf(sec);
    app.innerHTML = nav + hero(coverUrl(sec.cover), "平成6年", sec.when, sec.title, sec.lede) + `<main>
      ${sec.story ? `<div class="note reveal">${paras(sec.story)}</div>` : ""}
      ${sec.id === "tokyo" ? `<div class="cartoon reveal">${WEEKEND}</div>` : ""}
      ${chs.map((c, j) => `<section class="ch" id="${c.id}">${board(c, j, chs)}
        <p class="txt">${esc(c.text)}</p>${rows(c.items)}${news(c.news)}${guide(c.about)}</section>`).join("")}
      <div class="foot">${footNav(i > 0 ? [S[i - 1].page, S[i - 1].short] : ["index.html", "The scrapbook"], i < S.length - 1 ? [S[i + 1].page, S[i + 1].short] : ["index.html", "The scrapbook"])}</div></main>`;
  } else {
    const keep = chOf("");
    app.innerHTML = nav + hero(src(K.hero), "1994", K.longDate, e.name, e.description) + `<main>
      <div class="note reveal">${K.paras.map(p => `<p>${esc(p)}</p>`).join("")}</div>
      <div class="cartoon reveal">${COMMUTE}</div>
      <div class="hoops" aria-hidden="true">${["HOOPS", "NBA '94", "SLAM!", "3 PT", "DUNK", "MVP"].map((t, j) => `<span class="pen p${j}">${t}</span>`).join("")}</div>
      ${keep.map(c => `<section class="ch" id="${c.id}"><header class="board reveal"><span class="prev"></span><div class="mid"><div class="t">${esc(c.time)}</div><h2>${esc(c.title)}</h2></div><span class="next"></span></header>
        <p class="txt">${esc(c.text)}</p>${wall(c.items)}</section>`).join("")}
      <h2 class="pages">ページ · The pages</h2>
      <div class="cards">${S.map(s => `<a class="card reveal" href="${s.page}" style="--r:${tilt(2)}deg"><span class="tape ${tape()}"></span><img loading="lazy" src="${coverUrl(s.cover)}" alt="">
        <div class="b"><span class="d">${esc(s.when)}</span><h3>${esc(s.title)}</h3><p>${esc(s.leaf)}</p></div></a>`).join("")}</div>
      <div class="cartoon reveal">${WEEKEND}</div>
      <div class="foot"><p class="close">${esc(e.closing || "")}</p>
        <div class="chips">${K.chipLinks().map(c => `<a href="${c.href}">${esc(c.label)}</a>`).join("")}</div>
        ${footNav(K.prev ? [src(K.prev.page || ("event.html?e=" + K.prev.id)), K.prev.name] : null, K.next ? [src(K.next.page || ("event.html?e=" + K.next.id)), K.next.name] : null)}</div></main>`;
  }

  document.querySelectorAll("[data-k]").forEach(t => t.addEventListener("keydown", ev => { if (ev.key === "Enter" || ev.key === " ") { ev.preventDefault(); t.dispatchEvent(new MouseEvent("click", { bubbles: true })); } }));
  EventKit.lightbox(K, { accent: "#c9252c", font: '"Kiwi Maru", serif', titleFont: '"Reggae One", sans-serif', bg: "rgba(30,24,18,.96)", radius: "4px" });
  EventKit.reveal();
})();
