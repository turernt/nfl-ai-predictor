'use client';
// Page de match : terrain à plat, en-buts aux couleurs des équipes, territoires proportionnels aux chances
import { Helmet } from '@/components/bits';
import { $, $$, calm, fit, measure, phone, push, setWord, useStage, widthOf } from './stage';

export default function MatchField({ away, home, pa, duo }) {
  const ref = useStage((el, { resize, animate }) => {
    const zone = $('.mf-home', el), line = $('.mf-line', el), ball = $('.ball', el), [na, nh] = $$('.mf-name', el), [ca, ch] = $$('.mf-pct', el);
    measure([away.up, home.up, away.abbr, home.abbr, ...duo]);
    let at = calm.matches ? pa : 50;
    const draw = (p) => {
      const W = el.clientWidth, H = el.clientHeight, sm = phone.matches; if (!W) return;
      at = p; na.textContent = sm ? away.abbr : away.up; nh.textContent = sm ? home.abbr : home.up;
      const s = (W * p) / 100, pad = sm ? 8 : W * 0.016, y = H * 0.5, cap = H * (sm ? 0.38 : 0.425), low = H * 0.885, room = sm ? 25 : W * 0.058;
      zone.style.clipPath = `inset(0 0 0 ${s}px)`; line.style.transform = `translateX(${s}px)`;
      setWord(na, pad, y, fit(na.textContent, Math.max(16, s - 2 * pad), cap, 0.62));
      setWord(nh, s + pad, y, fit(nh.textContent, Math.max(16, W - s - 2 * pad), cap, 0.62));
      const box = (w) => Math.min(W * 0.16, Math.max(20, w - room - pad)), c2 = H * (sm ? 0.1 : 0.095), fa = fit(duo[0], box(s), c2, 0.7), fh = fit(duo[1], box(W - s), c2, 0.7);
      setWord(ca, s - room - widthOf(duo[0], fa), low, fa); setWord(ch, s + room, low, fh);
      ball.style.transform = `translate(${s}px,${low}px)`;
    };
    draw(at); el.classList.add('set');
    resize(el, () => draw(at));
    if (calm.matches) return;
    ball.classList.add('go');
    animate(1500, (t) => draw(50 + (pa - 50) * push(t)), () => ball.classList.remove('go'), 480);
  }, []);
  return (
    <div className="mfield">
      <a className="ez" style={{ '--c': away.paint }} href={`/equipe/${away.abbr}`} aria-label={`Page des ${away.nick}`}><Helmet abbr={away.abbr} /></a>
      <div className="mf-play" ref={ref} role="img" aria-label={`${away.nick} ${duo[0]}, ${home.nick} ${duo[1]} de chances de gagner`}>
        <div className="mf-home" style={{ backgroundColor: home.paint }} />
        <span className="mf-name" /><span className="mf-name" /><span className="mf-pct">{duo[0]}</span><span className="mf-pct">{duo[1]}</span>
        <i className="mf-line" /><i className="ball" />
      </div>
      <a className="ez" style={{ '--c': home.paint }} href={`/equipe/${home.abbr}`} aria-label={`Page des ${home.nick}`}><Helmet abbr={home.abbr} cls="flip" /></a>
    </div>
  );
}
