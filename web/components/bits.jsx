// Petits composants sans données : utilisables dans les pages comme dans les composants animés
import { awayInk, colors } from '@/lib/teams';

export const Helmet = ({ abbr, cls = '', big = false }) => (
  <img className={`helmet ${cls}`.trim()} src={`/img/casques/${big ? 'grand/' : ''}${abbr}.webp`} alt="" width="240" height="215" loading="lazy" decoding="async" />
);

export const Arrow = () => (
  <svg className="arrow" viewBox="0 0 20 14" width="20" height="14" aria-hidden="true">
    <path d="M0 5.6h13L8.4 1l1-1H12l7 7-7 7H9.4l-1-1L13 8.4H0z" fill="currentColor" />
  </svg>
);

export const TeamLink = ({ t }) => <a className="tl" href={`/equipe/${t.abbr}`}>{t.nick}</a>;

// Un ballon par match récent, plein quand le joueur a marqué
export function Balls({ form }) {
  if (!form?.length) return null;
  const hits = form.filter((f) => f.td > 0).length;
  return (
    <span className="balls" role="img" aria-label={`A marqué dans ${hits} de ses ${form.length} derniers matchs`}>
      {form.map((f) => <i key={f.week} className={f.td > 0 ? 'on' : ''} />)}
    </span>
  );
}

export function Spark({ values, w = 72, h = 22 }) {
  const v = (values || []).filter((x) => x != null);
  if (v.length < 2) return <span className="spark" />;
  const lo = Math.min(...v), k = Math.max(...v) - lo || 1;
  const xy = v.map((y, i) => [2 + (i / (v.length - 1)) * (w - 6), h - 3 - ((y - lo) / k) * (h - 6)].map((n) => n.toFixed(1)));
  const [ex, ey] = xy.at(-1);
  return (
    <svg className="spark" viewBox={`0 0 ${w} ${h}`} width={w} height={h} aria-hidden="true">
      <polyline points={xy.map((p) => p.join(',')).join(' ')} fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" />
      <circle cx={ex} cy={ey} r="2.6" fill="currentColor" />
    </svg>
  );
}

// Maillot : le tissu est une image neutre (ombres et reflets) ; couleurs, nom et numéro sont posés dessus.
// Blanc à l’extérieur, en couleur à domicile.
export function Jersey({ name, abbr, no, away = false, cls = '' }) {
  const { c, ink: onColor, accent } = colors(abbr);
  const cloth = away ? '#fbfbf9' : c, ink = away ? awayInk(abbr) : onColor;
  const outline = away || accent !== onColor ? accent : c;
  const wide = away ? c : onColor === '#fff' ? accent : onColor, thin = away ? accent : '#fff';
  const last = name.replace(/ (Jr\.|Sr\.|II|III|IV|V)$/, '').split(' ').slice(1).join(' ').toUpperCase() || name.toUpperCase();
  const n = no == null ? '' : String(no);
  const sleeves = (y, h, fill) => <path d={`M-6 ${y}l112 27v${h}l-112-27zM646 ${y}l-112 27v${h}l112-27z`} fill={fill} />;
  return (
    <span className={`jersey ${cls}`.trim()} style={{ '--jc': cloth }} aria-hidden="true">
      <svg viewBox="0 0 640 544">
        {sleeves(143, 17, wide)}{sleeves(121, 11, thin)}
        <text className="jn" x="320" y="156" textAnchor="middle" fill={ink} {...(last.length > 6 && { textLength: Math.min(262, last.length * 36), lengthAdjust: 'spacingAndGlyphs' })}>{last}</text>
        {n && <text className="jd" x="320" y="418" textAnchor="middle" fill={ink} stroke={outline} {...(n.length > 1 && { textLength: 286, lengthAdjust: 'spacingAndGlyphs' })}>{n}</text>}
      </svg>
    </span>
  );
}
