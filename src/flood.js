/* Moo-Moo / Woofle skin for every page: colour-flood page heads (rings, sparkles, letter-rise title, cream dome),
   letter-pop section titles, and a circle-flood page transition in the colour of the page you are going to. */

export const PAGE_C = {
  home: "#f4b6cf", shop: "#82c4ec", promo: "#f4b6cf", checkout: "#f6d867", order: "#a9e5cb", auth: "#d7c6ff",
  account: "#ffcc99", compare: "#82c4ec", about: "#fd855c", privacy: "#f6d867", terms: "#a9e5cb",
};
export const pageColor = (r) => (r && r.name === "product" && r.p ? r.p.c : PAGE_C[r && r.name] || "#f4b6cf");

const HOSTS = ".shophero, .promohero, .pagehead, .about__hero, .legal__head, .cmp > .head, .ghero, .prof";
const PAW = `<svg viewBox="0 0 100 100"><g fill="currentColor"><ellipse cx="50" cy="64" rx="19" ry="15"/><ellipse cx="23" cy="43" rx="8" ry="10.5"/><ellipse cx="39" cy="27" rx="8" ry="11"/><ellipse cx="61" cy="27" rx="8" ry="11"/><ellipse cx="77" cy="43" rx="8" ry="10.5"/></g></svg>`;
const BUB = `<svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="17" fill="none" stroke="currentColor" stroke-width="2.6"/></svg>`;
const STAR = `<svg viewBox="0 0 40 40"><path d="M20 3l4.6 11.6L37 20l-12.4 5.4L20 37l-4.6-11.6L3 20l12.4-5.4z" fill="currentColor"/></svg>`;
const SPOTS = [[6, 22], [14, 70], [26, 12], [44, 82], [58, 16], [72, 74], [86, 26], [93, 62], [36, 46], [80, 48]];

/* split the text of an element into grapheme spans (Thai vowels and tone marks stay with their letter) */
const seg = typeof Intl !== "undefined" && Intl.Segmenter ? new Intl.Segmenter("th", { granularity: "grapheme" }) : null;
export function splitLetters(el, cls = "fl") {
  if (!el || el.dataset.split) return [];
  el.dataset.split = "1";
  if (!el.hasAttribute("aria-label")) el.setAttribute("aria-label", el.textContent.replace(/\s+/g, " ").trim());
  const walk = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
  const nodes = []; while (walk.nextNode()) nodes.push(walk.currentNode);
  const out = [];
  nodes.forEach((n) => {
    if (!n.nodeValue.trim()) return;
    const f = document.createDocumentFragment();
    // keep words together so lines only break between words
    n.nodeValue.split(/(\s+)/).forEach((w) => {
      if (!w) return;
      if (/^\s+$/.test(w)) { f.appendChild(document.createTextNode(w)); return; }
      const word = document.createElement("span"); word.className = "flw"; word.setAttribute("aria-hidden", "true");
      (seg ? [...seg.segment(w)].map((s) => s.segment) : [...w]).forEach((g) => {
        const s = document.createElement("span"); s.className = cls; s.textContent = g; word.appendChild(s); out.push(s);
      });
      f.appendChild(word);
    });
    n.parentNode.replaceChild(f, n);
  });
  return out;
}

/* turn each page head into a colour flood */
export function floodify(app, r) {
  const c = pageColor(r);
  const hosts = [...app.querySelectorAll(HOSTS)];
  hosts.forEach((h, k) => {
    if (k) return; // only the first head on a page floods
    h.classList.add("fh");
    h.style.setProperty("--fh", c);
    const deco = document.createElement("div");
    deco.className = "fh__deco"; deco.setAttribute("aria-hidden", "true");
    deco.innerHTML = `<svg class="fh__rings" viewBox="0 0 1000 1000"><g fill="none" stroke="currentColor" stroke-width="2"><circle cx="500" cy="500" r="220"/><circle cx="500" cy="500" r="330"/><circle cx="500" cy="500" r="440" stroke-dasharray="4 14"/></g></svg>`
      + SPOTS.map(([x, y], i) => `<i class="fh__sp" style="left:${x}%;top:${y}%;--s:${0.7 + (i % 3) * 0.25}">${[PAW, BUB, STAR][i % 3]}</i>`).join("");
    h.prepend(deco);
    const dome = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    dome.setAttribute("class", "fh__dome"); dome.setAttribute("viewBox", "0 0 100 10"); dome.setAttribute("preserveAspectRatio", "none"); dome.setAttribute("aria-hidden", "true");
    dome.innerHTML = `<path d="M0 10.5 C 20 0, 80 0, 100 10.5 Z"/>`;
    h.appendChild(dome);
    // big title: letters rise one by one instead of whole words
    h.querySelectorAll("[data-hero]").forEach((w) => { w.removeAttribute("data-hero"); w.classList.add("fh-w"); splitLetters(w); });
  });
  // section titles pop letter by letter when they scroll in
  app.querySelectorAll(".h2").forEach((t) => { if (!t.closest(".fh, .wf")) splitLetters(t, "pl"); });
  return hosts.length > 0;
}

/* animations: called inside the page's gsap context */
export function floodAnim(app, { gsap, ScrollTrigger, reduce }) {
  const h = app.querySelector(".fh");
  if (h && !reduce) {
    const ls = h.querySelectorAll(".fl");
    if (ls.length) gsap.set(ls, { yPercent: 115, rotation: 8 });
    gsap.set(h.querySelectorAll(".fh__sp"), { scale: 0 });
    const dome = h.querySelector(".fh__dome");
    gsap.fromTo(dome, { scaleY: 0 }, { scaleY: 1, ease: "none", scrollTrigger: { trigger: h, start: "top top", end: "bottom top", scrub: true } });
    gsap.to(h.querySelector(".fh__rings"), { rotation: 25, ease: "none", scrollTrigger: { trigger: h, start: "top top", end: "bottom top", scrub: true } });
  }
  if (reduce) return;
  app.querySelectorAll(".h2").forEach((t) => {
    const ls = t.querySelectorAll(".pl"); if (!ls.length) return;
    gsap.set(ls, { yPercent: 110, opacity: 0 });
    ScrollTrigger.create({ trigger: t, start: "top 94%", once: true,
      onEnter: () => gsap.to(ls, { yPercent: 0, opacity: 1, duration: 0.7, ease: "elastic.out(1, 0.55)", stagger: 0.025, clearProps: "transform,opacity" }) });
  });
}
export function floodIn(app, gsap, delay = 0) {
  const h = app.querySelector(".fh"); if (!h) return;
  const ls = h.querySelectorAll(".fl");
  if (ls.length) gsap.to(ls, { yPercent: 0, rotation: 0, duration: 0.9, ease: "elastic.out(1, 0.5)", stagger: Math.min(0.04, 0.9 / Math.max(ls.length, 1)), delay, clearProps: "transform" });
  gsap.to(h.querySelectorAll(".fh__sp"), { scale: (i, el) => +getComputedStyle(el).getPropertyValue("--s") || 1, duration: 1.2, ease: "elastic.out(0.9, 0.4)", stagger: { each: 0.05, from: "random" }, delay: delay + 0.3 });
}

/* page change: circles flood the screen in the next page's colour, the page swaps underneath, then they shrink away */
const PTS = [[.5, 1.05, 1.15], [.12, 1, .6], [.88, 1.02, .62], [.3, .75, .5], [.72, .78, .52], [.04, .55, .45], [.96, .5, .45], [.5, .45, .95], [.22, .22, .55], [.8, .2, .6], [.5, -.05, .75]];
export function wipeIn(el, color, gsap) {
  const D = Math.hypot(innerWidth, innerHeight);
  el.innerHTML = PTS.map(([x, y, k], i) => `<i style="left:${x * 100}%;top:${y * 100}%;width:${D * k}px;height:${D * k}px;background:${i % 4 === 3 ? "#fff6e9" : color}"></i>`).join("");
  const cs = el.querySelectorAll("i");
  gsap.set(el, { visibility: "visible" });
  gsap.set(cs, { scale: 0 });
  return gsap.to(cs, { scale: 1, duration: 0.42, ease: "power3.in", stagger: 0.022 }).then(() => cs);
}
export function wipeOut(el, gsap) {
  const cs = el.querySelectorAll("i");
  return gsap.to(cs, { scale: 0, duration: 0.5, ease: "power3.inOut", stagger: { each: 0.018, from: "end" } }).then(() => gsap.set(el, { visibility: "hidden" }));
}
