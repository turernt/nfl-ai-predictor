'use client';
// Les 32 équipes posées sur le terrain selon leur force, sans se recouvrir
import { useEffect, useRef, useState } from 'react';
import { signed } from '@/lib/format';
import { phone } from './stage';

export default function Swarm({ teams, label }) {
  const box = useRef(null), [f, setF] = useState(null);
  useEffect(() => {
    const layout = () => {
      const W = box.current?.clientWidth, tall = phone.matches, S = tall ? 40 : Math.max(44, Math.min(64, W / 24)); if (!W) return;
      const all = teams.map((t) => t.power), lo = Math.min(-9.4, Math.min(...all) - 1.1), hi = Math.max(7.4, Math.max(...all) + 0.8);
      const L = tall ? 760 : W, X = (v) => (tall ? L - 34 - ((v - lo) / (hi - lo)) * (L - 68) : ((v - lo) / (hi - lo)) * L), placed = [];
      teams.forEach((t) => {
        const m = X(t.power), step = S * 0.94; let off = 0;
        for (let k = 0; k < 40; k++) { off = Math.ceil(k / 2) * step * (k % 2 ? 1 : -1) * 0.5; if (placed.every((q) => Math.hypot((q.m - m) * (tall ? 1.05 : 1), q.off - off) > S * 0.9)) break; }
        placed.push({ t, m, off });
      });
      const cross = tall ? W : Math.max(280, (Math.max(...placed.map((q) => Math.abs(q.off))) + S) * 2 + 70), mid = tall ? W / 2 + 34 : cross / 2 + 8;
      const ticks = []; for (let v = Math.ceil((lo + 1) / 2) * 2; v < hi - 1; v += 2) ticks.push({ v, x: X(v) });
      setF({ tall, S, h: tall ? L : cross, ticks, zero: X(0), dots: placed.map((q) => ({ ...q, x: tall ? mid + q.off : q.m, y: tall ? q.m : mid + q.off })) });
    };
    const ro = new ResizeObserver(layout); ro.observe(box.current);
    return () => ro.disconnect();
  }, [teams]);
  return (
    <div className="swarm" ref={box} data-go="0.25" role="group" aria-label={label} style={f ? { height: f.h } : undefined}>
      {f?.ticks.map(({ v, x }) => <i key={v} className={`tick ${v ? '' : 'zero'}`} style={{ [f.tall ? 'top' : 'left']: x }}><span>{v ? signed(v, 0) : f.tall ? 'Moyenne' : 'Équipe moyenne'}</span></i>)}
      {f?.dots.map(({ t, m, x, y }, i) => (
        <a key={t.abbr} className="dot" href={`/equipe/${t.abbr}`} aria-label={`${t.nick}, ${signed(t.power)} points`}
          style={{ width: f.S, left: x, top: y, '--dx': `${f.tall ? 0 : f.zero - m}px`, '--dy': `${f.tall ? f.zero - m : 0}px`, '--i': i }}>
          <img src={`/img/casques/${t.abbr}.webp`} alt="" width="240" height="215" className={t.power < 0 ? 'flip' : undefined} /><span>{t.nick} <b>{signed(t.power)}</b></span>
        </a>
      ))}
    </div>
  );
}
