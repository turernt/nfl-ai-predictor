'use client';
import { useEffect, useRef, useState } from 'react';
import { int } from '@/lib/format';

const AVG = 1505;   // note moyenne de la ligue
const rgb = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
const close = (a, b) => { const p = rgb(a), q = rgb(b); return Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]) < 90; };

// Notes Elo des deux équipes depuis le début de la saison ; pointillés si leurs couleurs se ressemblent
export default function EloChart({ away, home, end }) {
  const box = useRef(null), [W, setW] = useState(0);
  useEffect(() => { const ro = new ResizeObserver(([e]) => setW(Math.round(e.contentRect.width))); ro.observe(box.current); return () => ro.disconnect(); }, []);
  const n = Math.min(away.history.length, home.history.length);
  const chart = () => {
    const H = Math.max(260, Math.min(380, W * 0.5)), L = 6, R = 18 + 9.6 * Math.max(8, away.nick.length, home.nick.length), top = 18, low = 34, all = [...away.history, ...home.history, AVG], lo = Math.min(...all) - 12, hi = Math.max(...all) + 12;
    const x = (i) => L + (i / (n - 1)) * (W - L - R), y = (v) => top + (1 - (v - lo) / (hi - lo)) * (H - top - low);
    let ya = y(away.history[n - 1]), yh = y(home.history[n - 1]);
    if (Math.abs(ya - yh) < 40) { const m = (ya + yh) / 2, s = ya <= yh ? -1 : 1; ya = m + s * 20; yh = m - s * 20; }
    const line = (t, dash) => (
      <g key={t.nick}>
        <polyline points={t.history.slice(0, n).map((v, i) => `${x(i).toFixed(1)},${y(v).toFixed(1)}`).join(' ')} fill="none" stroke={t.c} strokeWidth="3" strokeLinejoin="round" strokeDasharray={dash ? '7 5' : undefined} />
        <circle cx={x(n - 1)} cy={y(t.history[n - 1])} r="6" fill={t.c} stroke="#fff" strokeWidth="2" />
      </g>
    );
    const step = W < 520 ? 4 : 2, right = W - R + 14;
    return (
      <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H} role="img" aria-label={`Note Elo : ${away.nick} ${int(away.elo)}, ${home.nick} ${int(home.elo)}`}>
        <line x1={L} x2={W - R} y1={y(AVG)} y2={y(AVG)} stroke="#ffd21a" strokeWidth="4" />
        {line(away, close(away.c, home.c))}{line(home)}
        {away.history.slice(0, n).map((_, i) => i % step === 0 && x(n - 1) - x(i) > 52 && <text key={i} x={x(i)} y={H - 8} className="ax" textAnchor={i ? 'middle' : 'start'}>{i ? `S${i}` : 'Été'}</text>)}
        <text x={x(n - 1)} y={H - 8} className="ax" textAnchor="end">{end}</text>
        <text x={right} y={ya + 1} className="end">{away.nick}</text><text x={right} y={ya + 18} className="ax">{int(away.elo)}</text>
        <text x={right} y={yh + 1} className="end">{home.nick}</text><text x={right} y={yh + 18} className="ax">{int(home.elo)}</text>
      </svg>
    );
  };
  return <div className="elo-box" ref={box}>{W > 0 && n > 1 && chart()}</div>;
}
