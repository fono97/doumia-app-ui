import { API_BASE, API_CITY, API_PAGE_SIZE, API_TIMEOUT_MS } from './config';
import { QUARTIERS } from './data';

// GET {API_BASE}/listings?page=0&size=10&city=Douala  ->  { content: [...], page, size, totalElements, totalPages, first, last }
const TYPES = { APARTMENT: 'apartment', STUDIO: 'studio', ROOM: 'room' };

// Converts one item of `content` into the listing shape used by the screens.
export function mapListing(dto) {
  const cover = dto.coverPhotoUrl ? { uri: dto.coverPhotoUrl } : undefined;
  const q = QUARTIERS.find((x) => x.name === dto.neighborhood);
  return {
    id: String(dto.listingId),
    fromApi: true,
    title: dto.title,
    type: TYPES[dto.meubleType] || 'apartment',
    quartier: dto.neighborhood,
    city: dto.city,
    bed: dto.bedroomcount ?? 0,
    bath: dto.bathroomcount ?? 0,
    area: dto.sizeSqm ?? null,
    hasWifi: !!dto.hasWifi,
    hasAc: !!dto.hasAc,
    extra: dto.hasWifi ? 'wifi' : dto.hasAc ? 'ac' : null,
    price: Number(dto.pricePerNight) || 0,
    currency: dto.currencyCode || 'XAF',
    duration: null, // the summary does not return the video length
    image: cover,
    art: q?.art || 'akwa',
    // one interior video (the API returns a single videoUrl) + the exterior one still empty
    videos: dto.videoUrl
      ? [
          { id: 'in', label: 'videoInside', src: { uri: dto.videoUrl }, image: cover, total: 0 },
          { id: 'out', label: 'videoOutside', art: q?.art || 'akwa', src: null, total: 0 },
        ]
      : undefined,
    photos: cover ? [{ image: cover }] : undefined,
  };
}

export async function fetchListingsPage({ page = 0, size = API_PAGE_SIZE, city = API_CITY } = {}) {
  const ctl = new AbortController();
  const timer = setTimeout(() => ctl.abort(), API_TIMEOUT_MS);
  try {
    const res = await fetch(`${API_BASE}/listings?page=${page}&size=${size}&city=${encodeURIComponent(city)}`, { signal: ctl.signal, headers: { Accept: 'application/json' } });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const json = await res.json();
    return {
      items: (json.content || []).map(mapListing),
      page: json.page ?? page,
      total: json.totalElements ?? 0,
      last: json.last ?? true,
      status: res.status,
    };
  } finally {
    clearTimeout(timer);
  }
}
