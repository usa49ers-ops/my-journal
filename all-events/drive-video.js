/* drive-video.js: Google Drive videos for the all-events-g pages.
   Drive refuses <video> requests from other sites, and only plays its files in its own player.
   Every <video> whose src is a Drive player address (https://drive.google.com/file/d/<id>/preview)
   keeps its poster and size, without loading anything; clicking it swaps in Drive's player at the
   same size. Opening another video puts the previous one back (one plays at a time).
   Loaded before the page builds its media, so it sees every video as it is added.
   Also sends links to the journal's main page to all-events-g/index.html, this copy's main page. */
(function () {
  const RE = /^https:\/\/drive\.google\.com\/file\/d\//;
  const open = new Map();   // iframe -> the <video> it replaced

  function fix(v) {
    if (v.dataset.drive) return;
    const s = v.getAttribute("src") || (v.querySelector("source") || {}).src || "";
    if (!RE.test(s)) return;
    v.dataset.drive = s;
    v.removeAttribute("src");
    v.querySelectorAll("source").forEach(x => x.remove());
    v.removeAttribute("autoplay");
    v.preload = "none";
    v.play = () => Promise.resolve();   // pages that start videos themselves: nothing to start here
    v.style.cursor = "pointer";
    v.title = v.title || "Play (Google Drive)";
  }

  function scan(n) {
    if (n.nodeType !== 1) return;
    if (n.tagName === "VIDEO") fix(n);
    else n.querySelectorAll && n.querySelectorAll("video").forEach(fix);
  }

  new MutationObserver(ms => ms.forEach(m => {
    if (m.type === "attributes") fix(m.target);
    else m.addedNodes.forEach(scan);
  })).observe(document.documentElement, { childList: true, subtree: true, attributes: true, attributeFilter: ["src"] });

  function close(f) { const v = open.get(f); open.delete(f); if (f.isConnected) f.replaceWith(v); }

  /* links to the journal's main page (house button, "back" links) go to this copy's main page instead */
  const ME = document.currentScript && document.currentScript.src;
  if (ME) {
    const G = new URL(".", ME), MAIN = new URL("../index.html", G).pathname;
    document.addEventListener("click", ev => {
      const a = ev.composedPath().find(n => n.tagName === "A" && n.href);
      if (!a || ev.defaultPrevented || ev.button || ev.metaKey || ev.ctrlKey || ev.shiftKey) return;
      const u = new URL(a.href);
      if (u.pathname !== MAIN) return;
      ev.preventDefault();
      location.href = new URL("index.html" + u.search + u.hash, G).href;
    }, true);
  }

  document.addEventListener("click", ev => {
    const v = ev.target.closest && ev.target.closest("video[data-drive]");
    if (!v) return;
    ev.preventDefault(); ev.stopPropagation();
    [...open.keys()].forEach(close);
    const r = v.getBoundingClientRect(), f = document.createElement("iframe");
    f.src = v.dataset.drive;
    f.allow = "autoplay; fullscreen"; f.allowFullscreen = true;
    f.title = v.getAttribute("aria-label") || v.title;
    f.className = v.className;
    f.style.cssText = v.style.cssText;
    Object.assign(f.style, { width: r.width + "px", height: r.height + "px", border: "0", display: "block", cursor: "" });
    open.set(f, v);
    v.replaceWith(f);
  }, true);

  document.addEventListener("DOMContentLoaded", () => document.querySelectorAll("video").forEach(fix));
})();
