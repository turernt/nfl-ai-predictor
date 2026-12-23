'use client';
// Accueil : le terrain du stade est repeint à chaque match. 100 yards = 100 % de chances.
import { useEffect, useRef, useState } from 'react';
import { Arrow, Helmet } from '@/components/bits';
import { $, $$, calm, fit, inOut, measure, phone, push, setWord, useStage, widthOf } from './stage';

// Coins de la zone de jeu (ligne de but à ligne de but) dans l’image, exportés de la caméra 3D
const CAM = {
  wide: { goal: [[0.208021, 0.445398], [0.791979, 0.445398], [0.909203, 0.845673], [0.090797, 0.845673]], W: 1600, H: 853 },
  tall: { goal: [[0.243062, 0.346891], [0.756938, 0.346891], [1.029273, 0.728388], [-0.029274, 0.728388]], W: 853, H: 1600 },
};
// Projection d’un rectangle w × h sur quatre points de l’image (matrice CSS matrix3d)
function homography(w, h, p) {
  const [[x0, y0], [x1, y1], [x2, y2], [x3, y3]] = p;
  const a1 = x1 - x2, a2 = x3 - x2, a3 = x0 - x1 + x2 - x3, b1 = y1 - y2, b2 = y3 - y2, b3 = y0 - y1 + y2 - y3;
  const k = a1 * b2 - a2 * b1, g = (a3 * b2 - a2 * b3) / k, q = (a1 * b3 - a3 * b1) / k;
  return [(x1 - x0 + g * x1) / w, (y1 - y0 + g * y1) / w, 0, g / w, (x3 - x0 + q * x3) / h, (y3 - y0 + q * y3) / h, 0, q / h, 0, 0, 1, 0, x0, y0, 0, 1];
}
const project = (m, x, y) => { const w = m[3] * x + m[7] * y + 1; return [(m[0] * x + m[4] * y + m[12]) / w, (m[1] * x + m[5] * y + m[13]) / w]; };

function field(root, scope, games, first) {
  const pitch = $('.pitch', root), paint = $('.paint', root), ball = $('.hero-ball', root), zone = $('.paint-home', paint), line = $('.paint-line', paint);
  const [na, nh] = $$('.paint-name', paint), [pa, ph] = $$('.paint-pct', paint);
  measure(games.flatMap((g) => [g.away.up, g.home.up, ...g.duo]));
  let cam, M, cur = first, pos = 50, jobs = [];

  const place = (x, y, lift, spin, dy = 0) => {
    const [bx, by] = project(M, x, y), frame = ((Math.round((pos - cur.pa) * 1.7 + spin) % 24) + 24) % 24;
    ball.style.transform = `translate(${bx.toFixed(1)}px,${(by + dy).toFixed(1)}px)`;
    ball.style.setProperty('--lift', lift.toFixed(3)); ball.style.setProperty('--f', frame);
  };
  function draw(p, lift = 0, spin = 0) {
    pos = p;
    const { W, H } = cam;
    if (cam === CAM.wide) {
      const s = (W * p) / 100, y = H * 0.5, cm = H * 0.415, pad = 34, py = H * 0.887, room = 106, c2 = H * 0.098;
      zone.style.clipPath = `inset(0 0 0 ${s}px)`; line.style.transform = `translateX(${s}px)`;
      setWord(na, pad, y, fit(na.textContent, Math.max(20, s - 2 * pad), cm, 0.6));
      setWord(nh, s + pad, y, fit(nh.textContent, Math.max(20, W - s - 2 * pad), cm, 0.6));
      const box = (w) => Math.min(290, Math.max(30, w - room - 18)), fa = fit(pa.textContent, box(s), c2, 0.8), fh = fit(ph.textContent, box(W - s), c2, 0.8);
      setWord(pa, s - room - widthOf(pa.textContent, fa), py, fa); setWord(ph, s + room, py, fh);
      place(s, py, lift, spin);
    } else {
      // Téléphone : le visiteur vient du bas, l’équipe à domicile défend le haut
      const s = H * (1 - p / 100), pad = 44, wi = W - 2 * pad, band = 78;
      zone.style.clipPath = `inset(0 0 ${(H - s).toFixed(1)}px 0)`; line.style.transform = `translateY(${s}px)`;
      setWord(na, pad, s + band + (H - s - band) / 2 - 20, fit(na.textContent, wi, Math.min(640, Math.max(24, H - s - band - 60)), 0.7));
      setWord(nh, pad, (s - band) / 2 + 10, fit(nh.textContent, wi, Math.min(640, Math.max(24, s - band - 40)), 0.7));
      place(W * 0.5, s, lift, spin, pitch.clientWidth * 0.046);   // posé juste sous la ligne, entre les deux noms
    }
  }
  function layout() {
    const w = pitch.clientWidth, h = pitch.clientHeight; if (!w) return;
    cam = phone.matches ? CAM.tall : CAM.wide;
    root.classList.toggle('side', w < root.clientWidth - 2);
    M = homography(cam.W, cam.H, cam.goal.map(([x, y]) => [x * w, y * h]));
    paint.style.width = `${cam.W}px`; paint.style.height = `${cam.H}px`;
    paint.style.transform = `matrix3d(${M.map((n) => n.toFixed(9)).join(',')})`;
    paint.classList.toggle('tall', cam === CAM.tall);
    draw(pos);
  }
  const texts = (g) => { na.textContent = g.away.up; nh.textContent = g.home.up; [pa.textContent, ph.textContent] = g.duo; zone.style.backgroundColor = g.home.paint; };
  const settle = () => { texts(cur); paint.classList.remove('out'); draw(50); jobs.push(scope.animate(1500, (t) => draw(50 + (cur.pa - 50) * push(t)))); };

  texts(cur); layout(); paint.classList.add('on');
  jobs.push(scope.animate(1, () => {}, settle, 620));
  scope.resize(pitch, layout);
  return {
    show(g) {
      if (g === cur) return;
      jobs.forEach((j) => j.stop()); jobs = [];
      const from = pos; cur = g;
      paint.classList.add('out');
      jobs.push(scope.animate(460, (t) => draw(from + (50 - from) * inOut(t), Math.sin(t * Math.PI), t * 24), settle));
    },
  };
}

export default function Hero({ games, start, children }) {
  const [i, setI] = useState(start), engine = useRef(null), strip = useRef(null), auto = useRef(true), [mine, setMine] = useState(false);
  const g = games[i];
  const ref = useStage((root, scope) => { engine.current = field(root, scope, games, games[start]); }, []);
  useEffect(() => { engine.current?.show(g); }, [g]);

  // Le match choisi reste visible dans la bande, sans toucher au défilement de la page
  useEffect(() => {
    const p = strip.current, b = p?.children[i]; if (!b) return;
    if (p.scrollWidth > p.clientWidth) p.scrollTo({ left: b.offsetLeft - p.clientWidth / 2 + b.offsetWidth / 2, behavior: calm.matches ? 'auto' : 'smooth' });
  }, [i]);
  // Défilement automatique des matchs à venir, arrêté au premier geste
  useEffect(() => {
    const open = games.map((x, k) => (x.final ? -1 : k)).filter((k) => k >= 0), list = open.length ? open : games.map((_, k) => k);
    if (calm.matches || list.length < 2) return undefined;
    const iv = setInterval(() => {
      const root = ref.current;
      if (!auto.current || document.hidden || scrollY > innerHeight * 0.55 || root.matches(':hover') || root.contains(document.activeElement)) return;
      setI((k) => list[(list.indexOf(k) + 1) % list.length]);
    }, 6500);
    return () => clearInterval(iv);
  }, [games, ref]);

  const score = g.final ? g.score : g.projected;
  return (
    <section className="hero" ref={ref}>
      <div className="pitch">
        <picture>
          <source media="(max-width: 760px)" srcSet="/img/stade-m.webp" />
          <img src="/img/stade.webp" srcSet="/img/stade-1600.webp 1600w, /img/stade.webp 2400w" sizes="100vw" alt="" width="2400" height="1500" fetchPriority="high" />
        </picture>
        <div className="paint" role="img" aria-label={`${g.away.nick} ${g.duo[0]}, ${g.home.nick} ${g.duo[1]} de chances de gagner`}>
          <div className="paint-home" />
          <span className="paint-name" /><span className="paint-name" />
          <span className="paint-pct" /><span className="paint-pct" />
          <i className="paint-line" />
        </div>
        <div className="hero-ball"><i /><b /></div>
        <div className="lights" />
      </div>
      <div className="hero-copy">{children}</div>
      <div className="hero-match" aria-live={mine ? 'polite' : 'off'}>
        <div className="hm-score">
          <span><Helmet abbr={g.away.abbr} /><em>{g.duo[0]}</em></span>
          <b>{score.away ?? '—'}<i>–</i>{score.home ?? '—'}</b>
          <span><Helmet abbr={g.home.abbr} cls="flip" /><em>{g.duo[1]}</em></span>
        </div>
        <p>{g.final ? `Score final. ${g.verdict}` : g.live ? 'Match en cours. Score projeté avant le coup d’envoi.' : `Score projeté. ${g.long}.`}</p>
        <a className="btn" href={g.href}>Analyse du match <Arrow /></a>
      </div>
      {games.length > 1 && <div className="picks" role="group" aria-label="Choisir un match" ref={strip} style={{ '--n': games.length, '--n8': Math.min(games.length, 8) }}>
        {games.map((x, k) => (
          <button key={x.id} className="pick" type="button" aria-pressed={k === i}
            onClick={() => { auto.current = false; setMine(true); setI(k); }}>
            <span><Helmet abbr={x.away.abbr} /><Helmet abbr={x.home.abbr} cls="flip" /></span><b><span className="sr">{x.away.nick} contre {x.home.nick}{x.final ? ', terminé' : ''}, </span>{x.tag}</b>
          </button>
        ))}
      </div>}
    </section>
  );
}
