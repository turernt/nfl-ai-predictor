import Run from '@/client/Run';
import { Balls, Helmet } from '@/components/bits';
import { Calib, Head, Photo, Risk, Sec, Shirt, Split } from '@/components/ui';
import { D, findGame, inWeek, matchHref, team } from '@/lib/data';
import { NB, book, int, num, odd, pct, pct1, plural, rate, signed, typo } from '@/lib/format';

export const metadata = {
  title: 'Pronostics les plus fiables',
  description: 'Les victoires et buteurs les plus probables de la semaine, avec leur fiabilité vérifiée sur les saisons passées.',
};

const COUNT = ['Aucun', 'Un', 'Deux', 'Trois', 'Quatre', 'Cinq', 'Six', 'Sept', 'Huit', 'Neuf', 'Dix'];
const uniq = (list, key) => [...new Map(list.filter((x) => x?.[key] != null).map((x) => [x[key], x])).values()];
const when = (p) => { const g = findGame(p.game_id); return g?.ts ? `${g.day}, ${g.hour}` : 'Date à confirmer'; };

/* ---------- Les favoris à 70 % et plus, en course vers l’en-but ---------- */
function Favourites({ list, safe }) {
  const n = list.length;
  return (
    <Sec cls="turf drives-sec">
      <div className="drives-head">
        <h2 className="display" data-in="">{COUNT[n] || n} {plural(n, 'favori')} à 70{NB}% ou plus</h2>
        <p data-in="">
          Chaque favori part du milieu de terrain. Au-delà de la ligne jaune (70 %), le pronostic est publié comme sûr.
          {safe?.n ? ` Cette saison, ${safe.correct} favoris de ce niveau sur ${safe.n} ont gagné (${rate(safe.correct, safe.n)}).` : ''}
          {uniq(list.map((p) => p.hist), 'tier').map((h) => ` Depuis 2012, les favoris du palier « ${h.tier} » ont gagné ${pct1(h.actual)} du temps, sur ${int(h.games)} matchs.`).join('')}
        </p>
      </div>
      {n ? (
        <div className="drives">
          <div className="drives-yards" aria-hidden="true">{[50, 60, 70, 80, 90, 100].map((v) => <i key={v} className={v === 70 ? 'first' : undefined} style={{ left: `${(v - 50) * 2}%` }}><span>{v}</span></i>)}</div>
          {list.map((p, i) => (
            <a key={p.game_id} className="drv" href={matchHref(p.game_id)}>
              <span className="drv-id"><Helmet abbr={p.team.abbr} /><span><b>{p.team.nick}</b><span>{p.home ? 'reçoivent' : 'chez'} les {p.opponent.nick}</span><span>{when(p)}</span></span></span>
              <Run to={(p.prob - 50) * 2} paint={team(p.team.abbr).paint} rank={i} />
              <span className="drv-val"><b className="big">{pct(p.prob)}</b><span>Cote juste {odd(p.fair_odds)}</span></span>
              <span className="drv-facts"><b>{p.tier}.</b>{p.best_fr ? ` Meilleure cote française ${odd(p.best_fr.price)} (${book(p.best_fr.book)}), espérance ${signed(p.ev, 1, `${NB}%`)}.` : ''} Notre modèle {p.model_agrees ? 'confirme' : 'doute'}{NB}({pct(p.model_prob)}).</span>
            </a>
          ))}
        </div>
      ) : <p className="lead none">Aucun favori à 70 % ou plus cette semaine : tout est ouvert.</p>}
    </Sec>
  );
}

/* ---------- Cote juste : la règle, un exemple réel et les cotes intéressantes ---------- */
function Price({ p }) {
  const fair = p.fair_odds, best = p.best_fr.price, half = Math.max(0.25, Math.abs(fair - best) * 1.8), mid = (fair + best) / 2;
  const x = (o) => `${Math.max(4, Math.min(96, 50 + ((o - mid) / half) * 50))}%`;
  const labels = [[best, `${book(p.best_fr.book)}, meilleure cote française`], [fair, `cote juste pour ${pct1(p.prob)}`]].sort((a, b) => a[0] - b[0]);
  return (
    <div className="price" data-in="">
      <div role="img" aria-label={`Exemple : victoire des ${p.team.nick}, cote juste ${odd(fair)}, meilleure cote française ${odd(best)}`}>
        <div className="price-bar"><i className="lose" style={{ width: x(fair) }}><span>À perte</span></i><i className="win"><span>Intéressant</span></i><i className="fair" style={{ left: x(fair) }} /><i className="offer" style={{ left: x(best) }} /></div>
        <div className="price-lab">{labels.map(([o, text]) => <span key={text} style={{ left: x(o) }}><b className="big">{odd(o)}</b>{text}</span>)}</div>
      </div>
      <p className="small">Exemple réel de la semaine : victoire des {p.team.nick} {p.home ? 'contre' : 'chez'} les {p.opponent.nick}.</p>
    </div>
  );
}
function Fair({ value, example }) {
  const n = value?.length;
  return (
    <Sec cls="yellow">
      <div className="fair-grid">
        <div>
          <h2 className="display" data-in="">Comment lire la cote juste ?</h2>
          <p className="lead" data-in="">C’est la cote qui correspond exactement à la probabilité affichée : 1 divisé par la probabilité. Un pari n’est intéressant que si votre site de paris propose mieux. En dessous, il perd de l’argent sur la durée, même s’il gagne souvent.</p>
        </div>
        {example && <Price p={example} />}
        {value && (
          <div className="value" data-in="">
            <b className="big">{n}</b>
            <div>
              <h3>{n > 1 ? 'cotes françaises' : 'cote française'} <span className="nb">au-dessus</span> du juste prix cette semaine</h3>
              {n ? (
                <ul>
                  {value.map((v) => (
                    <li key={v.game_id + v.team.abbr}>
                      <a href={matchHref(v.game_id)}>Victoire des {v.team.nick} à {odd(v.price)} chez {book(v.book)}</a>. Probabilité {pct(v.prob)}, cote juste {odd(v.fair_odds)}, espérance {signed(v.ev, 1, `${NB}%`)}.
                      {v.stake_pct > 0 ? ` Mise prudente : ${num(v.stake_pct)}${NB}% de votre budget de jeu (quart de Kelly).` : ''}
                      {v.prob < 40 ? ' Outsider : il gagne rarement, la cote n’est rentable que sur la durée.' : ''}
                    </li>
                  ))}
                </ul>
              ) : <p>Les sites français proposent tous des cotes inférieures. Mieux vaut ne pas jouer que jouer à perte. Une cote est signalée quand elle dépasse d’au moins 3 % la cote juste, puis comparée à la cote de clôture dans le bilan.</p>}
            </div>
          </div>
        )}
      </div>
    </Sec>
  );
}

/* ---------- Buteurs à 40 % et plus ---------- */
function Scorers({ list }) {
  return (
    <Sec cls="chalk">
      <Head title={<>{list.length} {plural(list.length, 'buteur')} à 40{NB}% ou plus</>}>
        Joueurs à 40 % ou plus de marquer au moins un touchdown à la course ou à la réception.
        {uniq(list.map((s) => s.hist), 'label').filter((h) => h.n).map((h) => ` Cette saison, nos buteurs annoncés à ${typo(h.label)} ont marqué ${pct1(h.actual)} du temps (${int(h.n)} cas).`).join('')}
      </Head>
      <ol className="tds">
        {list.map((s) => (
          <li key={s.player_id || s.name} data-in="">
            <Shirt s={s} away={findGame(s.game_id)?.away.abbr === s.team} cls="md" />
            <span className="who"><b>{s.name}</b><span>{team(s.team).nick} contre {team(s.opponent).nick}, {s.season_tds}{NB}TD cette saison</span><Balls form={s.form} /></span>
            <span className="val"><b className="big">{pct(s.prob)}</b><span>Cote juste {odd(s.fair_odds)}</span></span>
            <span className="why">{s.form?.length ? `A marqué dans ${s.scored_last ?? s.form.filter((f) => f.td > 0).length} de ses ${s.form.length} derniers matchs${s.snap != null ? `, joue ${pct(s.snap)} des actions offensives` : ''}.` : ''}{s.status ? ' Statut incertain.' : ''}</span>
          </li>
        ))}
      </ol>
    </Sec>
  );
}

/* ---------- Ce que les études montrent ---------- */
function findings(st, s, sm) {
  const dv = st.devig, wo = st.wind_observed?.all, wf = st.wind_forecast;
  return [
    ['0,213', 'Les cotes du marché sont le meilleur prédicteur disponible.', 'Elles intègrent déjà la forme, les blessures, l’avantage du terrain et la météo. Sur 899 matchs, aucun mélange avec notre modèle n’a fait mieux que les cotes seules (score de Brier 0,213 contre 0,215) : l’écart est faible, mais rien ne justifie de s’en écarter.'],
    [`<${NB}0,04`, 'Forme récente et confrontations passées n’apportent rien de plus.', 'Utiles seuls, ils ne prédisent presque rien une fois les cotes connues (corrélation inférieure à 0,04 avec l’écart restant).'],
    dv?.shin && [pct1(dv.shin.dog_actual), 'La marge des bookmakers est retirée par la méthode de Shin.', `Sur ${int(dv.games)} matchs depuis 2012, les outsiders sous 25 % sont annoncés à ${pct1(dv.shin.dog_pred)} et gagnent ${pct1(dv.shin.dog_actual)} du temps (méthode simple : ${pct1(dv.prop?.dog_pred)} annoncés, ${pct1(dv.prop?.dog_actual)} réels).`],
    st.spread_sd && [num(st.spread_sd.best_sd, 2), 'Un écart de points se convertit en probabilité.', `L’écart-type est d’environ ${num(st.spread_sd.best_sd, 2)} points, mesuré sur ${int(st.spread_sd.games)} matchs depuis 2016. Nous utilisons 11,5 pour le modèle maison et la simulation des playoffs.`],
    ['2 %', 'Ne misez jamais beaucoup, même sur une bonne occasion.', 'La mise prudente correspond à un quart du critère de Kelly, plafonnée à 2 % du budget : assez pour profiter d’un avantage, sans tout perdre sur une série défavorable.'],
    [`1,5${NB}pt`, 'L’avantage du terrain a fondu.', 'Il vaut environ 1,5 point, contre 3 il y a quinze ans. Les bookmakers en tiennent déjà compte.'],
    ['QB', 'Le quarterback titulaire pèse plus que tout autre joueur.', 'Un changement de dernière minute peut faire basculer un match : vérifiez toujours les annonces avant de jouer. Si le quarterback prévu est forfait, nous prenons le suivant dans la hiérarchie de l’équipe.'],
    ['48,0 %', 'Le modèle de buteurs suit chaque joueur match par match.', `Il regarde ses courses et ses cibles près de l’en-but, son temps de jeu, ses touchdowns, son statut médical et la composition de l’équipe. Il se réajuste à chaque mise à jour${sm?.train_rows ? ` sur ${int(sm.train_rows)} prédictions passées` : ''}. Sur 375 matchs jamais vus, son buteur n° 1 a marqué 48,0 % du temps, contre 42,9 % avec l’ancien calcul : amélioration probable, à confirmer par le suivi réel.`],
    ['46,7 %', 'Pas de paris contre l’écart (handicap).', `Quand notre modèle s’éloigne des bookmakers d’au moins 3 points, il a eu raison dans 46,7 % des cas sur 210 matchs depuis 2023${s.ats_games ? ` (${s.ats_correct} sur ${s.ats_games} cette saison)` : ''}. Il en faudrait 52,4 % pour gagner de l’argent.`],
    wo?.n && [pct1(wo.under), 'Le vent fort réduit le nombre de points.', `Avec un vent observé de 19 km/h ou plus, le total est passé sous la ligne ${pct1(wo.under)} du temps depuis 2012 (${int(wo.n)} matchs, ±${num(wo.ci)} points).${wf?.windy?.n ? ` Avec le vent prévu : ${pct1(wf.windy.under)} sur ${int(wf.windy.n)} matchs (±${num(wf.windy.ci)}).` : ' L’effet avec le vent prévu est en cours de mesure.'} ${wf?.validated ? 'L’effet est assez net pour être signalé.' : 'Pas encore assez net pour un pronostic : les matchs venteux sont signalés et suivis dans le bilan.'}`],
  ].filter(Boolean);
}

export default function Pronostics() {
  const { picks: p, odds_source: src, studies = {}, scorer_model: sm } = D, s = D.bilan?.summary || {};
  const consensus = src?.type === 'consensus', rel = p?.reliability || [], sure = rel.find((r) => r.tier === 'Sûr' && r.games);
  return (
    <>
      <Photo img="ligne" title={<><span className="nb">Au-delà</span> de la ligne{NB}jaune</>} pos="78% 50%" cls="slim">
        <p>Pronostics, {inWeek} : les issues les plus probables, classées par fiabilité. Ce ne sont pas les paris les plus rentables, ce sont ceux qui ont le plus de chances de se réaliser.</p>
      </Photo>
      <Favourites list={p?.safest || []} safe={s.safe_picks} />
      <Fair value={consensus ? p?.value || [] : null} example={p?.safest?.find((x) => x.best_fr)} />
      {p?.scorers?.length > 0 && <Scorers list={p.scorers} />}
      {p?.coin_flips?.length > 0 && (
        <Sec cls="white">
          <Split title="Matchs à éviter" lede="Le favori a moins de 57 % de chances : c’est presque pile ou face.">
            <ul className="lines">
              {p.coin_flips.map((x) => (
                <li key={x.game_id}><Helmet abbr={x.team.abbr} /><span className="who"><b>{x.team.nick} contre {x.opponent.nick}</b></span><b>{pct(x.prob)}</b><a href={matchHref(x.game_id)}>Analyse</a></li>
              ))}
            </ul>
          </Split>
        </Sec>
      )}
      {sure && (
        <Sec cls="dark">
          <Split title={`Annoncé ${pct1(sure.predicted)}, gagné ${pct1(sure.actual)}`} lede="Probabilité annoncée et taux de réussite réel du favori, sur tous les matchs NFL depuis 2012.">
            <Calib lo={50} rows={rel.map((r) => ({ ...r, label: `${r.tier}, ${Math.round(r.min * 100)}${NB}% et plus`, n: r.games }))} />
            {s.scorer_tiers?.some((t) => t.n) && <><h3 className="display sub" data-in="">Et les buteurs, cette saison</h3><Calib rows={s.scorer_tiers} /></>}
          </Split>
        </Sec>
      )}
      <Sec cls="chalk">
        <Head title="Ce qui compte vraiment">Chaque facteur a été testé sur 899 matchs (saisons 2023 à 2026), en vérifiant ce qu’il apporte en plus des cotes. Certains ne servent à rien, et nous le disons aussi.</Head>
        <ul className="finds">{findings(studies, s, sm).map(([f, h, t]) => <li key={h} data-in=""><b className="big">{f}</b><div><h3>{h}</h3><p>{t}</p></div></li>)}</ul>
        <p className="fine">{consensus ? `Probabilités : médiane de ${src.books} bookmakers, en ne gardant que ceux dont la marge ne dépasse pas 6 % (marge retirée par la méthode de Shin).` : 'Probabilités calculées sur les cotes de référence nflverse, marge retirée par la méthode de Shin.'}</p>
      </Sec>
      <Risk />
    </>
  );
}
