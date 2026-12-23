/** @type {import('next').NextConfig} */
const nextConfig = {
  images: { unoptimized: true },
  // Images du site : gardées 30 jours par le navigateur (changer le nom du fichier pour les remplacer)
  headers: async () => [{ source: '/img/:path*', headers: [{ key: 'Cache-Control', value: 'public, max-age=2592000, stale-while-revalidate=86400' }] }],
};
export default nextConfig;
