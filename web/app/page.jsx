import Hero from '@/client/Hero';
import Swarm from '@/client/Swarm';
import Week from '@/client/Week';
import Duel from '@/components/Duel';
import { Arrow, Balls, Helmet, Spark, TeamLink } from '@/components/bits';
import { Head, Photo, Shirt } from '@/components/ui';
import { D, games, matchHref, team, teams, thisWeek, weekLabel } from '@/lib/data';
import { NB, dateFr, hour, pct1, plural, signed } from '@/lib/format';

const Title = () => <h1 className="display"><span className="up"><span>Qui gagne</span></span> <span className="up"><span>du terrain ?</span></span></h1>;

/* ---------- En-tête : le terrain, ou une simple annonce hors saison ---------- */
function Opening() {
  if (!games.length) {
    return (
      <header className="photo empty">
        <picture><source media="(max-width: 760px)" srcSet="/img/stade-m.webp" /><img src="/img/stade.webp" srcSet="/img/stade-1600.webp 1600w, /img/stade.webp 2400w" sizes="100vw" alt="" width="2400" height="1500" fetchPriority="high" style={{ '--p': '50% 40%', '--pm': '50% 30%' }} /></picture>
        <div className="photo-copy"><Title /><p>Aucun match à venir pour l’instant. Les prédictions reviennent dès la publication du prochain calendrier.</p></div>
      </header>
    );
  }
  const slim = ({ abbr, nick, up, paint }) => ({ abbr, nick, up, paint });
  const list = games.map((g) => ({
    id: g.id, href: g.href, away: slim(g.away), home: slim(g.home), pa: g.pa, duo: g.duo, projected: g.projected, score: g.score || null, long: g.long, final: g.final, live: g.live,
    tag: g.final ? `${g.score.away}–${g.score.home}` : g.live ? 'En cours' : g.bestLabel,
    verdict: g.pick_correct == null ? 'Match nul.' : g.pick_correct ? 'Pronostic juste.' : 'Pronostic raté.',
  }));
  const first = ['upcoming', 'live', 'final'].map((s) => games.findIndex((g) => g.status === s)).find((i) => i >= 0) ?? 0;
  return <Hero games={list} start={first}><Title /><p>{thisWeek}. Chaque équipe occupe autant de yards qu’elle a de chances sur 100 de gagner.</p></Hero>;
}

/* ---------- Tous les matchs de la semaine ---------- */
function ThisWeek() {
  const src = D.odds_source || {}, windSignal = !!D.studies?.wind_forecast?.validated;
  const done = games.filter((g) => g.final), decided = done.filter((g) => g.pick_correct != null), right = decided.filter((g) => g.pick_correct).length;
  const items = games.map((g) => ({ id: g.id, ts: g.ts, day: g.weekday, edge: Math.abs(g.ph - 50), done: g.final, node: <Duel g={g} windSignal={windSignal} /> }));
  const scale = (
    <div className="scale" aria-hidden="true"><span /><ol>{[10, 20, 30, 40, 50, 40, 30, 20, 10].map((n, i) => <li key={i} className={i < 4 ? 'l' : i > 4 ? 'r' : undefined}>{n}</li>)}</ol><span /></div>
  );
  return (
    <section className="week" id="matchs">
      <Head title={games.length > 1 ? `Les ${games.length} matchs` : 'Le match'}>
        Les visiteurs jouent en blanc, l’équipe à domicile en couleur. Le ballon marque la frontière : plus il s’éloigne du centre, plus le favori est solide.
        {src.type === 'consensus' ? ` Probabilités tirées des cotes de ${src.books} bookmakers, marge retirée.` : ' Probabilités tirées des cotes de référence nflverse (une seule source), marge retirée.'}
      </Head>
      <Week items={items} scale={scale} doneTitle={`${plural(done.length, 'Terminé')} : ${right} ${plural(right, 'juste')} sur ${decided.length}`} />
      <p className="fine">{src.type === 'consensus' && src.fetched_at ? `Cotes relevées le ${dateFr(src.fetched_at, { day: 'numeric', month: 'long' })} à ${hour(src.fetched_at)}. ` : ''}Un match est figé à son coup d’envoi.</p>
    </section>
  );
}

/* ---------- Dernière semaine complète ---------- */
function LastWeek() {
  const tr = D.tracking, last = (D.bilan?.summary?.weeks || []).filter((w) => !games.length || w.week < D.week).at(-1);
  if (!last?.games) return null;
  return (
    <section className="recap">
      <div className="recap-in">
        <h2 className="display" data-in="">{weekLabel(last.week)} : {last.correct}{NB}sur{NB}{last.games}</h2>
        <p data-in="">
          {games.length ? 'Le nombre de favoris qui ont gagné la semaine passée.' : `Le dernier tour de la saison ${D.season} : favoris gagnants et matchs joués.`}
          {tr?.settled ? ` En suivi réel depuis le ${dateFr(tr.since, { day: 'numeric', month: 'long' })}, ${tr.correct} pronostics publiés sur ${tr.settled} ont été justes, soit ${pct1((tr.correct / tr.settled) * 100)}.` : ' Simulation rétrospective, avec les données connues avant chaque match.'}
        </p>
        <ul className="recap-list">
          {D.bilan.games.filter((b) => b.week === last.week).map((b) => (
            <li key={b.game_id} className={b.correct ? 'ok' : b.correct === false ? 'ko' : 'nul'} data-in="">
              <a href={matchHref(b.game_id) || '/bilan'}><Helmet abbr={b.pick} /><span><b>{b.away} {b.score.away}–{b.score.home} {b.home}</b>{b.correct ? 'Juste' : b.correct === false ? 'Raté' : 'Match nul'}</span></a>
            </li>
          ))}
        </ul>
        <a className="btn dark" href="/bilan" data-in="">Voir le bilan complet <Arrow /></a>
      </div>
    </section>
  );
}

/* ---------- Buteurs ---------- */
function Scorers() {
  const list = D.top_scorers || [];
  if (!list.length) return null;
  const away = (s) => games.some((g) => g.id === s.game_id && g.away.abbr === s.team);
  return (
    <section className="locker" id="buteurs">
      <Photo img="pylone" title="Qui va marquer ?" tag="h2" pos="66% 50%" posm="92% 50%" cls="mid slim">
        <p>Les {list.length === 12 ? 'douze ' : ''}joueurs les plus susceptibles d’inscrire au moins un touchdown cette semaine, à la course ou à la réception.</p>
      </Photo>
      <ol className="rail">
        {list.map((s) => (
          <li key={s.player_id || s.name} data-in="">
            <a href={matchHref(s.game_id) || '/pronostics'}>
              <Shirt s={s} away={away(s)} cls="hang" /><b className="big">{Math.round(s.prob)}{NB}%</b>
              <span className="who"><b>{s.name}</b><span>{team(s.team).nick} contre {team(s.opponent).nick}</span><span>{s.season_tds}{NB}TD cette saison</span><Balls form={s.form} /></span>
            </a>
          </li>
        ))}
      </ol>
      <p className="fine">Ballon plein : le joueur a marqué ce match-là (cinq derniers matchs joués). Maillot blanc : son équipe se déplace.</p>
    </section>
  );
}

/* ---------- Classement de force ---------- */
function Power() {
  const rated = teams.filter((t) => t.power != null), slim = rated.map(({ abbr, nick, power }) => ({ abbr, nick, power }));
  if (!teams.length) return null;
  return (
    <section className="power" id="classement">
      <div className="power-head">
        <h2 className="display" data-in="">Classement de force</h2>
        <p data-in="">Points d’avance attendus face à une équipe moyenne, sur terrain neutre. Calculés avec toutes les cotes de la saison et notre modèle.</p>
      </div>
      {rated.length > 0 && <Swarm teams={slim} label={`Les ${rated.length} équipes placées selon leur force, de ${signed(rated.at(-1).power)} à ${signed(rated[0].power)} points. Le détail est dans la liste qui suit.`} />}
      <ol className="ranks">
        {teams.map((t) => (
          <li key={t.abbr}><span className="n">{t.rank}</span><Helmet abbr={t.abbr} /><span className="who"><TeamLink t={t} /><span>{t.record}</span></span><Spark values={t.history} w={58} h={22} /><b>{t.power != null ? signed(t.power) : Math.round(t.elo)}</b></li>
        ))}
      </ol>
      <p className="fine">La courbe montre l’évolution de la note Elo depuis la première semaine.</p>
    </section>
  );
}

export default function Home() {
  return <><Opening />{games.length > 0 && <ThisWeek />}<LastWeek /><Scorers /><Power /></>;
}
