/* Scroll-through mode for event pages.
   Every event page loads this file, but it does nothing unless the URL has ?autoscroll=<seconds per screen>
   (set by "Scroll through" in the timeline's right-click menu on index.html). Optional &dir=newer|older.
   It scrolls the page at one screen every N seconds. At the bottom it moves on to the next child page of a
   multi-page event (event.json "sections": each section's overview page, then each of its stops),
   then to the next event in date order, keeping the settings.
   After the last page of the whole journal it goes back to the top of the master page (index.html, which
   loads this file too) and carries on from there with the first event, so it loops forever.
   Videos never play while it scrolls (autoplay included); pause the scrolling to watch one.
   A small control panel lets the reader pause, change the speed, skip, change direction or stop.
   Keys: Space pause · + / − speed · N next · Esc stop. */
(function () {
  const P = new URLSearchParams(location.search);
  if (!P.has("autoscroll")) return;
  const me = document.currentScript && document.currentScript.src;
  if (!me) return;
  const ROOT = me.slice(0, me.lastIndexOf("assets/autoscroll.js"));
  const STEPS = [1, 2, 3, 4, 5, 6, 8, 10, 12, 15, 20, 30];
  const KEY = "journal.autoscroll";
  let running = true; // false while the reader has paused or stopped the scrolling

  // no video plays during the scroll: catch every play (autoplay too) and pause it again
  const hush = v => { if (running && v && v.tagName === "VIDEO" && !v.paused) v.pause(); };
  document.addEventListener("play", e => hush(e.target), true);
  document.addEventListener("playing", e => hush(e.target), true);
  const hushAll = () => document.querySelectorAll("video").forEach(v => { if (running) { v.autoplay = false; hush(v); } });
  hushAll(); document.addEventListener("DOMContentLoaded", hushAll);
  new MutationObserver(hushAll).observe(document.documentElement, { childList: true, subtree: true });

  // pages without journal.js get it loaded here, so we know which event comes next
  if (window.JOURNAL) whenLoaded(start);
  else { const s = document.createElement("script"); s.src = ROOT + "journal.js"; s.onload = () => whenLoaded(start); document.head.appendChild(s); }

  function whenLoaded(f) { document.readyState === "complete" ? f() : addEventListener("load", f); }

  function start() {
    const J = window.JOURNAL || { events: [] };
    let secs = clamp(parseFloat(P.get("autoscroll")) || 4);
    let dir = P.get("dir") === "older" ? "older" : "newer";
    let paused = false, pos = scrollY, last = 0, atEnd = 0, waitUntil = performance.now() + 1500, leaving = false;

    /* ---- where are we: the event, and the stop inside it ---- */
    const date = e => (e.date_range && e.date_range.start) || "";
    const chron = [...J.events].sort((a, b) => date(a).localeCompare(date(b)) || ((a.date_range || {}).end || "").localeCompare((b.date_range || {}).end || "") || a.id.localeCompare(b.id));
    const stopsOf = e => {
      const list = [e.page];
      (e.sections || []).forEach(s => {
        if (!s.page) return;
        list.push(e.folder + s.page); // the section's overview page
        if (s.one_page) return; // a one-page section (all its stops on one page) is visited once
        (e.chapters || []).filter(c => c.section === s.id).forEach(c => list.push(e.folder + s.page + "#" + c.id));
      });
      return list;
    };
    const key = u => { // path (+ ?e= for the generic page) + hash, decoded
      const x = new URL(u, ROOT); const e = new URLSearchParams(x.search).get("e");
      return decodeURIComponent(x.pathname) + (e ? "?e=" + e : "") + x.hash;
    };
    const hereKey = () => key(location.href);
    const pathOf = k => k.split("#")[0];
    let ev, stops, idx;
    function locate() {
      const h = hereKey();
      for (const e of chron) {
        const st = stopsOf(e), ks = st.map(key);
        let i = ks.indexOf(h);
        if (i < 0) i = ks.findIndex(k => pathOf(k) === pathOf(h));
        if (i >= 0) { ev = e; stops = st; idx = i; return; }
      }
      ev = null; stops = [location.href]; idx = 0;
    }
    locate();
    const HOME = "index.html";
    const atHome = () => !ev && pathOf(hereKey()) === pathOf(key(HOME));

    function nextTarget() {
      if (atHome()) { // the master page: on to the first event in the chosen direction
        const n = dir === "newer" ? chron[0] : chron[chron.length - 1];
        return n && n.page ? { url: n.page, label: "First event", name: n.name, ev: n } : null;
      }
      if (ev && idx + 1 < stops.length) return { url: stops[idx + 1], label: "Next stop", name: document.title.split(" · ")[0] };
      const i = ev ? chron.indexOf(ev) : -1;
      let n = i < 0 ? null : chron[dir === "newer" ? i + 1 : i - 1], label = dir === "newer" ? "Next event" : "Earlier event";
      if (!n) return { url: HOME, label: "From the start again", name: "Subhash's Journal", home: true }; // end of the journal: back to the master page
      return n && n.page ? { url: n.page, label, name: n.name, ev: n } : null;
    }
    function go() {
      if (leaving) return;
      const t = nextTarget();
      if (!t) { setPaused(true); toast("Nothing else to scroll through."); return; }
      leaving = true;
      const u = new URL(t.url, ROOT);
      u.searchParams.set("autoscroll", String(secs)); u.searchParams.set("dir", dir);
      toast(`${t.label}: ${t.ev || t.home ? t.name : nameOfStop(t.url)}`);
      setTimeout(() => {
        const sameDoc = u.pathname === location.pathname && u.search === location.search;
        location.href = u.href;
        if (sameDoc) { leaving = false; } // hash change only: the page re-renders itself
      }, 1200);
    }
    function nameOfStop(u) {
      const [path, id = ""] = u.split("#");
      const c = ev && (ev.chapters || []).find(x => x.id === id);
      if (c) return c.title;
      const s = ev && (ev.sections || []).find(x => path.endsWith("/" + x.page));
      return s ? s.title + " overview" : "";
    }
    addEventListener("hashchange", () => { locate(); window.scrollTo({ top: 0, behavior: "instant" }); pos = 0; atEnd = 0; waitUntil = performance.now() + 1500; render(); });

    /* ---- the scroll loop: one screen every `secs` seconds ---- */
    function tick(now) {
      requestAnimationFrame(tick);
      const dt = last ? Math.min(now - last, 100) : 0; last = now;
      if (paused || leaving || now < waitUntil || document.hidden) { pos = scrollY; return; }
      if (document.querySelector(".ek-lb.open, .lb.open, [role=dialog][open]")) { pos = scrollY; return; }
      if (Math.abs(scrollY - pos) > 3) pos = scrollY; // the reader scrolled by hand: carry on from there
      const max = document.documentElement.scrollHeight - innerHeight;
      if (pos >= max - 1) {
        if (!atEnd) atEnd = now;
        else if (now - atEnd > 1800) go(); // a short pause at the bottom (and time for lazy content to grow)
        return;
      }
      atEnd = 0;
      pos = Math.min(max, pos + innerHeight / secs * dt / 1000);
      window.scrollTo({ top: pos, behavior: "instant" });
    }
    requestAnimationFrame(tick);

    /* ---- control panel (in a shadow root so page styles cannot reach it) ---- */
    const host = document.createElement("div");
    host.style.cssText = "position:fixed;right:16px;bottom:16px;z-index:2147483000";
    const sh = host.attachShadow({ mode: "open" });
    sh.innerHTML = `<style>
      .p{font:500 13px/1.2 system-ui,-apple-system,"Segoe UI",sans-serif;color:#fff;background:rgba(20,22,28,.88);backdrop-filter:blur(8px);border-radius:14px;padding:10px 12px;box-shadow:0 10px 30px rgba(0,0,0,.35);display:flex;flex-direction:column;gap:8px;min-width:230px;max-width:calc(100vw - 32px)}
      .t{display:flex;justify-content:space-between;gap:10px;align-items:center}
      .t b{font-size:11px;letter-spacing:.12em;text-transform:uppercase;opacity:.7}
      .bar{height:3px;border-radius:2px;background:rgba(255,255,255,.18);overflow:hidden}.bar i{display:block;height:100%;width:0;background:#ffc917}
      .r{display:flex;gap:6px;align-items:center;flex-wrap:wrap}
      button,select,input{font:inherit;color:#fff;background:rgba(255,255,255,.12);border:1px solid rgba(255,255,255,.18);border-radius:8px;padding:6px 9px;cursor:pointer}
      button:hover,select:hover{background:rgba(255,255,255,.22)}
      button:focus-visible,select:focus-visible,input:focus-visible{outline:2px solid #ffc917;outline-offset:1px}
      input{width:52px;text-align:center;cursor:text}
      select option{color:#000}
      .s{opacity:.75}.x{margin-left:auto}
      .toast{position:fixed;left:50%;top:22px;translate:-50% 0;background:rgba(20,22,28,.9);color:#fff;padding:10px 16px;border-radius:999px;font:600 14px/1.2 system-ui,sans-serif;box-shadow:0 10px 30px rgba(0,0,0,.3);opacity:0;transition:opacity .3s;pointer-events:none;white-space:nowrap;max-width:90vw;overflow:hidden;text-overflow:ellipsis}
      .toast.on{opacity:1}
      .min .hide{display:none}
    </style>
    <div class="p" role="region" aria-label="Scroll-through controls">
      <div class="t"><b>Scrolling through</b><button class="mn" aria-label="Minimise controls" title="Minimise">–</button></div>
      <div class="bar hide" aria-hidden="true"><i></i></div>
      <div class="r"><button class="pp" aria-label="Pause"></button>
        <button class="sl" aria-label="Slower" title="Slower (−)">−</button>
        <input class="sp" type="number" min="1" max="60" step="1" aria-label="Seconds per screen">
        <button class="fa" aria-label="Faster" title="Faster (+)">+</button><span class="s">s / screen</span></div>
      <div class="r hide"><label class="s" for="d">Direction</label><select id="d" class="dr"><option value="newer">Forward → (later years)</option><option value="older">← Backward (earlier years)</option></select>
        <button class="nx" title="Skip ahead (N)">Skip ⏭</button><button class="x" title="Stop scrolling (Esc)">Stop ✕</button></div>
    </div><div class="toast" role="status" aria-live="polite"></div>`;
    document.body.appendChild(host);
    const $ = s => sh.querySelector(s);
    function render() {
      $(".pp").textContent = paused ? "▶ Play" : "⏸ Pause";
      $(".pp").setAttribute("aria-label", paused ? "Play" : "Pause");
      if (sh.activeElement !== $(".sp")) $(".sp").value = secs;
      $(".dr").value = dir;
      const n = nextTarget(); $(".nx").title = n ? `Skip to ${n.ev || n.home ? n.name : "the next page"} (N)` : "Nothing after this";
    }
    function setSecs(v) { secs = clamp(v); try { localStorage.setItem(KEY, JSON.stringify({ secs, dir })); } catch (e) {} pos = scrollY; render(); }
    function setDir(v) { dir = v; try { localStorage.setItem(KEY, JSON.stringify({ secs, dir })); } catch (e) {} render(); }
    function setPaused(v) { paused = v; running = !v && host.isConnected; pos = scrollY; if (running) hushAll(); render(); }
    $(".pp").onclick = () => setPaused(!paused);
    $(".sl").onclick = () => setSecs(STEPS.find(s => s > secs) || 60);
    $(".fa").onclick = () => setSecs([...STEPS].reverse().find(s => s < secs) || 1);
    $(".sp").onchange = e => setSecs(parseFloat(e.target.value));
    $(".dr").onchange = e => setDir(e.target.value);
    $(".nx").onclick = () => go();
    $(".x").onclick = stop;
    $(".mn").onclick = () => { const m = $(".p").classList.toggle("min"); $(".mn").textContent = m ? "+" : "–"; $(".mn").setAttribute("aria-label", m ? "Show controls" : "Minimise controls"); };
    function stop() {
      host.remove(); setPaused(true);
      const u = new URL(location.href); u.searchParams.delete("autoscroll"); u.searchParams.delete("dir");
      history.replaceState(null, "", u.href);
    }
    let tt;
    function toast(msg) { const t = $(".toast"); t.textContent = msg; t.classList.add("on"); clearTimeout(tt); tt = setTimeout(() => t.classList.remove("on"), 2600); }
    // progress through the page
    (function bar() { const max = document.documentElement.scrollHeight - innerHeight; $(".bar i").style.width = (max > 0 ? Math.min(100, scrollY / max * 100) : 100) + "%"; if (host.isConnected) requestAnimationFrame(bar); })();
    $(".bar").classList.remove("hide");

    addEventListener("keydown", e => {
      if (!host.isConnected || e.metaKey || e.ctrlKey || e.altKey) return;
      if (/INPUT|TEXTAREA|SELECT/.test((e.composedPath()[0] || {}).tagName || "")) return;
      if (document.querySelector(".ek-lb.open")) return;
      if (e.key === " ") { e.preventDefault(); $(".pp").click(); }
      else if (e.key === "+" || e.key === "=") $(".fa").click();
      else if (e.key === "-" || e.key === "_") $(".sl").click();
      else if (e.key === "n" || e.key === "N") go();
      else if (e.key === "Escape") stop();
    });
    render();
    toast(`Scrolling through${ev ? ": " + ev.name : atHome() ? ": the journal" : ""} · ${secs} s per screen`);
  }
  function clamp(v) { return Math.max(1, Math.min(60, Math.round((+v || 4) * 2) / 2)); }
})();
