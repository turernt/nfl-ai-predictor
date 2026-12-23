import { Helmet, Spark, TeamLink } from '@/components/bits';
import { Head, Sec, Stat } from '@/components/ui';
import { seasons } from '@/lib/data';
import { NB, chance, dateFr, int, num, rate, signed } from '@/lib/format';

export const metadata = { title: 'Archives des saisons' };

function Season({ year, s }) {
  const tr = s.tracking || {}, sc = tr.scorers, v = tr.value, sim = s.simulation, list = s.teams || [];
  return (
    <Sec cls="chalk">
      <Head title={`Saison ${year}`}>État après la semaine {Math.max(1, s.week - 1)}, mis à jour le {dateFr(s.updated_at, { day: 'numeric', month: 'long', year: 'numeric' })}.</Head>
      <div className="stats four">
        <Stat v={rate(tr.correct, tr.settled)} label="Pronostics publiés">{tr.correct ?? 0} sur {tr.settled ?? 0}, Brier {num(tr.brier, 3)}.</Stat>
        <Stat v={rate(sc?.hits, sc?.n)} label="Buteurs affichés">{sc?.n ? `${sc.hits} sur ${int(sc.n)}, ${num(sc.expected, 0)} attendus.` : 'Aucun suivi.'}</Stat>
        {v?.settled ? <Stat v={signed(v.units, 2, `${NB}€`)} label="Cotes signalées">{v.n} signalées, clôture {signed(v.clv_avg, 1, `${NB}%`)}.</Stat> : <Stat v={v?.n ?? 0} label="Cotes signalées">Au-dessus du juste prix.</Stat>}
        <Stat v={rate(sim?.correct, sim?.games)} label="Simulation rétrospective">{sim?.correct ?? 0} sur {sim?.games ?? 0}.</Stat>
      </div>
      <div className="two arch">
        {[...new Set(list.map((t) => t.conf))].sort().map((c) => (
          <div key={c}>
            <h3 className="display sub">{c}</h3>
            <ul className="lines">
              {list.filter((t) => t.conf === c).sort((a, b) => (b.playoff ?? 0) - (a.playoff ?? 0)).map((t) => (
                <li key={t.abbr}><Helmet abbr={t.abbr} /><span className="who"><TeamLink t={t} /><span>{t.record}</span></span><Spark values={(t.history || []).map((x) => x[1])} w={90} h={24} /><b>{chance(t.playoff)}</b></li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </Sec>
  );
}

export default function Archives() {
  const years = Object.keys(seasons).sort((a, b) => b - a);
  return (
    <>
      <header className="plain">
        <h1 className="display">Archives des saisons</h1>
        <p>{years.length ? 'Le bilan réel de chaque saison et l’évolution des chances de playoffs, conservés d’une année à l’autre.' : 'Aucune saison archivée pour l’instant.'}</p>
      </header>
      {years.map((y) => <Season key={y} year={y} s={seasons[y]} />)}
    </>
  );
}
