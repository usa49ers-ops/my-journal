// Shared helpers for index.html and event.html
const J = window.JOURNAL || { profile: {}, events: [] };

const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) =>
  ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

// URL-encode each path segment so folder names with spaces or # still load
// full web addresses (e.g. Google Drive media) pass through unchanged
const url = (p) => /^https?:\/\//i.test(p || "") ? p : String(p || "").split("/").map(encodeURIComponent).join("/");
// main-page pictures: their Google Drive copy when journal-config.yaml says main_page_media: gdrive
// (the build puts the links in J.drive), otherwise the local file
const murl = (p) => (J.media_source === "gdrive" && J.drive && J.drive[p]) || url(p);

const MONTHS = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
const MONTHS_LONG = ["January","February","March","April","May","June","July","August","September","October","November","December"];

function parseISO(s) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s || "");
  return m ? new Date(+m[1], +m[2] - 1, +m[3]) : null;
}

function formatRange(r) {
  const a = parseISO(r && r.start), b = parseISO(r && r.end);
  if (!a) return "Date not set";
  const one = (d) => `${MONTHS[d.getMonth()]} ${d.getDate()}, ${d.getFullYear()}`;
  if (!b || +a === +b) return one(a);
  if (a.getFullYear() !== b.getFullYear()) return `${one(a)} – ${one(b)}`;
  if (a.getMonth() !== b.getMonth())
    return `${MONTHS[a.getMonth()]} ${a.getDate()} – ${MONTHS[b.getMonth()]} ${b.getDate()}, ${a.getFullYear()}`;
  return `${MONTHS[a.getMonth()]} ${a.getDate()}–${b.getDate()}, ${a.getFullYear()}`;
}

const ICON = {
  pin: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/></svg>',
  cal: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/></svg>',
  type: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2H2v10l9.29 9.29a1 1 0 0 0 1.41 0l8.59-8.59a1 1 0 0 0 0-1.41Z"/><circle cx="7" cy="7" r="1.5"/></svg>',
  media: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.09-3.09a2 2 0 0 0-2.82 0L6 21"/></svg>',
};

function mediaCount(e) {
  const parts = [];
  if (e.photo_count) parts.push(`${e.photo_count} photo${e.photo_count > 1 ? "s" : ""}`);
  if (e.video_count) parts.push(`${e.video_count} video${e.video_count > 1 ? "s" : ""}`);
  return parts.join(" · ");
}
