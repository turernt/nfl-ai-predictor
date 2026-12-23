'use client';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { NB, dateFr } from '@/lib/format';

const LINKS = [['/', 'Matchs', /^\/(match\/|$)/], ['/pronostics', 'Pronostics', /^\/pronostics/], ['/saison', 'Playoffs', /^\/(saison|equipe)/], ['/bilan', 'Bilan', /^\/(bilan|archives)/]];

// Compte à rebours jusqu’au prochain coup d’envoi
function Clock({ kickoffs }) {
  const [now, setNow] = useState(null);
  useEffect(() => { const go = () => setNow(Date.now()); go(); const iv = setInterval(go, 20000); return () => clearInterval(iv); }, []);
  // Avant le premier calcul, la place est réservée sans rien afficher
  const next = now ? kickoffs.find((k) => k.ts > now) : kickoffs[0];
  if (!next) return null;
  const m = now ? Math.floor((next.ts - now) / 60000) : 1440, d = Math.floor(m / 1440), pad = (n) => String(n).padStart(2, '0');
  return (
    <a className="clock" href={next.href} style={now ? undefined : { visibility: 'hidden' }}>
      <span>Prochain match dans</span> <b>{d ? `${d}${NB}j ` : ''}{pad(Math.floor((m % 1440) / 60))}{NB}h{NB}{pad(m % 60)}</b>
    </a>
  );
}

// Prévient si les données ont plus de 48 h (mise à jour automatique en échec)
function Stale({ at }) {
  const [old, setOld] = useState(false), ref = useRef(null);
  useEffect(() => { setOld(Date.now() - new Date(at).getTime() > 48 * 3600 * 1000); }, [at]);
  // La page descend de la hauteur du bandeau, pour qu’il ne couvre rien
  useEffect(() => {
    const root = document.documentElement.style, el = ref.current; if (!el) return undefined;
    const ro = new ResizeObserver(() => root.setProperty('--strip', `${el.offsetHeight}px`)); ro.observe(el);
    return () => { ro.disconnect(); root.removeProperty('--strip'); };
  }, [old]);
  if (!old) return null;
  return <p className="stale" role="status" ref={ref}>Données du {dateFr(at, { day: 'numeric', month: 'long' })} : la mise à jour automatique a pris du retard. Les cotes et les blessures ont pu changer depuis.</p>;
}

export default function Topbar({ kickoffs, at }) {
  const path = usePathname(), bar = useRef(null), ball = useRef(null);
  useEffect(() => {
    let raf = 0;
    const draw = () => {
      raf = 0;
      const max = document.documentElement.scrollHeight - innerHeight, p = max > 0 ? Math.min(1, Math.max(0, scrollY / max)) : 0;
      bar.current.classList.toggle('solid', scrollY > 24);
      ball.current.style.transform = `translateX(${(p * (innerWidth - 26)).toFixed(1)}px) rotate(${(p * 1440).toFixed(0)}deg)`;
    };
    const ask = () => { raf ||= requestAnimationFrame(draw); };
    draw();
    addEventListener('scroll', ask, { passive: true }); addEventListener('resize', ask);
    return () => { cancelAnimationFrame(raf); removeEventListener('scroll', ask); removeEventListener('resize', ask); };
  }, [path]);
  return (
    <header className="topbar" ref={bar}>
      <div className="topbar-in">
        <a className="brand" href="/">
          <svg viewBox="0 0 60 40" width="45" height="30" aria-hidden="true">
            <path d="M24 38 39 2l15 36H43.6L39 25.8 34.4 38z" fill="#ffd21a" />
            <path d="M2 38 17 2l15 36H21.6L17 25.8 12.4 38z" fill="currentColor" />
          </svg>
          <span>Arthur Analytics</span>
        </a>
        <nav className="links" aria-label="Pages">
          {LINKS.map(([href, label, area]) => <a key={href} href={href} aria-current={path === href ? 'page' : area.test(path) ? 'true' : undefined}>{label}</a>)}
        </nav>
        <Clock kickoffs={kickoffs} />
      </div>
      <Stale at={at} />
      <div className="drive" aria-hidden="true"><i ref={ball} /></div>
    </header>
  );
}
