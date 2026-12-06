/* Moo-Moo / Woofle skin for every page: colour-flood page heads (rings, sparkles, letter-rise title, cream dome),
   letter-pop section titles, and a circle-flood page transition in the colour of the page you are going to. */

export const PAGE_C = {
  home: "#f4b6cf", shop: "#82c4ec", promo: "#f4b6cf", checkout: "#f6d867", order: "#a9e5cb", auth: "#d7c6ff",
  account: "#ffcc99", compare: "#82c4ec", about: "#fd855c", privacy: "#f6d867", terms: "#a9e5cb",
};
export const pageColor = () => "#e2372b";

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

export const LOGO = `<svg viewBox="0 0 64 64" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"><path d="M20 15c-7 0-11 8-11 17 0 7 3 11 7 11 3 0 5-4 5-10"/><path d="M44 15c7 0 11 8 11 17 0 7-3 11-7 11-3 0-5-4-5-10"/><path d="M20 15c3-3 7-4 12-4s9 1 12 4c2 4 3 9 2 16-1 10-7 18-14 18s-13-8-14-18c-1-7 0-12 2-16z"/></g><circle cx="26" cy="29" r="2.6" fill="currentColor"/><circle cx="38" cy="29" r="2.6" fill="currentColor"/><path d="M28.5 36.5c0-2 7-2 7 0 0 2-2 3.5-3.5 3.5s-3.5-1.5-3.5-3.5z" fill="currentColor"/></svg>`;

/* page heads: calm cream band, red condensed title whose letters rise */
export function floodify(app, r) {
  const hosts = [...app.querySelectorAll(HOSTS)];
  if (hosts[0]) {
    const h = hosts[0];
    h.classList.add("fh");
    h.querySelectorAll("[data-hero]").forEach((w) => { w.removeAttribute("data-hero"); w.classList.add("fh-w"); splitLetters(w); });
  }
  app.querySelectorAll(".h2").forEach((t) => { if (!t.closest(".fh")) splitLetters(t, "pl"); });
  return hosts.length > 0;
}

export function floodAnim(app, { gsap, ScrollTrigger, reduce }) {
  if (reduce) return;
  const h = app.querySelector(".fh");
  if (h) { const ls = h.querySelectorAll(".fl"); if (ls.length) gsap.set(ls, { yPercent: 110 }); }
  app.querySelectorAll(".h2").forEach((t) => {
    const ls = t.querySelectorAll(".pl"); if (!ls.length) return;
    gsap.set(ls, { yPercent: 110 });
    ScrollTrigger.create({ trigger: t, start: "top 94%", once: true,
      onEnter: () => gsap.to(ls, { yPercent: 0, duration: 0.9, ease: "power4.out", stagger: 0.02, clearProps: "transform" }) });
  });
}
export function floodIn(app, gsap, delay = 0) {
  const h = app.querySelector(".fh"); if (!h) return;
  const ls = h.querySelectorAll(".fl");
  if (ls.length) gsap.to(ls, { yPercent: 0, duration: 1, ease: "power4.out", stagger: Math.min(0.035, 0.8 / ls.length), delay, clearProps: "transform" });
}

/* page change: a red sheet with the logo slides up over the page, the page swaps, the sheet slides off the top */
export function wipeIn(el, color, gsap) {
  el.innerHTML = `<div class="wipe__p"><span class="wipe__m">${LOGO}</span></div>`;
  const pn = el.firstChild;
  gsap.set(el, { visibility: "visible" });
  gsap.fromTo(pn.firstChild, { y: 40, opacity: 0 }, { y: 0, opacity: 1, duration: 0.4, delay: 0.25, ease: "power3.out" });
  return gsap.fromTo(pn, { yPercent: 100 }, { yPercent: 0, duration: 0.55, ease: "power3.inOut" });
}
export function wipeOut(el, gsap) {
  const pn = el.firstChild;
  return gsap.to(pn, { yPercent: -100, duration: 0.6, ease: "power3.inOut", delay: 0.05 }).then(() => gsap.set(el, { visibility: "hidden" }));
}
