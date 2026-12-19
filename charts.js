/* Small SVG bar charts drawn from numbers in projects.js. No libraries.
   { title, unit, series?: [names], bars: [{ label, values: [n, ...], text?: [..] }], note }
   One series: the first bar carries the colour, the rest are the comparison.
   Two series: blue and amber, with a legend (checked for colour-blind readers). */
window.drawChart = function (host, c) {
  "use strict";
  const NS = "http://www.w3.org/2000/svg", COL = ["#3d7dff", "#c98a10"], MUTE = "#5c668f";
  const el = (t, a, txt) => { const e = document.createElementNS(NS, t); for (const k in a) e.setAttribute(k, a[k]); if (txt != null) e.textContent = txt; return e; };
  const many = c.series && c.series.length > 1;
  const W = 640, H = 400, top = many ? 88 : 64, bottom = 344, left = 24, right = W - 24;
  const max = Math.max(...c.bars.flatMap((b) => b.values));
  const say = (b, i) => (b.text && b.text[i]) || `${b.values[i]}${c.unit ? " " + c.unit : ""}`;
  const svg = el("svg", { viewBox: `0 0 ${W} ${H}`, role: "img", "aria-label": `${c.title}. ${c.bars.map((b) => `${b.label}: ${b.values.map((v, i) => (many ? c.series[i] + " " : "") + say(b, i)).join(", ")}`).join("; ")}` });
  svg.append(el("text", { x: left, y: 34, class: "c-title" }, c.title));
  if (many) {
    let x = left;
    c.series.forEach((s, i) => { svg.append(el("rect", { x, y: 52, width: 12, height: 12, rx: 3, fill: COL[i] }), el("text", { x: x + 19, y: 62.5, class: "c-label" }, s)); x += 44 + s.length * 8.4; });
  }
  svg.append(el("line", { x1: left, x2: right, y1: bottom, y2: bottom, class: "c-axis" }));
  const slot = (right - left) / c.bars.length;
  const tip = document.createElement("div"); tip.className = "c-tip"; tip.hidden = true;
  c.bars.forEach((b, i) => {
    const n = b.values.length, bw = Math.min(n > 1 ? 58 : 92, (slot * 0.66) / n), x0 = left + slot * (i + 0.5) - (bw * n + 2 * (n - 1)) / 2;
    b.values.forEach((v, j) => {
      const h = Math.max(3, ((bottom - top - 24) * v) / max), x = x0 + j * (bw + 2), y = bottom - h, r = Math.min(4, h / 2);
      const fill = many ? COL[j] : b.muted ? MUTE : COL[0];
      const bar = el("path", { d: `M${x} ${bottom}V${y + r}Q${x} ${y} ${x + r} ${y}H${x + bw - r}Q${x + bw} ${y} ${x + bw} ${y + r}V${bottom}Z`, fill, class: "c-bar" });
      svg.append(bar, el("text", { x: x + bw / 2, y: y - 9, class: many ? "c-val small" : "c-val", "text-anchor": "middle" }, say(b, j)));
      const hit = el("rect", { x: x - 4, y: top - 10, width: bw + 8, height: bottom - top + 10, fill: "transparent" });
      const show = () => { tip.textContent = `${b.label}${many ? ", " + c.series[j].toLowerCase() : ""}: ${say(b, j)}`; tip.hidden = false; bar.classList.add("on"); };
      const hide = () => { tip.hidden = true; bar.classList.remove("on"); };
      hit.addEventListener("pointerenter", show); hit.addEventListener("pointerleave", hide);
      hit.addEventListener("pointermove", (e) => { const q = host.getBoundingClientRect(); tip.style.left = Math.min(q.width - 90, Math.max(90, e.clientX - q.left)) + "px"; tip.style.top = e.clientY - q.top - 14 + "px"; });
      svg.append(hit);
    });
    svg.append(el("text", { x: left + slot * (i + 0.5), y: bottom + 26, class: "c-label", "text-anchor": "middle" }, b.label));
  });
  host.append(svg, tip);
};
