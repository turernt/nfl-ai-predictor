'use client';
import { fit, measure, setLine, useStage } from './stage';

// Le nom de l’équipe occupe toute la largeur disponible à côté du casque
export default function TeamName({ name, up }) {
  const ref = useStage((h1, { resize }) => {
    const el = h1.firstElementChild;
    measure([up]);
    resize(h1.parentElement, (box) => setLine(el, fit(up, box.clientWidth, Math.min(innerWidth * 0.15, 230), 0.8, 1.15)));
    h1.classList.add('set');
  }, [up]);
  return <h1 ref={ref} aria-label={name}><span aria-hidden="true">{up}</span></h1>;
}
