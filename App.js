import React, { useState, useEffect } from 'react';
import { View, BackHandler } from 'react-native';
import { Text } from './Type';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { LangProvider, useI18n } from './i18n';
import { TabBar, C, nav } from './ui';
import HomeScreen from './HomeScreen';
import ExploreScreen from './ExploreScreen';
import ListingDetailScreen from './ListingDetailScreen';
import ReservationScreen from './ReservationScreen';
import ReelsScreen from './ReelsScreen';
import QuartierScreen from './QuartierScreen';
import PaymentScreen from './PaymentScreen';
import ConfirmationScreen, { sendOnWhatsApp } from './ConfirmationScreen';
import ReservationsScreen from './ReservationsScreen';
import FavoritesScreen from './FavoritesScreen';
import ProfileScreen from './ProfileScreen';
import { StoreProvider, useStore } from './store';
import { AuthProvider } from './auth';
import { ListingsProvider } from './listings';
import { FilterProvider } from './Filters';
import AuthFlow from './AuthScreens';
import AddScreen from './AddScreen';
import QuartiersScreen from './QuartiersScreen';
import { RecentScreen, MineScreen } from './ProfileSubScreens';
import { Linking } from 'react-native';
import { WHATSAPP_NUMBER } from './config';
import { DatesScreen, GuestsScreen } from './TripScreens';
import { blockedSet } from './trip';

function Root() {
  const { t, lang } = useI18n();
  const [tab, setTab] = useState('home');
  const [type, setType] = useState('all');
  const [detail, setDetail] = useState(null); // opened listing
  const { addReservation } = useStore();
  const [payment, setPayment] = useState(null); // { listing, payload } payment page after a complete reservation
  const [sent, setSent] = useState(null); // request just sent → confirmation page
  const [showQuartiers, setShowQuartiers] = useState(false); // "Voir tout" list of every neighbourhood
  const [quartier, setQuartier] = useState(null); // neighbourhood page (Bonapriso, Bali...)
  const [reels, setReels] = useState(null); // { list, index } TikTok-style feed opened from Explore
  const [auth, setAuth] = useState(null); // { mode: 'signup' | 'login', after?: () => void } account creation / login flow
  const [focusKey, setFocusKey] = useState(0);
  const [booking, setBooking] = useState(null); // listing shown on the reservation page
  const [trip, setTrip] = useState({ start: null, end: null, guests: 0 });
  const [flow, setFlow] = useState(null); // { step: 'dates' | 'guests', listing }
  // tapping the avatar in any header opens the Profile tab (closing whatever is on top)
  nav.toProfile = () => { setBooking(null); setDetail(null); setFlow(null); setReels(null); setQuartier(null); setPayment(null); setSent(null); setShowQuartiers(false); setTab('profile'); };
  const closeAll = (to) => { setSent(null); setPayment(null); setBooking(null); setDetail(null); setReels(null); setQuartier(null); setShowQuartiers(false); setTab(to); };
  const submitRequest = ({ listing, payload }, opts) => {
    const r = addReservation({ listing, checkIn: payload.checkIn, checkOut: payload.checkOut, guests: payload.guests });
    setTrip({ start: null, end: null, guests: 0 }); // the next booking starts empty
    setPayment(null); setBooking(null); setSent(r); // Back can never send the same request twice
    if (opts?.whatsapp) sendOnWhatsApp(r, t, lang);
  };
  const startFlow = (step, listing = null) => setFlow({ step, listing });

  useEffect(() => {
    if (!sent && !detail && !booking && !flow && !reels && !quartier && !payment && !auth && !showQuartiers) return;
    const sub = BackHandler.addEventListener('hardwareBackPress', () => { if (auth) setAuth(null); else if (sent) closeAll('explore'); else if (payment) setPayment(null); else if (flow) setFlow(null); else if (booking) setBooking(null); else if (detail) setDetail(null); else if (reels) setReels(null); else if (quartier) setQuartier(null); else setShowQuartiers(false); return true; });
    return () => sub.remove();
  }, [sent, detail, booking, flow, reels, quartier, payment, auth, showQuartiers]);

  // Account creation / login. Opened from the payment page (before WhatsApp) or from the Profile tab.
  if (auth) {
    const close = () => setAuth(null);
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: C.white }} edges={['top', 'bottom']}>
        <StatusBar style="dark" />
        <AuthFlow
          mode={auth.mode} onClose={close} listing={auth.listing}
          onDone={() => { const a = auth.after; close(); a?.(); }} // logged in → continue the reservation
          onExplore={() => { close(); setPayment(null); setBooking(null); setDetail(null); setTab('explore'); }}
          onSupport={() => { const a = auth.after; close(); if (a) a({ whatsapp: true }); else Linking.openURL(`https://wa.me/${WHATSAPP_NUMBER}`).catch(() => {}); }}
        />
      </SafeAreaView>
    );
  }

  if (sent) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: C.white }} edges={['top', 'bottom']}>
        <StatusBar style="dark" />
        <ConfirmationScreen reservation={sent} onClose={() => closeAll('explore')} onMine={() => closeAll('bookings')} />
      </SafeAreaView>
    );
  }

  if (payment) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: C.white }} edges={['top', 'bottom']}>
        <StatusBar style="dark" />
        <PaymentScreen listing={payment.listing} payload={payment.payload} onBack={() => setPayment(null)} onNeedAuth={(after) => setAuth({ mode: 'signup', after, listing: payment.listing })} onSubmit={(_, opts) => submitRequest(payment, opts)} />
      </SafeAreaView>
    );
  }

  if (flow) {
    const l = flow.listing;
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: C.white }} edges={['top', 'bottom']}>
        <StatusBar style="dark" />
        {flow.step === 'dates' ? (
          <DatesScreen
            start={trip.start} end={trip.end} blocked={blockedSet(l)} onClose={() => setFlow(null)}
            onApply={(start, end) => {
              setTrip((p) => ({ ...p, start, end }));
              if (!trip.guests) setFlow({ step: 'guests', listing: l }); // guests still missing → ask next
              else { if (l) setBooking(l); setFlow(null); }
            }}
          />
        ) : (
          <GuestsScreen
            value={trip.guests} max={(l && l.maxGuests) || 16} onClose={() => setFlow(null)}
            onApply={(guests) => {
              setTrip((p) => ({ ...p, guests }));
              if (!(trip.start && trip.end)) setFlow({ step: 'dates', listing: l }); // dates still missing → ask next
              else { if (l) setBooking(l); setFlow(null); }
            }}
          />
        )}
      </SafeAreaView>
    );
  }

  if (booking) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: C.white }} edges={['top', 'bottom']}>
        <StatusBar style="dark" />
        <ReservationScreen listing={booking} onBack={() => setBooking(null)} trip={trip} onFlow={startFlow} onPay={(payload) => setPayment({ listing: booking, payload })} />
      </SafeAreaView>
    );
  }

  if (detail) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: C.white }} edges={['top', 'bottom']}>
        <StatusBar style="dark" />
        <ListingDetailScreen listing={detail} onBack={() => setDetail(null)} onDetails={setBooking} />
      </SafeAreaView>
    );
  }

  // TikTok-style feed. "Voir le logement" goes straight to the reservation page; Back returns to the feed.
  if (reels) {
    return (
      <View style={{ flex: 1, backgroundColor: '#000' }}>
        <StatusBar style="light" />
        <ReelsScreen
          listings={reels.list} startIndex={reels.index} onClose={() => setReels(null)}
          onSeeFavs={() => { setReels(null); setTab('favs'); }}
          onDetails={(l, i) => { setReels((r) => ({ ...r, index: i })); setBooking(l); }}
        />
      </View>
    );
  }

  // Neighbourhood page, opened from a quartier card on Home or Explore.
  if (quartier) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: C.white }} edges={['top', 'bottom']}>
        <StatusBar style="dark" />
        <View style={{ flex: 1 }}>
          <QuartierScreen
            quartier={quartier} onBack={() => setQuartier(null)}
            onOpen={(l, list) => setReels({ list, index: Math.max(0, list.indexOf(l)) })}
          />
        </View>
        <TabBar active="explore" onChange={(k) => { setQuartier(null); setShowQuartiers(false); setTab(k); }} />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: C.white }} edges={['top', 'bottom']}>
      <StatusBar style="dark" />
      <View style={{ flex: 1 }}>
        {(tab === 'home' || tab === 'explore') && showQuartiers && <QuartiersScreen onBack={() => setShowQuartiers(false)} onPick={setQuartier} />}
        {tab === 'home' && !showQuartiers && <HomeScreen go={setTab} setType={setType} onOpen={(l, list) => setReels({ list, index: Math.max(0, list.indexOf(l)) })} onQuartier={setQuartier} onSeeQuartiers={() => setShowQuartiers(true)} onSearch={() => { setTab('explore'); setFocusKey((k) => k + 1); }} />}
        {tab === 'explore' && !showQuartiers && <ExploreScreen onSeeQuartiers={() => setShowQuartiers(true)} type={type} setType={setType} onQuartier={setQuartier} onOpen={(l, list) => setReels({ list, index: Math.max(0, list.indexOf(l)) })} focusKey={focusKey} trip={trip} onFlow={startFlow} />}
        {tab === 'bookings' && <ReservationsScreen onBack={() => setTab('home')} onOpen={setDetail} />}
        {tab === 'add' && <AddScreen onNeedAuth={(after) => setAuth({ mode: 'signup', after })} />}
        {tab === 'favs' && <FavoritesScreen onBack={() => setTab('profile')} onOpen={(l, list) => setReels({ list, index: Math.max(0, list.indexOf(l)) })} />}
        {tab === 'recent' && <RecentScreen onBack={() => setTab('profile')} onOpen={(l, list) => setReels({ list, index: Math.max(0, list.indexOf(l)) })} />}
        {tab === 'mine' && <MineScreen onBack={() => setTab('profile')} onAdd={() => setTab('add')} />}
        {tab === 'profile' && <ProfileScreen onBack={() => setTab('home')} go={setTab} onAuth={(mode) => setAuth({ mode })} />}
      </View>
      <TabBar active={['favs', 'recent', 'mine'].includes(tab) ? 'profile' : tab} onChange={(k) => { setShowQuartiers(false); setTab(k); }} />
    </SafeAreaView>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <LangProvider><AuthProvider><ListingsProvider><StoreProvider><FilterProvider><Root /></FilterProvider></StoreProvider></ListingsProvider></AuthProvider></LangProvider>
    </SafeAreaProvider>
  );
}
