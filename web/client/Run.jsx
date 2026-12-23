'use client';
import { $, push, useStage } from './stage';

// Un favori part du milieu de terrain et avance jusqu’à sa probabilité (0 = 50 %, 100 = 100 %)
export default function Run({ to, paint, rank }) {
  const ref = useStage((el, { seen, animate }) => {
    const bar = $('.bar', el), ball = $('.ball', el);
    const put = (v) => { bar.style.clipPath = `inset(0 ${100 - v}% 0 0)`; ball.style.left = `${v}%`; };
    put(0);
    seen(el, () => { el.classList.add('spin'); animate(1300, (t) => put(Math.max(0, to * push(t))), () => el.classList.remove('spin'), rank * 90); }, { threshold: 0.4 });
  }, [to]);
  return <span className="drv-run" ref={ref} style={{ '--c': paint }}><i className="bar" style={{ clipPath: `inset(0 ${100 - to}% 0 0)` }} /><i className="ball" style={{ left: `${to}%` }} /></span>;
}
