import { notFound } from 'next/navigation';
import EloChart from '@/client/EloChart';
import MatchField from '@/client/MatchField';
import Routes from '@/client/Routes';
import { Balls, Helmet } from '@/components/bits';
import { Head, Risk, Sec, Shirt, Split, Stat } from '@/components/ui';
import { D, findGame, matchIds, numberOf, team } from '@/lib/data';
import { NB, STATUS, dateFr, edge, int, num, odd, pct, pct1, plural, rang, signed, spread } from '@/lib/format';

export const generateStaticParams = () => matchIds.map((id) => ({ id }));

export function generateMetadata({ params }) {
  const g = findGame(params.id);
  if (!g) return {};
  return { title: `${g.away.nick} @ ${g.home.nick}, ${g.label.replace('Semaine', 'semaine')}`, description: g.comment };
}

/* ---------- Mouvement des cotes depuis la première publication ---------- */
function move(g) {
  const h = g.line_history || [];
  if (h.length < 2) return '';
  const a = h[0], z = h.at(-1), d = z.prob_home - a.prob_home;
  const gap = a.spread != null && z.spread != null && a.spread !== z.spread ? `, écart ${spread(a.spread, g)} puis ${spread(z.spread, g)}` : '';
  return ` Mouvement du marché depuis le ${dateFr(a.date, { day: 'numeric', month: 'short' })} : ${g.home.nick} ${pct(a.prob_home)} puis ${pct(z.prob_home)}${Math.abs(d) >= 0.5 ? ` (${signed(d)} pt)` : ' (stable)'}${gap}.`;
}

/* ---------- Ce que dit le modèle : chaque facteur tire vers l’une des équipes ---------- */
function Model({ g }) {
  const { away: a, home: h, factors: f } = g, ew = D.model?.elo_weight ?? 0.5, market = g.vegas_spread != null;
  const rows = [['Force Elo', f.elo * ew], ['Efficacité par jeu (EPA)', f.epa * (1 - ew)], ['Quarterbacks attendus', f.qb.home - f.qb.away], ['Repos', f.rest.pts]];
  const totals = [['Modèle maison', -g.model_spread], market ? ['Bookmakers, pronostic retenu', -g.vegas_spread] : ['Pronostic retenu', -g.predicted_spread]];
  const max = Math.max(7, ...[...rows, ...totals].map((r) => Math.abs(r[1]))) * 1.12;
  const tug = ([label, v], strong) => (
    <div key={label} className={`tug ${strong ? 'strong' : ''}`}>
      <span>{label}</span>
      <span className="rope"><i style={{ [v >= 0 ? 'left' : 'right']: '50%', '--c': v >= 0 ? h.c : a.c, '--w': `${(Math.abs(v) / max) * 50}%`, '--o': v >= 0 ? '0%' : '100%' }} /></span>
      <b>{edge(v, g)}</b>
    </div>
  );
  return (
    <Sec cls="chalk">
      <Split title={g.final || g.live ? 'Ce que disait notre modèle' : 'Ce que dit notre modèle'} lede="Chaque facteur est exprimé en points d’avance au score pour l’une des deux équipes.">
        <div className="tugs" data-go="0.3">
          <div className="tug head" aria-hidden="true"><span /><span className="rope"><em>{a.nick}</em><em>{h.nick}</em></span><b /></div>
          {rows.map((r) => tug(r))}{totals.map((r) => tug(r, true))}
        </div>
        <p className="fine">La probabilité affichée vient des cotes des bookmakers, marge retirée : bien calibrées sur 3{NB}950 matchs depuis 2012, et jamais battues par notre modèle ni par un mélange des deux. Notre modèle sert de second avis : quand il contredit les cotes, c’est un signal de prudence. Écart retenu : {spread(g.predicted_spread, g)}. Total : {num(g.vegas_total)}.</p>
      </Split>
    </Sec>
  );
}

/* ---------- Tableau du coach : titulaires en attaque, ligne offensive sans noms ---------- */
// Place de chaque poste, en % du tableau
const SPOTS = [['WR', 10, 31], ['WR', 89, 31], ['WR', 25, 42], ['TE', 70, 31], ['QB', 49, 56], ['RB', 37, 80], ['RB', 61, 80]];
function Formation({ list, t }) {
  const free = [...(list || [])], count = {};
  // Les titulaires d’abord, puis les forfaits à leur place d’origine s’il en reste une
  const players = SPOTS.map(([pos, x, y]) => {
    const n = (count[pos] = (count[pos] || 0) + 1), i = free.findIndex((p) => p.pos === pos && p.rank === n);
    return i < 0 ? null : { ...free[i], x, y, spot: `${pos}${n}` };
  }).filter(Boolean);
  const shown = new Set(players.map((p) => p.player_id)), next = (list || []).filter((p) => p.available && !shown.has(p.player_id));
  if (!players.length) return <figure className="play"><figcaption><Helmet abbr={t.abbr} /><b>{t.nick}</b></figcaption><p>Composition indisponible.</p></figure>;
  return (
    <figure className="play">
      <figcaption><Helmet abbr={t.abbr} /><b>{t.nick}</b></figcaption>
      <div className="board" data-go="0.35">
        <i className="scrim" /><Routes players={players.map((p) => p.spot)} />
        {[37, 43, 49, 55, 61].map((x) => <i key={x} className="ol" style={{ left: `${x}%` }} />)}
        {players.map((p) => (
          <span key={p.player_id} className={`pl ${p.available ? '' : 'off'}`} style={{ left: `${p.x}%`, top: `${p.y}%` }}>
            <i>{numberOf(p.player_id) ?? p.pos}</i><b>{p.name.split(' ').slice(1).join(' ') || p.name}</b>
            <span>{p.pos}{p.pos === 'QB' || p.pos === 'TE' ? '' : p.rank}{p.status ? `, ${(STATUS[p.status] || p.status).toLowerCase()}` : ''}</span>
          </span>
        ))}
      </div>
      {next.length > 0 && <p className="bench">{next.length > 1 ? 'Remplaçants appelés' : 'Remplaçant appelé'} : {next.map((p) => `${p.name} (${p.pos}${p.rank})`).join(', ')}.</p>}
    </figure>
  );
}

/* ---------- Buteurs ---------- */
function Player({ s, away }) {
  const who = <span className="who"><b>{s.name}</b><span>{s.depth || s.position}, {int(s.season_tds)}{NB}TD{s.status ? `, ${(STATUS[s.status] || s.status).toLowerCase()}` : ''}</span></span>;
  if (!s.form?.length) return <div className="pl-row flat"><Shirt s={s} away={away} cls="sm" />{who}<span /><b className="big">{pct(s.prob)}</b></div>;
  return (
    <details className="pl-row">
      <summary><Shirt s={s} away={away} cls="sm" />{who}<Balls form={s.form} /><b className="big">{pct(s.prob)}</b></summary>
      <div className="scroll">
        <table className="tb">
          <thead><tr><th>Match</th><th>Courses</th><th>Cibles</th><th>Yards</th><th>TD</th><th>Temps de jeu</th></tr></thead>
          <tbody>{s.form.map((f) => <tr key={f.week} className={f.td > 0 ? 'hit' : undefined}><td>S{f.week} {f.opp}</td><td>{f.car}</td><td>{f.tgt}</td><td>{f.yds}</td><td>{f.td}</td><td>{pct(f.snap)}</td></tr>)}</tbody>
        </table>
      </div>
    </details>
  );
}
const Scored = ({ s, away }) => (
  <div className={`pl-row done ${s.scored ? 'hit' : ''}`}>
    <Shirt s={s} away={away} cls="sm" /><span className="who"><b>{s.name}</b><span>{s.depth || s.position}, {int(s.season_tds)}{NB}TD avant ce match</span></span>
    <span className="td">{s.scored && <><i />A marqué</>}</span><b className="big">{pct(s.prob)}</b>
  </div>
);
function Scorers({ g }) {
  const settled = g.final && g.scorers.some((s) => 'scored' in s);
  return (
    <Sec cls="white">
      <Head title={g.final || g.live ? 'Buteurs annoncés' : 'Buteurs probables'}>
        {settled ? 'Probabilité de marquer au moins un touchdown, annoncée avant le match. En couleur : le joueur a marqué.'
          : `Probabilité de marquer au moins un touchdown, à la course ou à la réception, d’après les matchs précédents, la composition du jour et le score attendu.${g.scorers.some((s) => s.form?.length) ? ' Ouvrez un joueur pour voir ses derniers matchs.' : ''}`}
      </Head>
      <div className="two">
        {[[g.away, true], [g.home, false]].map(([t, away]) => {
          const list = g.scorers.filter((s) => s.team === t.abbr);
          return (
            <div key={t.abbr}>
              <h3 className="th"><Helmet abbr={t.abbr} cls={away ? '' : 'flip'} />{t.nick}</h3>
              {list.length ? list.map((s) => (settled ? <Scored key={s.player_id || s.name} s={s} away={away} /> : <Player key={s.player_id || s.name} s={s} away={away} />)) : <p>Aucun buteur calculé.</p>}
            </div>
          );
        })}
      </div>
    </Sec>
  );
}

/* ---------- Météo et blessures ---------- */
function Weather({ g }) {
  const w = g.weather, wo = D.studies?.wind_observed?.all, on = D.studies?.wind_forecast?.validated;
  if (!w) return null;
  if (w.roof === 'dome') return <div className="stats three wx"><Stat v="Couvert" label="Stade fermé">La météo ne joue pas.</Stat></div>;
  if (w.temp_c == null) return <div className="stats three wx"><Stat v="—" label="Météo">{w.pending && !g.final ? 'Prévisions disponibles 7 jours avant le match.' : 'Relevé indisponible.'}</Stat></div>;
  const strong = `Vent fort${wo?.n ? ` : le total passe sous la ligne dans ${pct1(wo.under)} de ces matchs depuis 2012` : ''}. ${on ? `Signal retenu : moins de ${num(g.vegas_total)} points.` : 'Effet suivi, pas encore assez net pour un pronostic.'}`;
  return (
    <div className="stats three wx">
      <Stat v={`${w.temp_c}${NB}°C`} label="Au coup d’envoi">{w.roof === 'retractable' ? 'Toit rétractable, souvent fermé.' : 'Stade ouvert.'}</Stat>
      <Stat v={w.wind_kmh} label="km/h de vent">{w.windy ? strong : 'Sous le seuil de 19 km/h qui pèse sur les points.'}</Stat>
      {w.precip_prob != null && <Stat v={pct(w.precip_prob)} label="Risque de pluie" />}
    </div>
  );
}
function Before({ g }) {
  const inj = g.injuries, none = !inj?.home?.length && !inj?.away?.length;
  if (!g.weather && !inj) return null;
  return (
    <Sec cls="yellow">
      <Split title="Avant le match">
        <Weather g={g} />
        {inj && (
          <div className="two inj" data-in="">
            {none ? <p>{g.final || g.live ? 'Aucun joueur signalé dans le rapport de blessures.' : 'Rapport de blessures pas encore publié pour cette semaine. Il paraît du mercredi au vendredi.'}</p>
              : [[g.away, inj.away], [g.home, inj.home]].map(([t, list]) => (
                <div key={t.abbr}>
                  <h3 className="th"><Helmet abbr={t.abbr} />Blessés {t.nick}</h3>
                  {list?.length ? <ul>{list.map((x) => <li key={x.name}><b>{STATUS[x.status] || x.status}</b> {x.name}, {x.position}{x.injury ? `, ${x.injury}` : ''}</li>)}</ul> : <p>Aucun joueur signalé.</p>}
                </div>
              ))}
          </div>
        )}
      </Split>
    </Sec>
  );
}

/* ---------- Cotes : un trait par bookmaker, la cote juste en jaune ---------- */
function Odds({ g }) {
  const o = g.odds, { away: a, home: h } = g;
  if (!o?.books?.length) return null;
  const strip = (t, key, fair) => {
    const v = o.books.map((b) => b[key]), lo = Math.min(...v, fair), hi = Math.max(...v, fair), m = (hi - lo) * 0.09 || 0.05, x = (z) => `${((z - lo + m) / (hi - lo + 2 * m)) * 100}%`;
    return (
      <div key={t.abbr} className="strip" data-in="">
        <Helmet abbr={t.abbr} /><span className="who"><b>{t.nick}</b><span>cote juste {odd(fair)}</span></span>
        <span className="rail-odds">
          <i className="fair" style={{ left: x(fair) }} />
          {o.books.map((b) => <i key={b.key || b.title} className={b.fr ? 'fr' : undefined} style={{ left: x(b[key]) }} title={`${b.title} ${odd(b[key])}`} />)}
          <em>{odd(Math.min(...v))}</em><em>{odd(Math.max(...v))}</em>
        </span>
      </div>
    );
  };
  return (
    <Sec cls="chalk">
      <Split title="Cotes des bookmakers" lede={`${o.n_books} ${plural(o.n_books, 'bookmaker')}. La ligne jaune est la cote juste, sans marge. À droite de la ligne, la cote dépasse le juste prix.`}>
        <div className="strips">{strip(a, 'away', o.fair_away)}{strip(h, 'home', o.fair_home)}</div>
        {o.books.some((b) => b.fr) && <p className="fine">Repères orange : bookmakers français.</p>}
        <details className="all">
          <summary>Voir les {o.books.length} bookmakers</summary>
          <div className="scroll">
            <table className="tb">
              <thead><tr><th>Bookmaker</th><th>{a.nick}</th><th>{h.nick}</th><th>Marge</th></tr></thead>
              <tbody>{o.books.map((b) => <tr key={b.key || b.title}><td>{b.title}</td><td className={b.away > o.fair_away ? 'val' : undefined}>{odd(b.away)}</td><td className={b.home > o.fair_home ? 'val' : undefined}>{odd(b.home)}</td><td>{pct1(b.margin)}</td></tr>)}</tbody>
            </table>
          </div>
        </details>
      </Split>
    </Sec>
  );
}

/* ---------- Face à face ---------- */
function FaceOff({ g }) {
  const { away: a, home: h, factors: f } = g, past = g.final || g.live;
  // Match joué : la courbe s’arrête à la note d’avant-match
  const hist = (t) => ({ nick: t.nick, c: t.c, elo: t.elo, history: past ? team(t.abbr).history.slice(0, g.week) : team(t.abbr).history });
  const rows = [['Bilan', a.record, h.record], ['Note Elo', int(a.elo), int(h.elo)], ['Attaque, rang EPA', rang(a.off_rank), rang(h.off_rank)], ['Défense, rang EPA', rang(a.def_rank), rang(h.def_rank)],
    ['QB attendu', f.qb.away_name || '—', f.qb.home_name || '—'], ['Jours de repos', f.rest.away_days ?? '—', f.rest.home_days ?? '—']];
  return (
    <Sec cls="white">
      <Head title="Face à face">Notes Elo depuis le début de la saison. Ligne jaune : moyenne de la ligue, 1{NB}505.</Head>
      <div className="faceoff">
        <EloChart away={hist(a)} home={hist(h)} end={past ? 'Avant' : 'Auj.'} />
        <table className="cmp">
          <thead><tr><th scope="col">{a.nick}</th><td /><th scope="col">{h.nick}</th></tr></thead>
          <tbody>{rows.map(([l, x, y]) => <tr key={l}><td>{x}</td><th scope="row">{l}</th><td>{y}</td></tr>)}</tbody>
        </table>
      </div>
    </Sec>
  );
}

export default function MatchPage({ params }) {
  const g = findGame(params.id);
  if (!g) notFound();
  const { away: a, home: h, final, live, projected: p, lineup } = g, slim = ({ abbr, nick, up, paint }) => ({ abbr, nick, up, paint });
  const back = final && !D.predictions.some((x) => x.game_id === g.id);
  return (
    <>
      <link rel="preload" as="image" href="/img/pelouse.webp" fetchPriority="high" />
      <header className="mhead">
        <div className="mhead-top">{back ? <a href="/bilan">Le bilan</a> : <a href="/#matchs">Tous les matchs</a>}<p>{g.label}. {g.long}</p></div>
        <h1 className="sr">{a.nick} contre {h.nick}</h1>
        <MatchField away={slim(a)} home={slim(h)} pa={g.pa} duo={g.duo} />
        <div className="mhead-end">
          <p><b>{a.name}</b>{a.record}{g.neutral_site ? ', terrain neutre' : ', à l’extérieur'}</p>
          {final ? (
            <p className="mh-score"><b className="big">{g.score.away}–{g.score.home}</b><span>Score final, projeté {p.away ?? '—'}–{p.home ?? '—'}</span><b className={`vd ${g.pick_correct ? 'ok' : g.pick_correct === false ? 'ko' : ''}`}>{g.pick_correct ? 'Pronostic juste' : g.pick_correct === false ? 'Pronostic raté' : 'Match nul'}</b></p>
          ) : <p className="mh-score"><b className="big">{p.away ?? '—'}–{p.home ?? '—'}</b><span>Score projeté</span>{live && <b className="vd">Match en cours</b>}</p>}
          <p><b>{h.name}</b>{h.record}{g.neutral_site ? ', terrain neutre' : ', à domicile'}</p>
        </div>
        <p className="mhead-note">{g.comment}{move(g)}{(final || live) && ` Analyse figée telle qu’elle était publiée avant le coup d’envoi${g.unpublished ? ' (recalculée après coup : aucune version n’avait été publiée)' : ''}.`}</p>
      </header>
      <Model g={g} />
      {(lineup?.away?.length > 0 || lineup?.home?.length > 0) && (
        <Sec cls="dark board-sec">
          <Head title="Composition probable">Titulaires attendus en attaque, d’après la hiérarchie des postes, l’effectif actif et le rapport de blessures. Un joueur forfait est remplacé par le suivant.</Head>
          <div className="plays"><Formation list={lineup.away} t={a} /><Formation list={lineup.home} t={h} /></div>
        </Sec>
      )}
      <Scorers g={g} />
      <Before g={g} />
      <Odds g={g} />
      <FaceOff g={g} />
      <Risk />
    </>
  );
}
