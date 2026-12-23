// Données du site (écrites par le pipeline Python), préparées une fois pour toutes les pages.
// À n’importer que dans des composants serveur : ces fichiers ne doivent pas partir vers le navigateur.
import data from '@/data/predictions.json';
import archive from '@/data/archive.json';
import seasons from '@/data/seasons.json';
import jerseys from '@/data/jerseys.json';
import { colors } from './teams';
import { NB, day, dayLong, hour, kickoff, pct, typo, weekday } from './format';

export { archive, seasons };
export const D = data;
export const numberOf = (playerId) => jerseys[playerId] ?? null;

/* ---------- Équipes ---------- */
export const teams = (data.ranking || []).map((t, i) => ({ ...t, ...colors(t.abbr), up: t.nick.toUpperCase(), rank: i + 1 }));
const byAbbr = Object.fromEntries(teams.map((t) => [t.abbr, t]));
export const hasTeam = (abbr) => abbr in byAbbr;
export const team = (abbr) => byAbbr[abbr] || { abbr, name: abbr, nick: abbr, up: abbr, record: '', history: [], schedule: [], ...colors(abbr) };

/* ---------- Semaines : « Semaine 16 », ou le nom du tour en phase finale ---------- */
const rounds = Object.fromEntries((data.postseason || []).map((g) => [Number(g.game_id.split('_')[1]), g.round]));
export const weekLabel = (n) => rounds[n] || `Semaine${NB}${n}`;
export const thisWeek = data.week_label?.startsWith('Semaine') || !data.week_label ? `Semaine${NB}${data.week}` : data.week_label;
export const inWeek = thisWeek.replace(/^Semaine/, 'semaine');

/* ---------- Matchs ---------- */
export const matchId = (week, away, home, season = data.season) => `${season}_${String(week).padStart(2, '0')}_${away}_${home}`;

function view(raw) {
  const date = kickoff(raw.gameday, raw.gametime);
  const side = (t) => ({ ...t, ...colors(t.abbr), up: t.nick.toUpperCase() });
  const away = side(raw.away), home = side(raw.home), pa = raw.prob_away_win, ph = raw.prob_home_win;
  const ra = pa >= ph ? Math.round(pa) : 100 - Math.round(ph);          // les deux arrondis font toujours 100
  const best = ph >= 50 ? home : away;
  return {
    ...raw, away, home, pa, ph, id: raw.game_id, href: `/match/${raw.game_id}`,
    duo: [`${ra}${NB}%`, `${100 - ra}${NB}%`], best, bestLabel: `${best.abbr} ${pct(Math.max(pa, ph))}`,
    final: raw.status === 'final', live: raw.status === 'live', label: raw.round || weekLabel(raw.week),
    ts: date ? date.getTime() : null, weekday: date ? weekday(date) : 'À confirmer', day: date ? day(date) : 'Date à confirmer',
    hour: date ? hour(date) : '', long: date ? `${dayLong(date)}, ${hour(date)}` : 'Date à confirmer',
    projected: raw.projected_score || {}, scorers: raw.scorers || [], flags: raw.flags || {}, comment: typo(raw.commentary),
  };
}
export const games = (data.predictions || []).map(view);
const byId = Object.fromEntries(games.map((g) => [g.id, g]));
export const findGame = (id) => byId[id] || (Object.hasOwn(archive, id) ? view(archive[id]) : null);
// Toutes les pages de match : la semaine en cours, puis les matchs archivés (figés au coup d’envoi)
export const matchIds = [...new Set([...Object.keys(byId), ...Object.keys(archive)])];
const known = new Set(matchIds);
export const matchHref = (id) => (known.has(id) ? `/match/${id}` : null);
export const gameOf = (abbr) => games.find((g) => g.home.abbr === abbr || g.away.abbr === abbr);
