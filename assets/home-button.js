/* Home button for every event page: a small round house icon fixed at the top right that returns to the
   journal's main page, landing on this event's card (index.html#ev-<id>).
   Every event page loads it with <script src="../../../assets/home-button.js"></script> before </body>
   (event.html uses assets/home-button.js). Pages that draw their own home button (class "homeb",
   e.g. the Europe pages) are left alone. It hides itself while a lightbox is open. */
(function () {
  const me = document.currentScript && document.currentScript.src;
  if (!me) return;
  const ROOT = me.slice(0, me.lastIndexOf("assets/home-button.js"));

  function start() {
    if (document.querySelector(".homeb")) return; // the page has its own
    // which event is this? the folder name, or ?e=<id> on the generic event page
    let id = new URLSearchParams(location.search).get("e");
    if (!id) {
      const parts = decodeURIComponent(location.pathname).split("/");
      const i = Math.max(parts.lastIndexOf("all-events"), parts.lastIndexOf("all-events-g"));  // all-events-g: the Google Drive copy
      const folder = i >= 0 ? parts[i + 2] : "";
      const e = folder && window.JOURNAL && (window.JOURNAL.events || []).find(x => (x.folder || "").replace(/\/$/, "").endsWith("/" + folder));
      id = e ? e.id : folder;
    }
    const a = document.createElement("a");
    a.href = ROOT + "index.html" + (id ? "#ev-" + encodeURIComponent(id) : "");
    a.setAttribute("aria-label", "Back to the journal home page");
    a.title = "Journal home";
    const host = document.createElement("div");
    host.style.cssText = "position:fixed;top:14px;right:14px;z-index:70";
    const sh = host.attachShadow({ mode: "open" });
    sh.innerHTML = `<style>
      a{display:grid;place-items:center;width:42px;height:42px;border-radius:50%;background:rgba(255,255,255,.92);color:#1d1d1f;
        box-shadow:0 2px 10px rgba(0,0,0,.22),0 0 0 1px rgba(0,0,0,.06);backdrop-filter:blur(6px);transition:transform .15s,background .15s}
      a:hover{transform:scale(1.08);background:#fff}
      a:focus-visible{outline:3px solid #2b6cff;outline-offset:2px}
      svg{width:20px;height:20px}
      @media print{a{display:none}}
    </style>`;
    a.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V20a1 1 0 0 0 1 1h4v-6h4v6h4a1 1 0 0 0 1-1V9.5"/></svg>`;
    sh.appendChild(a);
    document.body.appendChild(host);

    // step aside while a lightbox or dialog covers the page
    const LB = ".ek-lb.open, .lb, .lightbox.open, dialog[open], [aria-modal=true]";
    const covered = () => document.body.style.overflow === "hidden" || document.body.classList.contains("noscroll") ||
      [...document.querySelectorAll(LB)].some(el => !el.hidden && getComputedStyle(el).display !== "none");
    const sync = () => { host.style.display = covered() ? "none" : ""; };
    new MutationObserver(sync).observe(document.documentElement, { attributes: true, childList: true, subtree: true, attributeFilter: ["class", "style", "open", "hidden"] });
    sync();
  }
  document.readyState === "loading" ? document.addEventListener("DOMContentLoaded", start) : start();
})();
