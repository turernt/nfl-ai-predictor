// Une ligne de la semaine : le couloir du match et, une fois déplié, l’essentiel de l’analyse
import { Fold } from '@/client/Week';
import { NB, int, num, pct, plural, spread } from '@/lib/format';
import { awayInk } from '@/lib/teams';
import { Arrow, Balls, Helmet } from './bits';
import { Mark, Shirt } from './ui';

const Lane = ({ g: { away: a, home: h, pa, duo } }) => (
  <span className="lane" data-p={pa} style={{ '--h': h.c, '--hi': h.ink, '--ai': awayInk(a.abbr) }}>
    <span className="sr">{a.nick} {duo[0]}, {h.nick} {duo[1]}.</span>
    <span className="lane-home" /><span className="lane-yards" />
    <b className="lane-pct a" aria-hidden="true">{duo[0]}</b><b className="lane-pct h" aria-hidden="true">{duo[1]}</b>
    <span className="lane-name a" data-long={a.up} data-short={a.abbr} aria-hidden="true" /><span className="lane-name h" data-long={h.up} data-short={h.abbr} aria-hidden="true" />
    <i className="ball" />
  </span>
);

function meteo(g, windSignal) {
  const w = g.weather;
  if (!w) return '—';
  if (w.roof === 'dome') return 'Stade couvert';
  if (w.temp_c == null) return w.pending ? 'Prévision à venir' : 'Indisponible';
  const sky = `${w.temp_c}${NB}°C, vent ${w.wind_kmh}${NB}km/h`;
  return w.windy && windSignal && g.vegas_total != null ? `${sky} : moins de ${num(g.vegas_total)} points plus probable` : sky;
}

export default function Duel({ g, windSignal }) {
  const { away: a, home: h, flags: f, final, live } = g, score = final ? g.score : g.projected, id = `plus-${g.id}`;
  const row = (
    <>
      <span className="when">
        <b>{g.day}</b><span>{final ? 'Terminé' : live ? 'En cours' : g.hour}</span>
        {!final && f.value && <em>Cote intéressante</em>}
        {!final && f.windy && g.weather && <em>Vent fort, {g.weather.wind_kmh} km/h</em>}
        {!final && f.key_out > 0 && <em>{f.key_out} {plural(f.key_out, 'titulaire')} {plural(f.key_out, 'absent')}</em>}
      </span>
      <Helmet abbr={a.abbr} /><Lane g={g} /><Helmet abbr={h.abbr} cls="flip" />
      <span className="proj"><span className="sr">{final ? 'Score final' : 'Score projeté'}</span><b>{score.away ?? '—'}–{score.home ?? '—'}</b>{final ? <Mark ok={g.pick_correct} /> : <span>{g.tier}</span>}</span>
      <svg className="chev" viewBox="0 0 16 10" width="16" height="10" aria-hidden="true"><path d="M1.6 0 8 6.4 14.4 0 16 1.6 8 9.6 0 1.6z" fill="currentColor" /></svg>
    </>
  );
  return (
    <Fold id={id} row={row}>
      <div className="plus">
        <dl className="facts">
          <div><dt>Bookmakers{g.odds ? ` (${g.odds.n_books})` : ''}</dt><dd>{spread(g.vegas_spread, g)}</dd></div>
          <div><dt>Modèle maison</dt><dd>{spread(g.model_spread, g)}</dd></div>
          <div><dt>Total de points</dt><dd>{num(g.vegas_total)}</dd></div>
          <div><dt>Météo</dt><dd>{meteo(g, windSignal)}</dd></div>
        </dl>
        <div className="plus-scorers">
          <h4>{final ? 'Buteurs annoncés' : 'Buteurs probables'}</h4>
          {g.scorers.length ? (
            <ul>
              {g.scorers.slice(0, 3).map((s) => (
                <li key={s.player_id || s.name}>
                  <Shirt s={s} away={s.team === a.abbr} cls="xs" />
                  <span className="who"><b>{s.name}</b><span>{s.team}, {s.depth || s.position}, {int(s.season_tds)}{NB}TD</span>{s.scored ? <span className="td"><i />A marqué</span> : <Balls form={s.form} />}</span>
                  <b className="big">{pct(s.prob)}</b>
                </li>
              ))}
            </ul>
          ) : <p>Aucun buteur calculé pour ce match.</p>}
        </div>
        <div className="plus-end">
          <p>{g.comment}{!final && f.value ? ' Une cote française dépasse le juste prix.' : ''}</p>
          <a className="btn dark" href={g.href}>{final ? 'Revoir l’analyse' : 'Analyse complète'} <Arrow /></a>
        </div>
      </div>
    </Fold>
  );
}
