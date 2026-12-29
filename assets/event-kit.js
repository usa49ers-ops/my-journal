/* Shared helpers for designed event pages (all-events/<yyyy>/<event>/index.html).
   Each page has its own look; this file only does the plumbing:
   find the page's event in journal.js, format dates, build paths, open a lightbox.

   const K = EventKit.init();          // null (and a message shown) if the event isn't built yet
   K.e, K.src(path), K.esc(text), K.longDate, K.chapters, K.order, K.prev, K.next, K.home …
   EventKit.lightbox(K, { accent, font })   // any element with data-k="<index in K.order>" opens it
   EventKit.reveal()                        // adds .in to .reveal elements as they scroll into view
*/
(function () {
  const ROOT = "../../../";  // all-events/<yyyy>/<event>/ -> journal root
  const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  // full web addresses (e.g. Google Drive media) pass through unchanged
  const src = p => /^https?:\/\//i.test(p || "") ? p : ROOT + String(p || "").split("/").map(encodeURIComponent).join("/");
  const day = v => { const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(v || ""); return m ? new Date(+m[1], +m[2] - 1, +m[3]) : null; };

  function init() {
    const J = window.JOURNAL || { events: [] };
    const folder = decodeURIComponent(location.pathname.replace(/\/[^/]*$/, "").split("/").pop());
    const all = J.events || [];
    const idx = all.findIndex(x => x.folder.endsWith("/" + folder + "/"));
    const e = all[idx];
    const journalTitle = (J.profile && J.profile.title) || "Subhash's Journal";
    if (!e) {
      document.body.innerHTML = `<p style="font:16px/1.6 system-ui;max-width:32rem;margin:20vh auto;padding:0 20px">
        This event isn't in the journal yet. Run <code>python3 build_journal.py</code> in the journal folder, then reload.
        <br><a href="${ROOT}index.html">← ${esc(journalTitle)}</a></p>`;
      return null;
    }
    const d = day(e.date_range.start);
    const d2 = (x => x && d && x > d ? x : null)(day(e.date_range.end));  // only for multi-day events
    const M = (dt, short) => short ? MONTHS[dt.getMonth()].slice(0, 3) : MONTHS[dt.getMonth()];
    const range = short => !d ? "" : !d2 ? `${M(d, short)} ${d.getDate()}, ${d.getFullYear()}`
      : d.getFullYear() !== d2.getFullYear() ? `${M(d, short)} ${d.getDate()}, ${d.getFullYear()} – ${M(d2, short)} ${d2.getDate()}, ${d2.getFullYear()}`
      : d.getMonth() !== d2.getMonth() ? `${M(d, true)} ${d.getDate()} – ${M(d2, true)} ${d2.getDate()}, ${d.getFullYear()}`
      : `${M(d, short)} ${d.getDate()}–${d2.getDate()}, ${d.getFullYear()}`;
    const days = d ? Math.round(((d2 || d) - d) / 864e5) + 1 : 1;

    const chapters = (e.chapters && e.chapters.length ? e.chapters : [{ id: "all", title: "The Day", time: "", text: "" }])
      .map(c => ({ ...c, items: e.media.filter(m => !e.chapters || (m.chapter || "") === c.id) }))
      .filter(c => c.items.length);
    // media without a known chapter still appears, at the end
    const placed = new Set(chapters.flatMap(c => c.items));
    const loose = e.media.filter(m => !placed.has(m));
    if (loose.length) chapters.push({ id: "more", title: "More", time: "", text: "", items: loose });
    const order = chapters.flatMap(c => c.items);

    document.title = `${e.name} · ${journalTitle}`;
    const home = `${ROOT}index.html#ev-${encodeURIComponent(e.id)}`;
    return {
      J, e, all, idx, ROOT, MONTHS, esc, src, d, d2, days, journalTitle, home,
      longDate: range(false), shortDate: range(true),
      chapters, order,
      hero: e.hero || e.cover,
      paras: (e.story || "").split(/\n{2,}/).filter(Boolean),
      prev: all[idx + 1] || null,   // earlier event
      next: all[idx - 1] || null,   // later event
      // links back to the master page filtered by a category (cat) or tag (q)
      chipLinks: () => [...e.categories.map(c => ["cat", c]), ...e.tags.map(t => ["q", t])]
        .map(([k, v]) => ({ href: `${ROOT}index.html?${k}=${encodeURIComponent(v)}`, label: (k === "q" ? "#" : "") + v, kind: k })),
      ratio: m => (m.w && m.h ? m.w / m.h : (m.type === "video" ? 9 / 16 : 1.5)),
      thumb: m => src(m.type === "video" ? (m.poster || "") : m.file),
      chapterOf: m => chapters.find(c => c.items.includes(m)),
    };
  }

  function lightbox(K, opt = {}) {
    const css = document.createElement("style");
    css.textContent = `
      .ek-lb{position:fixed;inset:0;z-index:999;display:none;grid-template-columns:1fr minmax(240px,320px);background:${opt.bg || "rgba(8,8,10,.95)"};color:#f3efe8;font-family:${opt.font || "system-ui,sans-serif"}}
      .ek-lb.open{display:grid;animation:ekf .25s}
      @keyframes ekf{from{opacity:0}}
      .ek-stage{display:grid;place-items:center;min-height:0;min-width:0;padding:56px 64px}
      .ek-stage img,.ek-stage video{max-width:100%;max-height:calc(100vh - 112px);object-fit:contain;border-radius:${opt.radius ?? 6}px;box-shadow:0 20px 60px rgba(0,0,0,.5)}
      .ek-side{align-self:end;padding:0 32px 48px 8px}
      .ek-side .t{font-size:.72rem;letter-spacing:.16em;text-transform:uppercase;color:${opt.accent || "#e8b86a"}}
      .ek-side h3{font:${opt.titleFont || "600 1.4rem/1.25 " + (opt.font || "system-ui")};margin:.4em 0}
      .ek-side p{opacity:.8;line-height:1.6;margin:0}
      .ek-side .n{margin-top:1.2em;font-size:.8rem;opacity:.5}
      .ek-b{position:absolute;width:46px;height:46px;border-radius:50%;border:1px solid rgba(255,255,255,.25);background:rgba(255,255,255,.08);color:#fff;font-size:1.4rem;cursor:pointer;display:grid;place-items:center}
      .ek-b:hover{background:rgba(255,255,255,.2)}
      .ek-x{top:14px;right:14px}.ek-p{left:14px;top:50%;translate:0 -50%}.ek-n{right:14px;top:50%;translate:0 -50%}
      @media(max-width:800px){.ek-lb{grid-template-columns:1fr;grid-template-rows:1fr auto}.ek-stage{padding:56px 8px 8px}.ek-side{padding:8px 20px 28px}
        .ek-p,.ek-n{top:auto;bottom:20px;translate:0}.ek-stage img,.ek-stage video{max-height:calc(100vh - 240px)}}`;
    document.head.appendChild(css);
    const lb = document.createElement("div");
    lb.className = "ek-lb"; lb.setAttribute("role", "dialog"); lb.setAttribute("aria-modal", "true");
    lb.innerHTML = `<div class="ek-stage"></div><aside class="ek-side"></aside>
      <button class="ek-b ek-x" aria-label="Close">✕</button><button class="ek-b ek-p" aria-label="Previous">‹</button><button class="ek-b ek-n" aria-label="Next">›</button>`;
    document.body.appendChild(lb);
    const stage = lb.querySelector(".ek-stage"), side = lb.querySelector(".ek-side");
    const { order, esc, src } = K;
    let cur = 0;
    function show(k) {
      cur = (k + order.length) % order.length;
      const m = order[cur], ch = K.chapterOf(m);
      // videos kept on Google Drive play only in Drive's own player
      stage.innerHTML = m.type === "video" && /^https:\/\/drive\.google\.com\/file\//.test(m.file)
        ? `<iframe src="${esc(m.file)}" allow="autoplay; fullscreen" allowfullscreen style="width:min(90vw,1100px);aspect-ratio:${K.ratio(m)};max-height:calc(100vh - 160px);border:0"></iframe>`
        : m.type === "video"
        ? `<video src="${src(m.file)}" ${m.poster ? `poster="${src(m.poster)}"` : ""} controls autoplay playsinline></video>`
        : `<img src="${src(m.file)}" alt="${esc(m.description || m.title)}">`;
      side.innerHTML = `<div class="t">${esc([ch && ch.id !== "all" && ch.title, m.time].filter(Boolean).join(" · "))}</div>
        ${m.title ? `<h3>${esc(m.title)}</h3>` : ""}${m.description ? `<p>${esc(m.description)}</p>` : ""}
        <div class="n">${cur + 1} / ${order.length}</div>`;
      lb.classList.add("open"); document.body.style.overflow = "hidden";
    }
    function close() { lb.classList.remove("open"); stage.innerHTML = ""; document.body.style.overflow = ""; }
    document.addEventListener("click", ev => {
      const t = ev.target.closest("[data-k]");
      if (t && !lb.contains(t)) { ev.preventDefault(); show(+t.dataset.k); }
    });
    lb.querySelector(".ek-x").onclick = close;
    lb.querySelector(".ek-p").onclick = () => show(cur - 1);
    lb.querySelector(".ek-n").onclick = () => show(cur + 1);
    stage.addEventListener("click", ev => { if (ev.target === stage) close(); });
    addEventListener("keydown", ev => {
      if (!lb.classList.contains("open")) return;
      if (ev.key === "Escape") close();
      if (ev.key === "ArrowLeft") show(cur - 1);
      if (ev.key === "ArrowRight") show(cur + 1);
    });
    return { show, close };
  }

  function reveal(sel = ".reveal") {
    const io = new IntersectionObserver(es => es.forEach(x => {
      if (x.isIntersecting) { x.target.classList.add("in"); io.unobserve(x.target); }
    }), { threshold: .12 });
    document.querySelectorAll(sel).forEach(el => io.observe(el));
    // sections are built by script, so jump to #anchors ourselves
    if (location.hash) requestAnimationFrame(() => document.getElementById(decodeURIComponent(location.hash.slice(1)))?.scrollIntoView());
  }

  window.EventKit = { init, lightbox, reveal, ROOT };
})();
