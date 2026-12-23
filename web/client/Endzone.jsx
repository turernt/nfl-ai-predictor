'use client';
// Pied de page : les deux mots remplissent exactement la largeur de l’en-but, même hauteur, chasse différente
import { $$, fit, measure, phone, setLine, useStage } from './stage';

export default function Endzone() {
  const ref = useStage((box, { resize }) => {
    measure(['ARTHUR', 'ANALYTICS']);
    resize(box, () => {
      const W = box.clientWidth - 2 * parseFloat(getComputedStyle(box).paddingLeft), cap = W * (phone.matches ? 0.15 : 0.1);
      $$('span', box).forEach((el) => setLine(el, fit(el.textContent, W, cap, 0.7)));
    });
  });
  return <div className="ez-paint" ref={ref} aria-hidden="true"><span>ARTHUR</span><span>ANALYTICS</span></div>;
}
