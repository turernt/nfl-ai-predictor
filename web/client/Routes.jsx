'use client';
// Tableau du coach : tracés des receveurs et du coureur, en % du tableau, dessinés à sa taille réelle
import { useEffect, useRef, useState } from 'react';

const PATHS = {
  WR1: [[10, 31], [10, 15], [20, 5]], WR3: [[25, 42], [25, 17], [45, 17]], TE1: [[70, 31], [70, 15], [59, 5]],
  WR2: [[89, 31], [89, 5]], RB1: [[37, 80], [9.5, 70], [9.5, 55]],
};
const txt = (list, sep) => list.map((q) => q.map((n) => n.toFixed(1)).join(sep));

export default function Routes({ players }) {
  const ref = useRef(null), [s, setS] = useState(null);
  useEffect(() => {
    const ro = new ResizeObserver(([e]) => setS([e.target.clientWidth, e.target.clientHeight]));
    ro.observe(ref.current.parentElement);
    return () => ro.disconnect();
  }, []);
  return (
    <svg ref={ref} aria-hidden="true" viewBox={s ? `0 0 ${s[0]} ${s[1]}` : undefined}>
      {s && players.filter((k) => PATHS[k]).map((k, i) => {
        const p = PATHS[k].map(([x, y]) => [(x * s[0]) / 100, (y * s[1]) / 100]), [a, z] = p.slice(-2), g = Math.atan2(z[1] - a[1], z[0] - a[0]);
        const tip = [[0, 5], [2.5, 13], [-2.5, 13]].map(([d, r]) => [z[0] + Math.cos(g + d) * r, z[1] + Math.sin(g + d) * r]);
        return <g key={k} style={{ '--i': i }}><path pathLength="1" d={`M${txt(p, ' ').join('L')}`} /><polygon points={txt(tip, ',').join(' ')} /></g>;
      })}
    </svg>
  );
}
