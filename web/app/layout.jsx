import localFont from 'next/font/local';
import './globals.css';
import Endzone from '@/client/Endzone';
import Navigation from '@/client/Navigation';
import Topbar from '@/client/Topbar';
import { D, games } from '@/lib/data';
import { dateFr } from '@/lib/format';

// Anybody : police variable (largeur 50 à 150), étirée selon les yards gagnés. Barlow : texte courant.
const anybody = localFont({
  src: './fonts/anybody.woff2', weight: '100 900', variable: '--any', adjustFontFallback: false, fallback: ['Arial Narrow', 'Impact', 'sans-serif'],
  declarations: [{ prop: 'font-stretch', value: '50% 150%' }],
});
const barlow = localFont({
  src: [
    { path: './fonts/barlow-400.woff2', weight: '400' },
    { path: './fonts/barlow-500.woff2', weight: '500' },
    { path: './fonts/barlow-600.woff2', weight: '600' },
  ],
  variable: '--text', fallback: ['system-ui', 'sans-serif'],
});

export const metadata = {
  metadataBase: new URL(process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : 'http://localhost:3000'),
  title: { default: 'Arthur Analytics, prédictions NFL', template: '%s | Arthur Analytics' },
  description: 'Probabilités de victoire, scores projetés et buteurs probables pour chaque match NFL, recalculés chaque semaine.',
  openGraph: { siteName: 'Arthur Analytics', locale: 'fr_FR', type: 'website' },
  // Usage personnel : le site n'est pas proposé aux moteurs de recherche
  robots: { index: false, follow: false },
};
export const viewport = { themeColor: '#06120c' };

// Active les apparitions au défilement ; si le JavaScript du site ne démarre pas, tout s’affiche sans elles
const START = "(function(c){c.add('js');setTimeout(function(){window.__aa||c.remove('js')},5000)})(document.documentElement.classList)";

export default function RootLayout({ children }) {
  const kickoffs = games.filter((g) => g.ts && g.status === 'upcoming').sort((a, b) => a.ts - b.ts).map((g) => ({ ts: g.ts, href: g.href }));
  return (
    <html lang="fr" className={`${anybody.variable} ${barlow.variable}`} suppressHydrationWarning>
      <head><script dangerouslySetInnerHTML={{ __html: START }} /></head>
      <body>
        <a className="skip" href="#contenu">Aller au contenu</a>
        <Topbar kickoffs={kickoffs} at={D.generated_at} />
        <main id="contenu" tabIndex={-1}>{children}</main>
        <footer className="endzone">
          <div className="ez-turf"><Endzone /></div>
          <div className="foot">
            <p>Données nflverse, mises à jour le {dateFr(D.generated_at, { day: 'numeric', month: 'long', year: 'numeric' })}. Prédictions statistiques à titre informatif, pas des conseils de pari. Site personnel, non affilié à la NFL.</p>
            <p>Jouer comporte des risques : endettement, isolement, dépendance. Pour être aidé, appelez le 09 74 75 13 13 (appel non surtaxé). Interdit aux mineurs.</p>
            <nav aria-label="Pied de page"><a href="/">Matchs</a><a href="/pronostics">Pronostics</a><a href="/saison">Playoffs</a><a href="/bilan">Bilan</a><a href="/archives">Archives</a><a href="/mentions-legales">Mentions légales</a></nav>
          </div>
        </footer>
        <Navigation />
      </body>
    </html>
  );
}
