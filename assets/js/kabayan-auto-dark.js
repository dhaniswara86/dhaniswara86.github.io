/* Kabayan · pewarnaan otomatis mode gelap untuk halaman alat lama.
   Saat tema gelap aktif, latar terang digelapkan, teks gelap diterangkan, dan garis terang diredupkan.
   Bekerja juga untuk konten yang muncul belakangan (hasil hitung, tabel, dialog). */
(() => {
  "use strict";
  const root = document.documentElement;
  const SKIP = ".site-nav, .mobile-menu, .theme-selector, .kt-theme-row, [data-no-autodark]";
  const SKIP_TAGS = new Set(["IMG", "SVG", "PATH", "VIDEO", "CANVAS", "PICTURE", "SOURCE", "SCRIPT", "STYLE", "LINK", "META", "BR", "HR", "IFRAME", "OPTION"]);
  const PROPS = ["background-color", "background-image", "color", "border-color", "-webkit-text-fill-color"];
  const touched = new Set();
  let observer = null;
  let queue = new Set();
  let scheduled = false;

  function parse(c) {
    const m = /rgba?\(([^)]+)\)/.exec(c || "");
    if (!m) return null;
    const p = m[1].split(/[ ,/]+/).filter(Boolean).map(Number);
    return {r: p[0], g: p[1], b: p[2], a: p.length > 3 ? p[3] : 1};
  }
  function lum({r, g, b}) {
    const f = v => { v /= 255; return v <= .03928 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); };
    return .2126 * f(r) + .7152 * f(g) + .0722 * f(b);
  }
  function hsl({r, g, b}) {
    r /= 255; g /= 255; b /= 255;
    const max = Math.max(r, g, b), min = Math.min(r, g, b), l = (max + min) / 2;
    let h = 0, s = 0;
    if (max !== min) {
      const d = max - min;
      s = l > .5 ? d / (2 - max - min) : d / (max + min);
      h = max === r ? (g - b) / d + (g < b ? 6 : 0) : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
      h *= 60;
    }
    return {h, s, l};
  }
  const css = (h, s, l, a = 1) => `hsla(${h.toFixed(0)}, ${(s * 100).toFixed(0)}%, ${(l * 100).toFixed(0)}%, ${a})`;

  function darkBg(c) {
    const x = hsl(c);
    if (x.s < .12) return x.l > .965 ? `rgba(22, 29, 41, ${c.a})` : `rgba(29, 38, 52, ${c.a})`;
    return css(x.h, Math.min(x.s, .5), .17 + (1 - x.l) * .25, c.a);
  }
  function lightText(c) {
    const x = hsl(c);
    if (x.s < .15) return lum(c) > .12 ? "#b4bfce" : "#e6edf5";
    return css(x.h, Math.min(1, x.s + .1), .76);
  }

  function set(el, prop, value) {
    if (!el.__kd) el.__kd = {};
    if (!(prop in el.__kd)) el.__kd[prop] = [el.style.getPropertyValue(prop), el.style.getPropertyPriority(prop)];
    el.style.setProperty(prop, value, "important");
    touched.add(el);
  }
  function restore(el) {
    if (!el.__kd) return;
    Object.entries(el.__kd).forEach(([prop, [v, p]]) => { if (v) el.style.setProperty(prop, v, p); else el.style.removeProperty(prop); });
    el.__kd = null;
    touched.delete(el);
  }

  function processEl(el) {
    if (!(el instanceof Element) || SKIP_TAGS.has(el.tagName.toUpperCase()) || el.closest(SKIP)) return;
    if (el.closest("svg")) return;
    const cs = getComputedStyle(el);
    const bg = parse(cs.backgroundColor);
    if (bg && bg.a > .04 && lum(bg) > .5) set(el, "background-color", darkBg(bg));
    const bi = cs.backgroundImage;
    if (bi && bi !== "none" && /gradient/.test(bi)) {
      const stops = (bi.match(/rgba?\([^)]+\)/g) || []).map(parse).filter(Boolean);
      if (stops.length && stops.filter(s => s.a > .2).every(s => lum(s) > .45)) {
        set(el, "background-image", "none");
      }
    }
    const fg = parse(cs.color);
    if (fg && fg.a > .1 && lum(fg) < .32) set(el, "color", lightText(fg));
    const fill = parse(cs.webkitTextFillColor);
    if (fill && fill.a > .1 && lum(fill) < .32 && cs.webkitTextFillColor !== cs.color) set(el, "-webkit-text-fill-color", lightText(fill));
    const bc = parse(cs.borderTopColor);
    const hasBorder = ["Top", "Right", "Bottom", "Left"].some(s => parseFloat(cs[`border${s}Width`]) > 0);
    if (hasBorder && bc && bc.a > .05 && lum(bc) > .45) set(el, "border-color", "rgba(58, 71, 91, 1)");
  }

  function processTree(node) {
    if (!(node instanceof Element)) return;
    processEl(node);
    node.querySelectorAll("*").forEach(processEl);
  }

  function flush() {
    scheduled = false;
    if (root.dataset.theme !== "dark") { queue.clear(); return; }
    const items = Array.from(queue);
    queue.clear();
    items.forEach(n => { if (n.isConnected) { if (n.__kdReset) { n.querySelectorAll("*").forEach(restore); restore(n); n.__kdReset = false; } processTree(n); } });
  }
  function enqueue(node, reset) {
    if (!(node instanceof Element)) return;
    if (reset) node.__kdReset = true;
    queue.add(node);
    if (!scheduled) { scheduled = true; requestAnimationFrame(flush); }
  }

  function start() {
    processTree(document.body);
    if (observer) return;
    observer = new MutationObserver(list => {
      list.forEach(m => {
        if (m.type === "childList") m.addedNodes.forEach(n => enqueue(n.nodeType === 3 ? n.parentElement : n, false));
        else if (m.type === "attributes") enqueue(m.target, true);
      });
    });
    observer.observe(document.body, {childList: true, subtree: true, attributes: true, attributeFilter: ["class", "hidden", "open", "aria-selected", "aria-pressed", "data-state"]});
  }
  function stop() {
    if (observer) { observer.disconnect(); observer = null; }
    Array.from(touched).forEach(restore);
  }
  function sync() { root.dataset.theme === "dark" ? start() : stop(); }

  new MutationObserver(sync).observe(root, {attributes: true, attributeFilter: ["data-theme"]});
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", sync); else sync();
  window.addEventListener("load", () => { if (root.dataset.theme === "dark") processTree(document.body); });
})();
