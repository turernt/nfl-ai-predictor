'use client';
// Passages d’une page à l’autre et apparitions au défilement.
// Les pages utilisent de simples liens <a> : ce composant les suit côté client, précharge la page visée
// et fait passer le rideau. Sans JavaScript, les liens restent des liens ordinaires.
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useLayoutEffect, useRef } from 'react';
import { calm } from './stage';

const COVER = 430;   // les bandes couvrent tout l’écran

function reveal(root) {
  const texts = [...root.querySelectorAll('[data-in]:not(.in)')], scenes = [...root.querySelectorAll('[data-go]:not(.go)')];
  if (calm.matches) { texts.forEach((e) => e.classList.add('in')); scenes.forEach((e) => e.classList.add('go')); return () => {}; }
  const io = new IntersectionObserver((list) => {
    let k = 0;
    list.forEach((e) => { if (e.isIntersecting) { io.unobserve(e.target); e.target.style.setProperty('--d', `${70 * k++}ms`); e.target.classList.add('in'); } });
  }, { rootMargin: '0px 0px -2% 0px', threshold: 0.01 });
  texts.forEach((e) => io.observe(e));
  // data-go = part visible à partir de laquelle la scène démarre
  const all = scenes.map((el) => {
    const o = new IntersectionObserver((list) => { if (list.some((e) => e.isIntersecting)) { el.classList.add('go'); o.disconnect(); } }, { threshold: Number(el.dataset.go) });
    o.observe(el); return o;
  });
  return () => { io.disconnect(); all.forEach((o) => o.disconnect()); };
}

export default function Navigation() {
  const router = useRouter(), path = usePathname(), box = useRef(null), run = useRef(null);

  useEffect(() => { window.__aa = true; return reveal(document.getElementById('contenu')); }, [path]);
  // La nouvelle page est en place : le rideau finit sa course
  useLayoutEffect(() => { run.current?.arrived(); }, [path]);

  useEffect(() => {
    const seen = new Set();
    const internal = (e) => {
      const a = e.target.closest?.('a[href]');
      if (!a || a.target || a.hasAttribute('download')) return null;
      const u = new URL(a.href, location.href);
      return u.origin === location.origin ? u : null;
    };
    const warm = (e) => {
      const u = internal(e);
      if (u && u.pathname !== location.pathname && !seen.has(u.pathname)) { seen.add(u.pathname); router.prefetch(u.pathname); }
    };
    const wipe = (href) => {
      const w = box.current, bars = [...w.querySelectorAll('i')], ease = 'cubic-bezier(.7,0,.2,1)';
      w.classList.add('on');
      const all = bars.map((el, i) => el.animate([{ transform: 'translateX(-135%) skewX(-16deg)' }, { transform: 'translateX(135%) skewX(-16deg)' }], { duration: 820, delay: i * 70, easing: ease, fill: 'both' }));
      all.push(w.querySelector('b').animate([{ transform: 'translate(-30vw,0) rotate(-8deg)' }, { transform: 'translate(115vw,-6vh) rotate(6deg)' }], { duration: 760, delay: 80, easing: 'cubic-bezier(.45,.1,.45,1)', fill: 'both' }));
      let done = false;
      const arrived = () => { if (done) return; done = true; clearTimeout(limit); requestAnimationFrame(() => all.forEach((a) => a.play())); };
      const limit = setTimeout(arrived, 6000);
      run.current = { arrived: () => {} };
      setTimeout(() => { all.forEach((a) => a.pause()); run.current = { arrived }; router.push(href); }, COVER);
      Promise.allSettled(all.map((a) => a.finished)).then(() => { w.classList.remove('on'); all.forEach((a) => a.cancel()); run.current = null; });
    };
    const click = (e) => {
      if (e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const u = internal(e); if (!u) return;
      e.preventDefault();
      if (u.hash === '#contenu') { document.getElementById('contenu').focus(); return; }
      if (u.pathname === location.pathname && !u.hash) { scrollTo({ top: 0, behavior: calm.matches ? 'auto' : 'smooth' }); return; }
      const href = u.pathname + u.search + u.hash;
      if (calm.matches || run.current || u.pathname === location.pathname) router.push(href); else { warm(e); wipe(href); }
    };
    document.addEventListener('click', click);
    document.addEventListener('pointerover', warm, { passive: true });
    document.addEventListener('touchstart', warm, { passive: true });
    document.addEventListener('focusin', warm);
    return () => {
      document.removeEventListener('click', click); document.removeEventListener('pointerover', warm);
      document.removeEventListener('touchstart', warm); document.removeEventListener('focusin', warm);
    };
  }, [router]);

  return <div className="wipe" ref={box} aria-hidden="true"><i /><i /><i /><b /></div>;
}
