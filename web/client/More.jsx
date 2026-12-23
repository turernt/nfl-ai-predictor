'use client';
import { useEffect, useRef, useState } from 'react';

// Sur téléphone, la liste des derniers résultats se déplie à la demande
export default function More({ count, children }) {
  const [all, setAll] = useState(false), ref = useRef(null);
  useEffect(() => {
    const next = all && ref.current.children[8];
    if (next) { next.tabIndex = -1; next.focus({ preventScroll: true }); }
  }, [all]);
  return (
    <>
      <ul className={`results recent ${all ? 'all' : ''}`} ref={ref}>{children}</ul>
      {!all && count > 8 && <button className="btn dark more" type="button" onClick={() => setAll(true)}>Voir les {count - 8} autres</button>}
    </>
  );
}
