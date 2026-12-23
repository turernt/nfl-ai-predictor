import More from '@/client/More';
import { Helmet } from '@/components/bits';
import { Announced, Calib, Head, Mark, Photo, Sec, Split, Stat } from '@/components/ui';
import { D, matchHref, matchId, team, weekLabel } from '@/lib/data';
import { NB, dateFr, int, num, pct, plural, rate, signed } from '@/lib/format';

export const metadata = { title: 'Bilan des pronostics' };

const Match = ({ id, children }) => { const url = matchHref(id); return url ? <a className="go-m" href={url}>{children}</a> : children; };
const Short = ({ w }) => { const l = weekLabel(w); return l.startsWith('Semaine') ? `S${w}` : l.replace('Tour de division', 'Div.').replace('Finale de conférence', 'Conf.').replace('Wild Card', 'WC').replace('Super Bowl', 'SB'); };

/* ---------- Pronostics publiés, en conditions réelles ---------- */
function Published({ tr }) {
  const sc = tr.scorers || {}, v = tr.value || {}, recent = tr.recent || [], n = tr.settled || 0, wind = tr.wind_totals;
  const since = dateFr(tr.since, { day: 'numeric', month: 'long', year: 'numeric' });
  return (
    <>
      <Sec cls="chalk">
        <Head title={n ? <>{tr.correct} {plural(tr.correct, 'pronostic')} {plural(tr.correct, 'juste')}{NB}sur{NB}{n}</> : 'Le suivi commence'}>
          Depuis le {since}, chaque pronostic est enregistré tel qu’il apparaît sur le site, figé au coup d’envoi puis comparé au résultat. Aucun recalcul après coup. C’est le seul bilan qui compte.{!n && ` ${int(tr.published)} pronostics publiés attendent leur résultat.`}
        </Head>
        {n > 0 && (
          <>
            <div className="mesure">
              <b className="huge" data-in="">{num((tr.correct / n) * 100)}<sup>%</sup></b>
              <div className="pile" role="img" aria-label={`${tr.correct} pronostics justes, ${n - tr.correct} ratés`} data-go="0.2">{Array.from({ length: n }, (_, i) => <i key={i} className={i < tr.correct ? 'on' : undefined} style={{ '--i': i }} />)}</div>
            </div>
            <div className="stats">
              <Stat v={rate(tr.safe?.correct, tr.safe?.n)} label="Favoris à 70 % ou plus">{tr.safe?.n ? `${tr.safe.correct} sur ${tr.safe.n} ont gagné.` : 'Aucun pour l’instant.'}</Stat>
              <Stat v={num(tr.brier, 3)} label="Score de Brier">Plus il est bas, plus les probabilités sont justes. Pile ou face : 0,250.</Stat>
              <Stat v={sc.n ? sc.hits : '—'} label="Buteurs annoncés qui ont marqué">{sc.n ? `Sur ${int(sc.n)} joueurs affichés, pour ${num(sc.expected, 0)} attendus.` : 'En attente des premiers matchs.'}</Stat>
            </div>
          </>
        )}
      </Sec>
      {sc.n > 0 && (
        <Sec cls="dark"><Split title="Et les buteurs ?" lede={sc.top_n ? `Buteur n° 1 de chaque match : ${sc.top_hits} sur ${sc.top_n} ont marqué (${rate(sc.top_hits, sc.top_n)}).` : null}><Calib rows={sc.tiers} /></Split></Sec>
      )}
      <Sec cls="white">
        {recent.length > 0 && (
          <>
            <Head title="Les derniers résultats">
              Le pronostic est celui affiché au coup d’envoi. Buteurs en gras : ils ont marqué.
              {wind?.n ? ` Matchs venteux : le total est passé sous la ligne dans ${wind.under} cas sur ${wind.n}.` : ''}
            </Head>
            <More count={recent.length}>
              {recent.map((e) => {
                const [a, h] = (e.score || '').split('-'), away = team(e.away), home = team(e.home);
                const seen = (e.scorers || []).filter((s) => 'scored' in s).sort((x, y) => y.prob - x.prob).slice(0, 4);
                return (
                  <li key={`${e.week}${e.home}`}>
                    <Mark ok={e.result === 'V' ? true : e.result === 'D' ? false : null} />
                    <span className="rs"><Helmet abbr={e.away} /><span><b><Match id={matchId(e.week, e.away, e.home, e.season)}>{away.nick} {a}, {home.nick} {h}</Match></b><span>{weekLabel(e.week)}, pronostic {team(e.pick).nick} à {pct(e.close_prob)}{e.close_mkt != null && Math.round(e.close_mkt) !== Math.round(e.close_prob) ? ` (clôture${NB}${pct(e.close_mkt)})` : ''}</span></span><Helmet abbr={e.home} cls="flip" /></span>
                    <Announced list={seen} />
                  </li>
                );
              })}
            </More>
          </>
        )}
        <div className="note">
          <h3>Cotes françaises signalées au-dessus du juste prix</h3>
          <p>{v.n
            ? `${int(v.won)} ${plural(v.won, 'gagnée')} sur ${int(v.settled)} (${v.n} ${plural(v.n, 'signalée')}). Résultat à 1 € par cote : ${signed(v.units, 2, `${NB}€`)}. Valeur de clôture moyenne : ${signed(v.clv_avg, 1, `${NB}%`)}${v.clv_n ? `, ${v.clv_pos} sur ${v.clv_n} au-dessus de la clôture` : ''}. Positive sur plusieurs dizaines de cotes, elle indique un vrai avantage ; le résultat en euros reste dominé par le hasard.`
            : 'Aucune cote signalée pour l’instant.'}</p>
        </div>
      </Sec>
    </>
  );
}

/* ---------- Mise fixe sur chaque favori ---------- */
function Bets({ s, roi }) {
  const cards = [['Tous les favoris de la saison', s.units_all], ['Favoris à 70 % ou plus', s.units_safe]].filter(([, u]) => u?.bets > 0);
  if (!roi?.bets && !cards.length) return null;
  return (
    <Sec cls="yellow">
      <Split title={<>Et si vous aviez{NB}parié{NB}?</>} lede="Mise de 1 € sur chaque favori, aux vraies cotes des bookmakers, marge comprise.">
        <div className="bets">
          {roi?.bets > 0 && <div data-in=""><b className="huge">{signed(roi.roi, 1)}<sup>%</sup></b><p>de rendement en pariant tous les favoris depuis 2012, sur {int(roi.bets)} paris.</p></div>}
          {cards.length > 0 && <div className="stats two">{cards.map(([label, u]) => <Stat key={label} v={signed(u.units, 2, `${NB}€`)} label={label}>Simulation sur {int(u.bets)} paris, rendement {signed(u.roi, 1, `${NB}%`)}.</Stat>)}</div>}
          <p className="small" data-in="">Sur la durée, parier chaque favori fait perdre à peu près la marge du bookmaker. Sur une seule saison, le rendement varie d’une douzaine de points dans un sens ou dans l’autre : il ne dit rien de la qualité d’une méthode.</p>
        </div>
      </Split>
    </Sec>
  );
}

export default function Bilan() {
  const { season, bilan, tracking: tr, picks } = D, s = bilan?.summary || {}, all = bilan?.games || [], played = (s.weeks || []).filter((w) => w.games);
  const weeks = [...new Set(all.map((b) => b.week))].sort((a, b) => b - a), max = Math.max(1, ...played.map((w) => w.games));
  return (
    <>
      <Photo img="chaine" title={<>Le bilan, au{NB}yard près</>} pos="74% 50%" posm="96% 50%" cls="high">
        <p>D’abord les pronostics réellement publiés. Ensuite une simulation rétrospective de toute la saison {season}, utile pour comparer les méthodes mais plus flatteuse que la réalité.</p>
      </Photo>
      {tr && <Published tr={tr} />}
      <Bets s={s} roi={picks?.market_roi} />
      {played.length > 0 && (
        <Sec cls="dark">
          <Head title="La saison rejouée">Chaque match joué est re-prédit avec les données disponibles avant sa semaine, mais avec la ligne de clôture, le quarterback qui a réellement joué et la version actuelle du modèle de buteurs.</Head>
          <div className="drivechart" role="img" data-go="0.2" style={{ '--w': played.length }} aria-label={`Bons vainqueurs par semaine : ${played.map((w) => `${weekLabel(w.week)}, ${w.correct} sur ${w.games}`).join(' ; ')}`}>
            {played.map((w, k) => (
              <div key={w.week}><b>{w.correct}</b><span className="col" style={{ '--n': max }}>{Array.from({ length: w.games }, (_, i) => <i key={i} className={i < w.correct ? 'on' : undefined} style={{ '--i': k * 3 + i }} />)}</span><span><Short w={w.week} /></span></div>
            ))}
          </div>
          <div className="stats four">
            <Stat v={rate(s.correct, s.games)} label="Bon vainqueur, cotes seules">{s.correct} sur {s.games}, Brier {num(s.brier, 3)}.</Stat>
            <Stat v={rate(s.model_correct, s.games)} label="Modèle maison seul">{s.model_correct} sur {s.games}, Brier {num(s.model_brier, 3)}.</Stat>
            <Stat v={rate(s.ats_correct, s.ats_games)} label="Modèle contre l’écart">{s.ats_correct} sur {s.ats_games}. Il en faut 52,4 %.</Stat>
            <Stat v={rate(s.scorer_hits, s.scorer_picks)} label="Buteurs mis en avant">{s.scorer_hits} ont marqué, {num(s.scorer_expected, 0)} attendus.</Stat>
          </div>
        </Sec>
      )}
      <Sec cls="chalk">
        <Head title="Semaine par semaine">{weeks.length ? 'Un casque par pronostic : en couleur quand il était juste, gris quand il était raté. Ouvrez une semaine pour voir les scores et les buteurs.' : 'Les résultats arriveront avec les premiers matchs de la saison.'}</Head>
        <div className="acc">
          {weeks.map((wk) => {
            const w = played.find((x) => x.week === wk), list = all.filter((b) => b.week === wk);
            return (
              <details key={wk}>
                <summary><b>{weekLabel(wk)}</b><span className="wk-h">{list.map((b) => <Helmet key={b.game_id} abbr={b.pick} cls={b.correct ? '' : 'off'} />)}</span><span>{w ? `${w.correct}${NB}sur${NB}${w.games}` : ''}</span></summary>
                <ul className="results sm">
                  {list.map((b) => (
                    <li key={b.game_id}><Mark ok={b.correct} /><span className="rs"><span><b><Match id={b.game_id}>{b.away_nick} {b.score.away}, {b.home_nick} {b.score.home}</Match></b><span>{team(b.pick).nick} à {pct(b.pick_prob)}</span></span></span><Announced list={b.scorers} /></li>
                  ))}
                </ul>
              </details>
            );
          })}
        </div>
      </Sec>
    </>
  );
}
