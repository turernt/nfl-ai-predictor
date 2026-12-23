import { Helmet, Spark, TeamLink } from '@/components/bits';
import { Calib, Head, Photo, Sec, Split } from '@/components/ui';
import { D, matchHref, team, teams, weekLabel } from '@/lib/data';
import { NB, chance, num, pct } from '@/lib/format';

export const metadata = {
  title: 'Course aux playoffs',
  description: 'Chances de playoffs, de titre de division et de Super Bowl pour les 32 équipes, sur 10 000 simulations de la fin de saison.',
};

const SEEDS = 7;   // places qualificatives par conférence

function Row({ t, conf }) {
  const s = t.sim, w = s.if_win, l = s.if_lose, swing = w != null && l != null && w - l >= 1;
  return (
    <li className="ct">
      <span className="ct-id"><Helmet abbr={t.abbr} /><span className="who"><TeamLink t={t} /><span>{t.record}, {t.division?.replace(`${conf} `, '')}</span></span></span>
      <span className="ct-w" data-l="Victoires">{num(s.proj_wins)}</span>
      <span className="ct-p">
        <b>{chance(s.playoff)}</b>
        <span className="road" style={{ '--c': t.paint }}><i className="bar" style={{ '--v': `${s.playoff}%` }} />{swing && <i className="sw" style={{ left: `${l}%`, width: `${w - l}%` }} />}</span>
        <span className="sw-t">{swing ? `${chance(l)} si défaite, ${chance(w)} si victoire` : s.playoff >= 99.5 ? 'Qualifiés dans presque toutes les simulations' : ''}</span>
      </span>
      <span className="ct-s"><Spark values={(t.sim_history || []).map((x) => x[1])} w={96} h={26} /></span>
      <span data-l="Division">{chance(s.division)}</span><span data-l="N° 1">{chance(s.seed1)}</span><span data-l="Super Bowl"><b>{chance(s.sb)}</b></span>
    </li>
  );
}

function Conference({ name, list }) {
  const rows = list.filter((t) => t.conf === name).sort((a, b) => b.sim.playoff - a.sim.playoff || b.sim.proj_wins - a.sim.proj_wins);
  const alive = rows.filter((t) => t.sim.playoff >= 0.05), gone = rows.filter((t) => t.sim.playoff < 0.05);
  return (
    <div className="conf">
      <h2 className="display" data-in="">{name}</h2>
      <div className="conf-head" aria-hidden="true"><span>Équipe</span><span>Victoires projetées</span><span>Chances de playoffs</span><span>Évolution</span><span>Division</span><span>N° 1</span><span>Super Bowl</span></div>
      <ol data-go="0.12">
        {alive.slice(0, SEEDS).map((t) => <Row key={t.abbr} t={t} conf={name} />)}
        {alive.length > SEEDS && <li className="cut"><span>Sept places qualificatives</span></li>}
        {alive.slice(SEEDS).map((t) => <Row key={t.abbr} t={t} conf={name} />)}
      </ol>
      {gone.length > 0 && (
        <div className="gone">
          <p>Jamais qualifiés dans les simulations</p>
          <ul>{gone.map((t) => <li key={t.abbr}><Helmet abbr={t.abbr} /><span className="who"><TeamLink t={t} /><span>{t.record}, {num(t.sim.proj_wins)} victoires projetées</span></span></li>)}</ul>
        </div>
      )}
    </div>
  );
}

// Tableau des phases finales : score une fois joué, probabilité avant
function Bracket({ list }) {
  const rounds = [...new Set(list.map((g) => g.round))];
  return (
    <Sec cls="chalk">
      <Head title="Phases finales">Un tour après l’autre, jusqu’au Super Bowl.</Head>
      <div className="rounds">
        {rounds.map((r) => (
          <div key={r} data-in="">
            <h3 className="display sub">{r}</h3>
            <ul>
              {list.filter((g) => g.round === r).map((g) => {
                const a = team(g.away), h = team(g.home), url = matchHref(g.game_id), won = g.score && (g.score.away > g.score.home ? a : h);
                const text = `${a.nick}${g.score ? ` ${g.score.away}` : ''}, ${h.nick}${g.score ? ` ${g.score.home}` : ''}`;
                const note = won ? `Victoire des ${won.nick}` : g.prob_home != null ? `${g.prob_home >= 50 ? h.nick : a.nick} à ${pct(Math.max(g.prob_home, 100 - g.prob_home))}` : 'À venir';
                return (
                  <li key={g.game_id}>
                    <Helmet abbr={a.abbr} cls={won && won !== a ? 'off' : ''} /><span className="who"><b>{url ? <a className="go-m" href={url}>{text}</a> : text}</b><span>{note}</span></span><Helmet abbr={h.abbr} cls={`flip ${won && won !== h ? 'off' : ''}`} />
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </div>
    </Sec>
  );
}

export default function Saison() {
  const list = teams.filter((t) => t.sim), favs = [...list].sort((a, b) => b.sim.sb - a.sim.sb).slice(0, 8), top = favs[0]?.sim.sb || 1;
  const confs = [...new Set(list.map((t) => t.conf))].sort(), post = D.postseason || [], pb = D.studies?.playoff_backtest;
  return (
    <>
      <Photo img="poteaux" title={<>La course aux{NB}playoffs</>} pos="72% 25%" posm="78% 0%">
        <p>
          {list.length
            ? `10 000 simulations de la fin de saison ${D.season}, avant la ${weekLabel(D.week).replace('Semaine', 'semaine')}. Chacune joue tous les matchs restants selon la force des équipes, puis les playoffs au format NFL : sept qualifiés par conférence, le n° 1 exempté du premier tour.`
            : post.length ? `Saison régulière ${D.season} terminée : place aux matchs à élimination directe.`
              : 'Les chances de playoffs reviendront avec le calendrier de la prochaine saison.'}
        </p>
      </Photo>
      {post.length > 0 && <Bracket list={post} />}
      {list.length > 0 && (
        <>
          <Sec cls={post.length ? 'white' : 'chalk'}>
            <Head title={<>Favoris pour le Super{NB}Bowl</>}>Part des simulations où l’équipe remporte le titre. La cote juste est celle qui correspond exactement à cette probabilité.</Head>
            <ol className="pillars" data-go="0.12">
              {favs.map((t, i) => (
                <li key={t.abbr}>
                  <a href={`/equipe/${t.abbr}`} style={{ '--h': (t.sim.sb / top) * 100, '--c': t.paint, '--k': i }}>
                    <span className="pl-top"><b className="big">{chance(t.sim.sb)}</b><Helmet abbr={t.abbr} /></span><i />
                    <span className="who"><b>{t.nick}</b><span>{t.record}</span><span>cote juste {t.sim.sb > 0 ? num(100 / t.sim.sb) : '—'}</span></span>
                  </a>
                </li>
              ))}
            </ol>
          </Sec>
          <Sec cls={post.length ? 'chalk confs' : 'white confs'}>{confs.map((c) => <Conference key={c} name={c} list={list} />)}</Sec>
        </>
      )}
      {pb?.buckets?.length > 0 && (
        <Sec cls="dark">
          <Split title={<>Vérifié sur {pb.seasons[1] - pb.seasons[0] + 1 === 6 ? 'six' : pb.seasons[1] - pb.seasons[0] + 1}{NB}saisons</>}
            lede={`La même simulation, rejouée sur les saisons ${pb.seasons[0]} à ${pb.seasons[1]} après les semaines ${pb.weeks.join(', ')}, avec les seules informations alors disponibles (${pb.n} cas).`}>
            <Calib rows={pb.buckets} />
            <p className="fine">Score de Brier {num(pb.brier, 3)}, contre {num(pb.brier_base, 3)} en annonçant la même chance à toutes les équipes.{pb.by_week?.length > 1 ? ` Il passe de ${num(pb.by_week[0].brier, 3)} après la semaine ${pb.by_week[0].week} à ${num(pb.by_week.at(-1).brier, 3)} après la semaine ${pb.by_week.at(-1).week}.` : ''}</p>
          </Split>
        </Sec>
      )}
      <Sec cls="chalk tight">
        <p className="fine">
          {list.length > 0 && '« Si victoire » et « si défaite » : chances de playoffs selon le résultat du match de cette semaine. Les départages officiels (confrontations directes, bilan de division) sont simplifiés : les écarts de moins de 2 points sont à lire avec prudence. '}
          <a href="/#classement">Voir le classement de force</a>.
        </p>
      </Sec>
    </>
  );
}
