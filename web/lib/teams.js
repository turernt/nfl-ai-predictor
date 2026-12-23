// Couleurs des équipes (nflverse), ajustées pour rester lisibles sur la pelouse et dans les pages.
// Dans l’ordre : maillot à domicile, encre posée dessus, accent, peinture au sol (si différente du maillot)
const COLORS = {
  ARI: ['#97233F', '#fff', '#FFB612'], ATL: ['#A71930', '#fff', '#101010'], BAL: ['#2c1b85', '#fff', '#c49a1c'],
  BUF: ['#0a3fa6', '#fff', '#e0203f'], CAR: ['#0085CA', '#fff', '#101010', '#0079b8'], CHI: ['#0f1d3b', '#fff', '#E64100', '#13264e'],
  CIN: ['#FB4F14', '#101010', '#101010'], CLE: ['#ff4a0a', '#311D00', '#311D00'], DAL: ['#0b2f66', '#fff', '#b9c3ca', '#0e3a7e'],
  DEN: ['#FB4F14', '#0a2348', '#0a2348'], DET: ['#0076B6', '#fff', '#c3cacf'], GB: ['#1d4a3a', '#fff', '#FFB612', '#0f3529'],
  HOU: ['#03263a', '#fff', '#d0213f', '#a71930'], IND: ['#0a3b80', '#fff', '#c3cacf'], JAX: ['#006778', '#fff', '#d7a22a'],
  KC: ['#E31837', '#fff', '#FFB612'], LA: ['#0b46b8', '#fff', '#FFD100'], LAC: ['#0f86d2', '#fff', '#ffc20e'],
  LV: ['#111314', '#fff', '#b4bbbf'], MIA: ['#008E97', '#fff', '#F58220'], MIN: ['#4F2683', '#fff', '#FFC62F'],
  NE: ['#0a2a57', '#fff', '#d5133a'], NO: ['#121212', '#dcc190', '#d9bd83'], NYG: ['#12329a', '#fff', '#c01c38'],
  NYJ: ['#0b5a43', '#fff', '#ffffff', '#083b2d'], PHI: ['#00606b', '#fff', '#c3cacf', '#00505a'], PIT: ['#141414', '#FFB612', '#FFB612'],
  SEA: ['#0a2a57', '#fff', '#69be28'], SF: ['#AA0000', '#fff', '#d1b57c'], TB: ['#b3152e', '#fff', '#322F2B'],
  TEN: ['#3f8ecb', '#fff', '#0c2340', '#2f7fbe'], WAS: ['#6a1717', '#fff', '#FFB612'],
};
export const colors = (abbr) => {
  const [c, ink, accent, paint] = COLORS[abbr] || ['#2b4a3a', '#fff', '#ffd21a'];
  return { c, ink, accent, paint: paint || c };
};
// Encre du maillot blanc (à l’extérieur) : la couleur de l’équipe, noire pour les Saints
export const awayInk = (abbr) => (abbr === 'NO' ? '#121212' : colors(abbr).c);

// Fond d’en-tête d’équipe : assombri juste assez pour que le petit texte blanc se lise (contraste 4,6)
const lum = (c) => c.map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; })
  .reduce((s, v, i) => s + v * [0.2126, 0.7152, 0.0722][i], 0);
export function deep({ c: hex, ink }) {
  if (ink !== '#fff') return hex;
  let c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  while (1.05 / (lum(c) + 0.05) < 4.6) c = c.map((v) => v * 0.97);
  return `rgb(${c.map(Math.round).join(',')})`;
}
