import { notFound } from 'next/navigation';
import TeamName from '@/client/TeamName';
import { Balls, Helmet, TeamLink } from '@/components/bits';
import { Head, Sec, Shirt, Split, Stat } from '@/components/ui';
import { gameOf, hasTeam, matchHref, team, teams, weekLabel } from '@/lib/data';
import { NB, chance, int, num, pct, rang, signed } from '@/lib/format';
import { deep } from '@/lib/teams';

export const generateStaticParams = () => teams.map((t) => ({ abbr: t.abbr }));

export function generateMetadata({ params }) {
  if (!hasTeam(params.abbr)) return {};
  const t = team(params.abbr);
  return {
    title: `${t.name} : chances de playoffs et calendrier`,
    description: `${t.name} (${t.record}) : probabilités de victoire match par match, chances de playoffs et de Super Bowl.`,
  };
}

function Chances({ t }) {
  const s = t.sim, h = (t.sim_history || []).filter((x) => x[1] != null);
  return (
    <Sec cls="chalk">
      <Split title="Ses chances" lede={`${num(s.proj_wins)} victoires projetées en fin de saison, sur 10 000 simulations.`}>
        <div className="stats four">
          <Stat v={chance(s.playoff)} label="Playoffs">{h.length > 1 && `${chance(h[0][1])} avant la ${weekLabel(h[0][0]).replace('Semaine', 'semaine')}.`}</Stat>
          <Stat v={chance(s.division)} label="Titre de division">Tête de série n° 1 : {chance(s.seed1)}.</Stat>
          <Stat v={chance(s.conf)} label={`Finale ${t.conf} gagnée`} />
          <Stat v={chance(s.sb)} label="Super Bowl">{s.sb > 0 && `Cote juste ${num(100 / s.sb)}.`}</Stat>
        </div>
        {h.length > 1 && (
          <div className="hist" data-in="">
            <p>Chances de playoffs avant chaque semaine</p>
            <ol style={{ '--w': h.length }}>{h.map(([w, v]) => <li key={w}><i style={{ '--v': `${v}%`, '--c': t.paint }} /><span>S{w}</span></li>)}</ol>
          </div>
        )}
      </Split>
    </Sec>
  );
}

function Schedule({ t }) {
  // Les semaines absentes du calendrier sont des semaines de repos (saison régulière)
  const rows = (t.schedule || []).flatMap((g, i, all) => {
    const from = i ? all[i - 1].week + 1 : 1, rest = [];
    for (let w = from; w < g.week && g.week <= 18; w++) rest.push({ week: w });
    return [...rest, g];
  });
  if (!rows.length) return null;
  const word = { V: 'Victoire', D: 'Défaite', N: 'Nul' }, short = (w) => { const l = weekLabel(w); return l.startsWith('Semaine') ? `S${w}` : { 'Wild Card': 'WC', 'Tour de division': 'Div.', 'Finale de conférence': 'Conf.', 'Super Bowl': 'SB' }[l] || l; };
  return (
    <Sec cls="white">
      <Split title="Calendrier" lede="Résultats, puis probabilité de victoire pour chaque match restant.">
        <ol className="sched">
          {rows.map((g) => {
            if (!g.opp) return <li key={g.week} className="bye"><span>S{g.week}</span><span>Semaine de repos</span></li>;
            const url = matchHref(g.game_id);
            return (
              <li key={g.game_id}>
                <span>{short(g.week)}</span>
                <span className="op"><Helmet abbr={g.opp} /><span>{g.home ? 'contre' : 'chez'} les {hasTeam(g.opp) ? <TeamLink t={team(g.opp)} /> : g.opp_nick}</span></span>
                {g.result ? <span className={`res ${{ V: 'w', D: 'l' }[g.result] || ''}`}><b>{word[g.result]}</b> {url ? <a href={url}>{g.score}</a> : g.score}</span>
                  : <span className="pr"><i style={{ '--v': `${g.prob ?? 0}%`, '--c': t.paint }} /><b>{pct(g.prob)}</b>{url && <a href={url}>Analyse</a>}</span>}
              </li>
            );
          })}
        </ol>
      </Split>
    </Sec>
  );
}

function Scorers({ t }) {
  const g = gameOf(t.abbr), list = g?.scorers.filter((s) => s.team === t.abbr) || [];
  if (!list.length || g.final) return null;
  const home = g.home.abbr === t.abbr;
  return (
    <Sec cls="dark">
      <Head title="Buteurs probables cette semaine">{home ? 'Contre' : 'Chez'} les {(home ? g.away : g.home).nick}, {g.live ? 'match en cours' : g.long.charAt(0).toLowerCase() + g.long.slice(1)}.</Head>
      <ol className="rail six" tabIndex={0} aria-label="Buteurs probables">
        {list.map((s) => (
          <li key={s.player_id || s.name} data-in=""><Shirt s={s} away={!home} cls="hang" /><b className="big">{pct(s.prob)}</b><span className="who"><b>{s.name}</b><span>{s.depth || s.position}, {int(s.season_tds)}{NB}TD</span><Balls form={s.form} /></span></li>
        ))}
      </ol>
    </Sec>
  );
}

export default function TeamPage({ params }) {
  if (!hasTeam(params.abbr)) notFound();
  const t = team(params.abbr);
  return (
    <>
      {/* La barre de navigation prend l’encre de l’équipe tant qu’elle est posée sur sa couleur */}
      <style>{`.topbar{--nav:${t.ink}}`}</style>
      <header className="thead" style={{ '--c': deep(t), '--i': t.ink }}>
        <a className="back" href="/saison">Course aux playoffs</a>
        <div className="thead-in">
          <div className="thead-name"><TeamName name={t.name} up={t.up} /><p>{t.name}, {t.division}. {t.record}</p></div>
          <Helmet abbr={t.abbr} cls="xl" big />
        </div>
        <dl className="thead-facts">
          <div><dt>Force</dt><dd>{signed(t.power)}</dd><dd className="sub">{rang(t.rank, true)} sur {teams.length}</dd></div>
          <div><dt>Note Elo</dt><dd>{int(t.elo)}</dd><dd className="sub">moyenne 1{NB}505</dd></div>
          <div><dt>Attaque</dt><dd>{rang(t.off_rank, true)}</dd><dd className="sub">efficacité par jeu</dd></div>
          <div><dt>Défense</dt><dd>{rang(t.def_rank, true)}</dd><dd className="sub">efficacité par jeu</dd></div>
        </dl>
      </header>
      {t.sim && <Chances t={t} />}
      <Schedule t={t} />
      <Scorers t={t} />
    </>
  );
}
