// Composants des pages (serveur)
import { numberOf } from '@/lib/data';
import { int, pct, pct1, typo } from '@/lib/format';
import { Jersey } from './bits';

export const Shirt = ({ s, away, cls }) => <Jersey name={s.name} abbr={s.team} no={numberOf(s.player_id)} away={away} cls={cls} />;

export const Sec = ({ cls, id, children }) => <section className={`sec ${cls}`} id={id}>{children}</section>;

export const Head = ({ title, children }) => (
  <div className="week-head"><h2 className="display" data-in="">{title}</h2>{children && <p data-in="">{children}</p>}</div>
);

export const Split = ({ title, lede, children }) => (
  <div className="split">
    <div className="split-head"><h2 className="display" data-in="">{title}</h2>{lede && <p data-in="">{lede}</p>}</div>
    <div className="split-body">{children}</div>
  </div>
);

export const Stat = ({ v, label, children }) => (
  <div className="stat" data-in=""><b className="big">{v}</b><p><b>{label}</b>{children}</p></div>
);

export function Photo({ img, title, tag: Tag = 'h1', cls = '', pos = '70% 50%', posm = pos, children }) {
  return (
    <header className={`photo ${cls}`.trim()}>
      <img src={`/img/${img}.webp`} srcSet={`/img/${img}-1200.webp 1200w, /img/${img}.webp 2400w`} sizes="100vw" alt="" width="2400" height="1200"
        fetchPriority={Tag === 'h1' ? 'high' : undefined} loading={Tag === 'h1' ? undefined : 'lazy'} style={{ '--p': pos, '--pm': posm }} />
      <div className="photo-copy"><Tag className="display">{title}</Tag>{children}</div>
    </header>
  );
}

// Annoncé contre réel, sur une bande de pelouse : trait blanc = annoncé, ballon = réel
export function Calib({ rows, lo = 0, hi = 100 }) {
  const list = (rows || []).filter((r) => r.n && r.predicted != null && r.actual != null);
  if (!list.length) return null;
  const x = (v) => `${((Math.max(lo, Math.min(hi, v)) - lo) / (hi - lo)) * 100}%`, step = lo === 50 ? 10 : 20;
  return (
    <div className="calib">
      <div className="calib-axis" aria-hidden="true">
        <span /><span className="ax">{Array.from({ length: (hi - lo) / step + 1 }, (_, i) => lo + i * step).map((v) => <i key={v} style={{ left: x(v) }}>{v}</i>)}</span><span />
      </div>
      {list.map((r) => (
        <div key={r.label} className="calib-row" data-in="">
          <span className="cl"><b>{typo(r.label)}</b><span>{int(r.n)} cas</span></span>
          <span className="track"><i className="said" style={{ left: x(r.predicted) }} /><i className="ball real" style={{ left: x(r.actual) }} /></span>
          <span className="cv"><span>Annoncé {pct1(r.predicted)}</span><b>Réel {pct1(r.actual)}</b></span>
        </div>
      ))}
      <p className="fine" data-in="">Trait blanc : probabilité annoncée. Ballon : part réellement réalisée. Plus les deux se touchent, plus les probabilités sont fiables.</p>
    </div>
  );
}

export const Mark = ({ ok }) => <span className={`mk ${ok === true ? 'ok' : ok === false ? 'ko' : ''}`.trim()}>{ok === true ? 'Juste' : ok === false ? 'Raté' : 'Nul'}</span>;

// Buteurs annoncés d’un match joué : en gras, ceux qui ont marqué
export const Announced = ({ list }) => (
  <span className="sl">{(list || []).map((s) => <span key={s.name} className={s.scored ? 'hit' : undefined}>{s.name} {pct(s.prob)}</span>)}</span>
);

export const Risk = () => (
  <aside className="risk">
    <p><b>Jouer comporte des risques : endettement, isolement, dépendance.</b> Pour être aidé, appelez le 09 74 75 13 13 (appel non surtaxé). Les jeux d’argent sont interdits aux mineurs. Ces pronostics sont des probabilités, jamais des certitudes.</p>
  </aside>
);
