import { Arrow } from '@/components/bits';

export const metadata = { title: 'Page introuvable' };

export default function NotFound() {
  return (
    <header className="plain lost">
      <h1 className="display">Hors du terrain</h1>
      <p>Cette page n’existe pas ou plus. Les matchs d’une ancienne saison ne sont pas conservés.</p>
      <a className="btn" href="/">Voir les matchs <Arrow /></a>
    </header>
  );
}
