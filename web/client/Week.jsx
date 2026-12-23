'use client';
// Matchs de la semaine : filtre par jour, tri, détail à déplier, et couloirs où chaque équipe pousse jusqu’à sa probabilité
import { useLayoutEffect, useRef, useState } from 'react';
import { $, $$, calm, fit, measure, phone, push, setWord, small, tight, useStage } from './stage';

function draw(l, p) {
  const { el, names: [na, nh] } = l, W = el.clientWidth, H = el.clientHeight; if (!W) return;
  l.at = p;
  const seam = (W * p) / 100, low = tight.matches, sm = phone.matches, gap = sm ? 8 : low ? 12 : 16, ball = sm ? 15 : 25, side = low ? 0 : 66;
  const cap = H * (low ? 0.4 : 0.56), cy = low ? H * 0.39 : H / 2, room = gap * 1.5 + side + ball;
  l.home.style.clipPath = `inset(0 0 0 ${seam.toFixed(2)}px)`;
  setWord(na, gap + side, cy, fit(na.textContent, Math.max(12, seam - room), cap, 0.78, 1.26));
  setWord(nh, seam + ball + gap / 2, cy, fit(nh.textContent, Math.max(12, W - seam - room), cap, 0.78, 1.26));
  l.ball.style.transform = `translateX(${(seam - W / 2).toFixed(2)}px)`;
}
function lanes(root, { resize, seen, animate }) {
  const map = new Map($$('.lane', root).map((el) => [el, { el, p: Number(el.dataset.p), at: 50, names: $$('.lane-name', el), home: $('.lane-home', el), ball: $('.ball', el) }]));
  const all = [...map.values()], label = (l) => l.names.forEach((n) => { n.textContent = small.matches ? n.dataset.short : n.dataset.long; });
  measure(all.flatMap((l) => l.names.flatMap((n) => [n.dataset.short, n.dataset.long])));
  all.forEach((l) => { label(l); draw(l, calm.matches ? l.p : 50); l.el.classList.add('set'); });
  resize([...map.keys()], (el) => { const l = map.get(el); label(l); draw(l, l.at); });
  if (calm.matches) return;
  seen([...map.keys()], (el, k) => {
    const l = map.get(el);
    el.classList.add('spin');
    animate(1250, (t) => draw(l, 50 + (l.p - 50) * push(t)), () => el.classList.remove('spin'), 70 * k);
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.35 });
}

// Une ligne de match, et son détail à déplier
export function Fold({ id, row, children }) {
  const [open, setOpen] = useState(false);
  return (
    <article className={`duel ${open ? 'open' : ''}`}>
      <button className="duel-row" type="button" aria-expanded={open} aria-controls={id} onClick={() => setOpen(!open)}>{row}</button>
      <div className="fold" id={id}><div className="fold-in">{children}</div></div>
    </article>
  );
}

export default function Week({ items, doneTitle, scale }) {
  const [day, setDay] = useState('Tous'), [sort, setSort] = useState('time'), before = useRef(null);
  const ref = useStage(lanes, []);
  const days = [...new Set(items.map((x) => x.day))], order = [...items].sort((a, b) => (sort === 'time' ? (a.ts ?? 9e15) - (b.ts ?? 9e15) : b.edge - a.edge));
  const rows = () => $$('[data-id]', ref.current).filter((el) => !el.hidden);
  const change = (set) => (v) => { before.current = new Map(rows().map((el) => [el.dataset.id, el.getBoundingClientRect().top])); set(v); };
  const pickDay = change(setDay), pickSort = change(setSort);

  // Les lignes glissent de leur ancienne place à la nouvelle
  useLayoutEffect(() => {
    const from = before.current; before.current = null;
    if (!from || calm.matches) return;
    rows().forEach((el) => {
      const old = from.get(el.dataset.id), now = el.getBoundingClientRect().top;
      if (old == null) el.animate([{ opacity: 0, transform: 'translateY(14px)' }, { opacity: 1, transform: 'none' }], { duration: 320, easing: 'cubic-bezier(.22,1,.36,1)' });
      else if (old !== now) el.animate([{ transform: `translateY(${old - now}px)` }, { transform: 'none' }], { duration: 480, easing: 'cubic-bezier(.76,0,.24,1)' });
    });
  });

  const shown = (x) => day === 'Tous' || x.day === day;
  const list = (done) => order.filter((x) => x.done === done).map((x) => <div key={x.id} data-id={x.id} hidden={!shown(x)}>{x.node}</div>);
  const open = items.some((x) => !x.done), over = items.some((x) => x.done);
  return (
    <>
      {items.length > 1 && (
        <div className="tools">
          <div className="tabs" role="group" aria-label="Jour">
            {['Tous', ...days].map((d) => (
              <button key={d} type="button" aria-pressed={d === day} onClick={() => pickDay(d)}>{d} <span>{d === 'Tous' ? items.length : items.filter((x) => x.day === d).length}</span></button>
            ))}
          </div>
          <div className="tabs sort" role="group" aria-label="Trier">
            <button type="button" aria-pressed={sort === 'time'} onClick={() => pickSort('time')}>Par horaire</button>
            <button type="button" aria-pressed={sort === 'edge'} onClick={() => pickSort('edge')}>Par probabilité</button>
          </div>
        </div>
      )}
      <div ref={ref}>
        {open && <>{scale}<div className="duels">{list(false)}</div></>}
        {over && <><h3 className="display sub over" hidden={!items.some((x) => x.done && shown(x))}>{doneTitle}</h3>{!open && scale}<div className="duels">{list(true)}</div></>}
      </div>
    </>
  );
}
