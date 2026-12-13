import React, { createContext, useContext, useRef, useState } from 'react';
import { LISTINGS } from './data';

// Favourites + reservations shared by every screen.
// Demo data only: replace the initial state and the two functions with calls to your backend.
const Ctx = createContext(null);

const demo = (i, checkIn, checkOut, guests, status) => ({
  id: `demo-${i}`, listing: LISTINGS[i], checkIn, checkOut, guests, status, // status: pending | confirmed | cancelled
});

export function StoreProvider({ children }) {
  const [favs, setFavs] = useState({}); // id -> listing
  const [likes, setLikes] = useState({}); // id -> true: heart on the video feed (separate from favourites)
  const toggleLike = (l) => setLikes((m) => { const n = { ...m }; if (n[l.id]) delete n[l.id]; else n[l.id] = true; return n; });
  const [recent, setRecent] = useState([]); // recently viewed listings (newest first)
  const pushRecent = (l) => setRecent((r) => [l, ...r.filter((x) => x.id !== l.id)].slice(0, 6));
  const [reservations, setReservations] = useState([
    demo(0, '2026-12-12', '2026-12-18', 2, 'pending'),
    demo(1, '2026-11-05', '2026-11-07', 1, 'confirmed'),
    demo(3, '2026-11-20', '2026-11-25', 2, 'cancelled'),
  ]);
  const toggleFav = (l) => setFavs((m) => { const n = { ...m }; if (n[l.id]) delete n[l.id]; else n[l.id] = l; return n; });
  // Saves the request and returns it. DEMO reference number: your backend must create the real one.
  const nextRef = useRef(125);
  const addReservation = (r) => {
    const saved = { id: `r-${Date.now()}`, status: 'pending', ref: `DOU-${String(nextRef.current++).padStart(6, '0')}`, ...r };
    setReservations((list) => [saved, ...list]); // <- also save on your backend
    return saved;
  };
  return (
    <Ctx.Provider value={{ likes, isLiked: (l) => !!likes[l.id], toggleLike, favs, isFav: (l) => !!favs[l.id], toggleFav, favList: Object.values(favs), reservations, addReservation, recent, pushRecent }}>
      {children}
    </Ctx.Provider>
  );
}
export const useStore = () => useContext(Ctx);
