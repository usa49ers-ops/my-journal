// Jigsaw collage: draws photos as interlocking puzzle pieces in one SVG.
//   renderJigsaw(container, photos, { cols, rows, empty: [row, col], onHover, onOpen })
// photos: [{ file, title, subtitle, w, h, focus: [x, y] }] (focus = 0..1 point kept in view)
// Pieces are filled row by row, skipping the `empty` cell, which is drawn as an outline.
(function () {
  const NS = "http://www.w3.org/2000/svg";
  const S = 100;        // cell size in SVG units
  const PAD = 0.3 * S;  // room for tabs sticking out of the outer pieces

  // One edge of a piece, as (along, out) points scaled to the cell. out > 0 bulges outward.
  const TAB = [
    ["L", [0.36, 0]],
    ["C", [0.42, 0], [0.44, 0.04], [0.41, 0.10]],
    ["C", [0.36, 0.20], [0.42, 0.27], [0.50, 0.27]],
    ["C", [0.58, 0.27], [0.64, 0.20], [0.59, 0.10]],
    ["C", [0.56, 0.04], [0.58, 0], [0.64, 0]],
    ["L", [1, 0]],
  ];

  function edge(x0, y0, x1, y1, sign) {
    if (!sign) return ` L${x1},${y1}`;
    const ux = (x1 - x0) / S, uy = (y1 - y0) / S;   // unit direction
    const nx = uy, ny = -ux;                          // outward normal (clockwise path)
    const pt = ([a, h]) => {
      const x = x0 + (ux * a + nx * h * sign) * S, y = y0 + (uy * a + ny * h * sign) * S;
      return `${+x.toFixed(2)},${+y.toFixed(2)}`;
    };
    return TAB.map(([cmd, ...ps]) => ` ${cmd}${ps.map(pt).join(" ")}`).join("");
  }

  function piecePath(r, c, rows, cols) {
    // neighbouring edges agree: a tab on one side is a blank on the other
    const H = (r, c) => ((r + c) % 2 ? 1 : -1);    // edge below cell (r,c)
    const V = (r, c) => ((r + c) % 2 ? -1 : 1);    // edge right of cell (r,c)
    const top = r === 0 ? 0 : -H(r - 1, c);
    const right = c === cols - 1 ? 0 : V(r, c);
    const bottom = r === rows - 1 ? 0 : H(r, c);
    const left = c === 0 ? 0 : -V(r, c - 1);
    const x = PAD + c * S, y = PAD + r * S;
    return `M${x},${y}` + edge(x, y, x + S, y, top) + edge(x + S, y, x + S, y + S, right) +
      edge(x + S, y + S, x, y + S, bottom) + edge(x, y + S, x, y, left) + " Z";
  }

  function el(name, attrs, parent) {
    const n = document.createElementNS(NS, name);
    for (const k in attrs) n.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(n);
    return n;
  }

  window.renderJigsaw = function (box, photos, opts = {}) {
    const cols = opts.cols || 3, rows = opts.rows || 3;
    const empty = opts.empty || null;
    const W = cols * S + 2 * PAD, Hh = rows * S + 2 * PAD;
    const svg = el("svg", { viewBox: `0 0 ${W} ${Hh}`, class: "jigsaw", role: "img",
      "aria-label": "A jigsaw puzzle of photos of " + (opts.name || "Subhash") });
    const defs = el("defs", {}, svg);
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let k = 0, uid = Math.random().toString(36).slice(2, 7);

    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
      const d = piecePath(r, c, rows, cols);
      const isEmpty = empty && empty[0] === r && empty[1] === c;
      const g = el("g", { class: isEmpty ? "piece empty" : "piece" }, svg);
      if (isEmpty || k >= photos.length) {
        g.setAttribute("class", "piece empty");
        el("path", { d, class: "slot" }, g);
        const t = el("text", { x: PAD + c * S + S / 2, y: PAD + r * S + S / 2 - 4, class: "slot-text" }, g);
        t.textContent = opts.emptyLabel || "Next chapter";
        const t2 = el("text", { x: PAD + c * S + S / 2, y: PAD + r * S + S / 2 + 12, class: "slot-sub" }, g);
        t2.textContent = opts.emptySub || "in progress…";
        svg.insertBefore(g, defs.nextSibling);   // behind the pieces, so neighbours' tabs sit on top
        continue;
      }
      const p = photos[k++];
      const id = `jp-${uid}-${r}-${c}`;
      el("path", { d }, el("clipPath", { id }, defs));

      // cover the piece's bounding box (cell + tab room), keeping the focus point in view
      const bx = PAD + c * S - PAD, by = PAD + r * S - PAD, B = S + 2 * PAD;
      const ar = (p.w && p.h) ? p.w / p.h : 1;
      const iw = ar >= 1 ? B * ar : B, ih = ar >= 1 ? B : B / ar;
      const [fx, fy] = p.focus || [0.5, 0.5];
      const ix = bx - Math.min(Math.max(iw * fx - B / 2, 0), iw - B);
      const iy = by - Math.min(Math.max(ih * fy - B / 2, 0), ih - B);

      const inner = el("g", { "clip-path": `url(#${id})` }, g);
      el("image", { href: opts.base ? opts.base(p.file) : p.file, x: ix, y: iy, width: iw, height: ih,
        preserveAspectRatio: "none" }, inner);
      el("path", { d, class: "seam" }, g);
      const title = el("title", {}, g); title.textContent = [p.title, p.subtitle].filter(Boolean).join(" · ");
      g.setAttribute("tabindex", "0");
      g.setAttribute("role", "button");
      g.setAttribute("aria-label", title.textContent);

      // scatter, then snap into place
      if (!reduce) {
        const dx = (Math.random() - .5) * 140, dy = (Math.random() - .5) * 120 - 30, rot = (Math.random() - .5) * 40;
        g.style.translate = `${dx}px ${dy}px`; g.style.rotate = `${rot}deg`; g.style.opacity = "0";
        g.style.transitionDelay = `${120 + k * 90}ms`;
        g.addEventListener("transitionend", () => { g.style.transitionDelay = ""; }, { once: true });
      }
      const lift = () => { svg.appendChild(g); opts.onHover && opts.onHover(p); };   // bring to front
      g.addEventListener("mouseenter", lift);
      g.addEventListener("focus", lift);
      g.addEventListener("mouseleave", () => opts.onHover && opts.onHover(null));
      g.addEventListener("click", () => opts.onOpen && opts.onOpen(p));
      g.addEventListener("keydown", ev => { if (ev.key === "Enter" || ev.key === " ") { ev.preventDefault(); opts.onOpen && opts.onOpen(p); } });
    }
    box.innerHTML = "";
    box.appendChild(svg);
    if (!reduce) requestAnimationFrame(() => requestAnimationFrame(() =>
      svg.querySelectorAll(".piece:not(.empty)").forEach(g => { g.style.translate = ""; g.style.rotate = ""; g.style.opacity = ""; })));
    return svg;
  };
})();
