// Formats français, partagés par les pages et les composants animés
export const NB = '\u00a0';
const none = (n) => n == null || Number.isNaN(n);

export const num = (n, d = 1) => (none(n) ? '—' : n.toLocaleString('fr-FR', { minimumFractionDigits: d, maximumFractionDigits: d }).replace(/\u202f/g, NB));
export const int = (n) => (none(n) ? '—' : Math.round(n).toLocaleString('fr-FR').replace(/\u202f/g, NB));
export const pct = (x) => (none(x) ? '—' : `${Math.round(x)}${NB}%`);
export const pct1 = (x) => (none(x) ? '—' : `${num(x)}${NB}%`);
export const odd = (x) => num(x, 2);
export const rate = (a, b) => (b ? pct1((a / b) * 100) : '—');
export const chance = (x) => (none(x) ? '—' : x >= 99.5 ? `>99${NB}%` : x > 0 && x < 0.5 ? `<1${NB}%` : `${Math.round(x)}${NB}%`);
export const signed = (x, d = 1, unit = '') => (none(x) ? '—' : `${x >= 0 ? '+' : '−'}${num(Math.abs(x), d)}${unit}`);
export const plural = (n, s, p = `${s}s`) => (n > 1 ? p : s);
export const rang = (n, f = false) => (n ? `${n}${n === 1 ? (f ? 're' : 'er') : 'e'}` : '—');
export const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);

// Les horaires nflverse sont en heure de New York : on les convertit pour les afficher en heure de Paris
export function kickoff(day, time) {
  if (!day) return null;
  const [y, m, d] = day.split('-').map(Number);
  const [h, mi] = (time || '13:00').split(':').map(Number);
  const guess = Date.UTC(y, m - 1, d, h, mi);
  const ny = new Date(new Date(guess).toLocaleString('en-US', { timeZone: 'America/New_York' }));
  const utc = new Date(new Date(guess).toLocaleString('en-US', { timeZone: 'UTC' }));
  return new Date(guess + (utc - ny));
}
const TZ = { timeZone: 'Europe/Paris' };
export const dateFr = (d, o) => new Date(d).toLocaleDateString('fr-FR', { ...o, ...TZ }).replace(/^1 /, `1er${NB}`).replace(/^(\d+) /, `$1${NB}`);
export const day = (d) => cap(new Date(d).toLocaleDateString('fr-FR', { weekday: 'short', day: 'numeric', month: 'short', ...TZ }));
export const dayLong = (d) => cap(new Date(d).toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', ...TZ })).replace(/ 1 /, ' 1er ');
export const weekday = (d) => cap(new Date(d).toLocaleDateString('fr-FR', { weekday: 'long', ...TZ }));
export const hour = (d) => new Date(d).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit', ...TZ }).replace(':', `${NB}h${NB}`);

// Écart côté favori (« BUF −7,3 ») et points d’avance d’une équipe (« BUF +2,1 »)
export const spread = (s, g) => (none(s) ? '—' : Math.abs(s) < 0.05 ? 'Pick’em' : `${s < 0 ? g.home.abbr : g.away.abbr} −${num(Math.abs(s))}`);
export const edge = (p, g) => (none(p) || Math.abs(p) < 0.05 ? 'Neutre' : `${p > 0 ? g.home.abbr : g.away.abbr} +${num(Math.abs(p))}`);

export const book = (b = '') => b.replace(' (FR)', '');
export const STATUS = { Out: 'Forfait', Doubtful: 'Douteux', Questionable: 'Incertain' };

// Espaces insécables dans les textes venus des données (commentaires du pipeline)
export const typo = (s = '') => s.replace(/ (?=[:;?!»%€])/g, NB).replace(/« /g, `«${NB}`);
