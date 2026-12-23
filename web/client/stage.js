'use client';
// Outils communs aux composants animés : horloge partagée, texte qui s’étire, nettoyage
import { useEffect, useRef } from 'react';

export const $ = (s, r = document) => r.querySelector(s);
export const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const media = (q) => (typeof matchMedia === 'undefined' ? { matches: false } : matchMedia(q));
export const calm = media('(prefers-reduced-motion: reduce)');
export const phone = media('(max-width: 760px)');
export const small = media('(max-width: 1000px)');   // noms abrégés dans les couloirs
export const tight = media('(max-width: 1180px)');   // probabilité sous le nom plutôt qu’à côté

/* ---------- Polices : le texte ne se mesure qu’une fois Anybody chargée ---------- */
let fonts;
const fontsReady = () => (fonts ||= Promise.race([
  document.fonts?.load(`900 100px ${getComputedStyle(document.documentElement).getPropertyValue('--any')}`, 'ABC') ?? null,
  new Promise((ok) => setTimeout(ok, 2500)),
]).catch(() => {}));

// Monte une scène animée dans un élément ; init(element, scope) reçoit de quoi tout démonter en quittant la page
export function useStage(init, deps = []) {
  const ref = useRef(null);
  useEffect(() => {
    let gone = false; const ends = [];
    const scope = {
      later: (fn) => ends.push(fn),
      on: (el, type, fn, o) => { el.addEventListener(type, fn, o); ends.push(() => el.removeEventListener(type, fn, o)); },
      // rappel à chaque changement de taille (affichage d’un élément masqué compris)
      resize: (els, fn) => { const ro = new ResizeObserver((list) => list.forEach((e) => fn(e.target))); [els].flat().forEach((el) => ro.observe(el)); ends.push(() => ro.disconnect()); },
      // premier passage à l’écran de chaque élément
      seen: (els, fn, o) => {
        const io = new IntersectionObserver((list) => { let k = 0; list.forEach((e) => { if (e.isIntersecting) { io.unobserve(e.target); fn(e.target, k++); } }); }, o);
        [els].flat().forEach((el) => io.observe(el)); ends.push(() => io.disconnect());
      },
      animate: (...a) => { const job = animate(...a); ends.push(job.stop); return job; },
    };
    fontsReady().then(() => { if (!gone && ref.current) init(ref.current, scope); });
    return () => { gone = true; ends.forEach((fn) => fn()); };
  }, deps); // eslint-disable-line react-hooks/exhaustive-deps
  return ref;
}

/* ---------- Horloge d’animation partagée ---------- */
const running = new Set();
let raf = 0;
function tick(now) {
  running.forEach((a) => {
    const t = Math.min(1, (now - a.t0) / a.ms);
    if (t >= 0) a.fn(t);
    if (t >= 1) { running.delete(a); a.end?.(); }
  });
  raf = running.size ? requestAnimationFrame(tick) : 0;
}
export function animate(ms, fn, end, delay = 0) {
  if (calm.matches || document.hidden) { fn(1); end?.(); return { stop() {} }; }
  const a = { t0: performance.now() + delay, ms, fn, end };
  running.add(a); raf ||= requestAnimationFrame(tick);
  return { stop() { running.delete(a); } };
}
export const inOut = (t) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2);
// La poussée : les deux lignes se tiennent un instant, puis le favori avance
export const push = (t) => inOut(Math.max(0, (t - 0.16) / 0.84)) + Math.sin(t * Math.PI * 7) * 0.05 * (1 - t) ** 2;

/* ---------- Texte qui s’étire : la largeur du nom suit les yards gagnés ---------- */
// Métriques d’Anybody : capitale 0,675 em ; centre des capitales à 0,44 em du haut (interligne 1)
const CAP = 0.675, MID = 0.44;
const STOPS = [[50, 780], [75, 880], [100, 900], [150, 900]];   // largeur, graisse
const widths = new Map();
export function measure(words) {
  const todo = [...new Set(words)].filter((w) => w && !widths.has(w));
  if (!todo.length) return;
  const box = document.createElement('div');
  box.className = 'ruler';
  todo.forEach((w) => STOPS.forEach(([a, b]) => {
    const s = document.createElement('span');
    s.textContent = w; s.style.fontVariationSettings = `'wdth' ${a},'wght' ${b}`; box.append(s);
  }));
  document.body.append(box);
  todo.forEach((w, i) => widths.set(w, STOPS.map((_, k) => box.children[i * STOPS.length + k].getBoundingClientRect().width / 100)));
  box.remove();
}
export function fit(word, W, capMax, sxMin = 0.78, grow = 1) {
  const w = widths.get(word) || [0.5, 0.6, 0.7, 0.9];
  let fs = capMax / CAP, sx = 1, ls = 0, wd, wg;
  // Nom court sur un grand territoire : les lettres montent avant de s’écarter
  if (grow > 1 && W / fs > w[3] * 1.1) fs = Math.min((capMax * grow) / CAP, W / (w[3] * 1.1));
  const need = W / fs;
  if (need <= w[0]) {
    [wd, wg] = STOPS[0]; sx = need / w[0];
    if (sx < sxMin) { sx = sxMin; fs = W / (w[0] * sxMin); }
  } else if (need >= w[3]) {
    [wd, wg] = STOPS[3]; sx = Math.min(1.22, need / w[3]);
    ls = Math.max(0, Math.min(0.17, (need / sx - w[3]) / word.length));
  } else {
    const k = need < w[1] ? 0 : need < w[2] ? 1 : 2, t = (need - w[k]) / (w[k + 1] - w[k]);
    wd = STOPS[k][0] + t * (STOPS[k + 1][0] - STOPS[k][0]); wg = STOPS[k][1] + t * (STOPS[k + 1][1] - STOPS[k][1]);
  }
  return { fs, wd, wg, sx, ls };
}
export const widthOf = (word, f) => {
  const w = widths.get(word); if (!w) return 0;
  const k = f.wd <= 75 ? 0 : f.wd <= 100 ? 1 : 2, t = (f.wd - STOPS[k][0]) / (STOPS[k + 1][0] - STOPS[k][0]);
  return (w[k] + t * (w[k + 1] - w[k])) * f.fs * f.sx;
};
const style = (el, f) => {
  el.style.fontSize = `${f.fs.toFixed(2)}px`;
  el.style.fontVariationSettings = `'wdth' ${f.wd.toFixed(1)},'wght' ${f.wg.toFixed(0)}`;
  el.style.letterSpacing = f.ls ? `${f.ls.toFixed(3)}em` : '0';
};
// Pose un mot dans une surface : bord gauche en x, centre des capitales en cy
export function setWord(el, x, cy, f) {
  style(el, f);
  el.style.transform = `translate(${x.toFixed(2)}px,${(cy - f.fs * MID).toFixed(2)}px) scaleX(${f.sx.toFixed(4)})`;
}
// Étire un mot dans le fil de la page (nom d’équipe, pied de page)
export function setLine(el, f) { style(el, f); el.style.transform = `scaleX(${f.sx.toFixed(4)})`; }
