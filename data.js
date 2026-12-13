// Sample data — replace with your backend calls.
// Add real photos any time: image: require('./assets/bonapriso.jpg') or { uri: 'https://...' }
export const QUARTIERS = [
  { id: 'bonapriso', image: require('./assets/quartiers/bonapriso.jpg'), name: 'Bonapriso', count: 120, art: 'bonapriso' },
  { id: 'akwa', image: require('./assets/quartiers/akwa.jpg'), name: 'Akwa', count: 98, art: 'akwa' },
  { id: 'bali', image: require('./assets/quartiers/bali.jpg'), name: 'Bali', count: 64, art: 'bali' },
  { id: 'yassa', image: require('./assets/quartiers/yassa.jpg'), name: 'Yassa', count: 52, art: 'yassa' },
  { id: 'bonanjo', name: 'Bonanjo', count: 41, art: 'akwa' },
  { id: 'deido', name: 'Deido', count: 37, art: 'bali' },
  { id: 'makepe', name: 'Makepe', count: 29, art: 'yassa' },
];
export const LISTINGS = [
  {
    id: '1', type: 'apartment', quartier: 'Bonapriso', bed: 2, bath: 2, area: 85, extra: 'wifi', price: 45000, duration: '1:30', room: 'living',
    eq: ['wifi', 'ac', 'gen', 'water', 'park', 'sec', 'kit', 'tv', 'hot', 'bal'], // equipment of this demo home
    image: require('./assets/living.jpg'), // real photo (cards + hero)
    videos: [
      { id: 'in', label: 'videoInside', src: require('./assets/interior.mp4'), image: require('./assets/living.jpg'), total: 75 },
      { id: 'out', label: 'videoOutside', art: 'bonapriso', src: null, total: 10 }, // exterior video: add yours later
    ],
    photos: [
      { image: require('./assets/living.jpg') }, { room: 'bedroom' }, { room: 'kitchen' }, { room: 'bath' }, { room: 'balcony' },
      { room: 'dining' }, { room: 'bedroom2' }, { room: 'hall' }, { room: 'terrace' },
      { image: require('./assets/quartiers/bonapriso.jpg') }, // the neighbourhood
    ],
  },
  { id: '2', type: 'studio', quartier: 'Akwa', bed: 1, bath: 1, area: 35, extra: 'ac', price: 30000, duration: '0:45', room: 'bedroom',
    videos: [ // real interior video (vertical, 27 s); the exterior video is still a placeholder
      { id: 'in', label: 'videoInside', src: require('./assets/video2.mp4'), image: require('./assets/video2.jpg'), total: 27 },
      { id: 'out', label: 'videoOutside', art: 'bonapriso', src: null, total: 10 },
    ],
  },
  { id: '3', type: 'apartment', quartier: 'Bali', bed: 3, bath: 2, area: 110, extra: 'wifi', price: 60000, duration: '2:10', room: 'living' },
  { id: '4', type: 'room', quartier: 'Yassa', bed: 1, bath: 1, area: 18, extra: 'wifi', price: 15000, duration: '0:30', room: 'bedroom' },
];
export const TOTAL_FOUND = 86; // replace with the total returned by your API
export const fmt = (n) => n.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ') + ' FCFA';

// ---- Neighbourhood pages (demo data: replace with your backend) ---------------------------
// [apartments, studios, rooms] totals per neighbourhood, and a price factor for the demo listings.
const QC = { Bonapriso: [18, 6, 4], Akwa: [14, 8, 5], Bali: [9, 5, 3], Yassa: [6, 4, 5], Bonanjo: [10, 4, 2], Deido: [7, 6, 4], Makepe: [5, 3, 5] };
const QF = { Bonapriso: 1, Akwa: 0.9, Bali: 1.1, Yassa: 0.6, Bonanjo: 1.2, Deido: 0.7, Makepe: 0.65 };
const TEMPLATES = [ // type, price, bed, bath, area, extra, duration, room, title variant (sx)
  ['studio', 30000, 1, 1, 40, 'wifi', '1:08', 'bedroom', -1],
  ['apartment', 55000, 2, 2, 100, 'wifi', '1:20', 'living', 0],
  ['apartment', 50000, 2, 2, 90, 'ac', '0:58', 'living', 1],
  ['studio', 28000, 1, 1, 32, 'wifi', '0:50', 'bedroom', 2],
  ['room', 15000, 1, 1, 18, 'wifi', '0:35', 'bedroom', -1],
];
export const quartierCounts = (name) => {
  const [apartment, studio, room] = QC[name] || [10, 4, 2];
  return { all: apartment + studio + room, apartment, studio, room };
};
export const listingsOfQuartier = (name) => [
  ...LISTINGS.filter((l) => l.quartier === name),
  ...TEMPLATES.map(([type, price, bed, bath, area, extra, duration, room, sx], i) => ({
    id: `${name}-x${i}`, type, quartier: name, bed, bath, area, extra, duration, room, sx,
    price: Math.round((price * (QF[name] || 1)) / 500) * 500,
  })),
];

// ---- helpers shared by the screens (work for demo listings and for listings coming from the API) ----
// A listing from the API has `title` and real flags (hasWifi / hasAc); `area` can be null.
export const listingTitle = (l, t) => (l.title ? l.title
  : l.sx != null && l.sx >= 0
    ? `${t(l.type === 'apartment' ? 'titleApt' : l.type === 'studio' ? 'titleStudio' : 'titleRoom')} ${t('sx' + l.sx)}`
    : t(l.type === 'apartment' ? 'aptIn' : l.type === 'studio' ? 'studioIn' : 'roomIn', { q: l.quartier }));
export const areaTxt = (l) => (l.area ? `${l.area} m²` : '— m²');
export const extraList = (l) => (l.fromApi ? [l.hasWifi && 'wifi', l.hasAc && 'ac'].filter(Boolean) : l.extra ? [l.extra] : []);
