import React, { useState } from 'react';
import { View, ScrollView, Pressable, StyleSheet, Modal, Linking, Share, useWindowDimensions } from 'react-native';
import { Text } from './Type';
import { GoogleMaps, Icon, Solid, Sym } from './Icons';
import { useI18n } from './i18n';
import { FILL, Pic } from './Art';
import { areaTxt, fmt, LISTINGS, listingTitle } from './data';
import { C, BackButton, BrandMark, PlayMark, Pulse, SealBadge, TripRow } from './ui';
import { rangeLabel, nightsBetween as nb } from './trip';
import { DEFAULT_PHOTOS, DEFAULT_VIDEOS, Gallery } from './ListingDetailScreen';
import { EQ, EQ_ICON, eqOf } from './Filters';
import { useStore } from './store';
import { SHARE_BASE } from './config';
import Shine from './Shine';

// Every flag of the detail response (ListingDetailsResponse). `l.meuble` / `l.building` hold the real booleans once the detail API is wired; demo values otherwise.
const AM_HOME = [['hasLivingRoom', '🛋️', 'Salon', 'Living room'], ['hasKitchen', '🍳', 'Cuisine', 'Kitchen'], ['hasBalcony', '🌇', 'Balcon', 'Balcony'], ['hasWashingMachine', '🧺', 'Machine à laver', 'Washing machine'], ['hasAc', '❄️', 'Climatisation', 'Air conditioning'], ['hasWifi', '📶', 'Wi-Fi', 'Wi-Fi'], ['hasHotWater', '🚿', 'Eau chaude', 'Hot water'], ['hasRefrigerator', '🧊', 'Réfrigérateur', 'Refrigerator'], ['hasTv', '📺', 'TV', 'TV'], ['hasMicrowave', '♨️', 'Micro-ondes', 'Microwave'], ['hasIron', '👔', 'Fer à repasser', 'Iron']];
const AM_BLD = [['hasParking', '🚗', 'Parking', 'Parking'], ['hasSecurity', '🛡️', 'Sécurité 24h/24', '24/7 security'], ['hasGym', '🏋️', 'Salle de sport', 'Gym'], ['hasSwimmingPool', '🏊', 'Piscine', 'Swimming pool'], ['hasPartyRoom', '🎉', 'Salle des fêtes', 'Party room'], ['hasElevator', '🛗', 'Ascenseur', 'Elevator'], ['hasGenerator', '⚡', 'Groupe électrogène', 'Generator'], ['hasWaterBackup', '💧', 'Réservoir d’eau', 'Water backup'], ['hasSolarPower', '☀️', 'Énergie solaire', 'Solar power']];
// Same equipment as in the filters, so both always agree.
const EQ_OF = { hasWifi: 'wifi', hasAc: 'ac', hasGenerator: 'gen', hasWaterBackup: 'water', hasHotWater: 'hot', hasParking: 'park', hasSecurity: 'sec', hasKitchen: 'kit', hasTv: 'tv', hasBalcony: 'bal', hasElevator: 'lift' };
const demoFlag = (l, j, g) => { const i = Math.max(0, LISTINGS.findIndex((x) => x.id === l.id)); return g ? ((i * 3 + j * 5) % 7) < 4 : ((i + j * 2) % 5) !== 3 && !(i === 3 && j % 2 === 0); };
function AmenitiesSheet({ l, onClose }) {
  const { lang } = useI18n();
  const fr = lang === 'fr';
  const sec = (title, list, src, g) => (
    <>
      <Text style={s.amSec}>{title}</Text>
      <View style={s.amGrid}>
        {list.map((a, j) => {
          const on = src ? !!src[a[0]] : EQ_OF[a[0]] ? eqOf(l).includes(EQ_OF[a[0]]) : demoFlag(l, j, g);
          return (
            <View key={a[0]} style={[s.amItem, !on && s.amOff]}>
              <Text style={[{ fontSize: 12.5 }, !on && { opacity: 0.4 }]}>{a[1]}</Text>
              <Text style={[s.amTxt, !on && { textDecorationLine: 'line-through', fontWeight: '500', color: '#999' }]}>{fr ? a[2] : a[3]}</Text>
              <Sym n={on ? 'check' : 'close'} size={12.5} color={on ? C.green : '#bbb'} bold={on} />
            </View>
          );
        })}
      </View>
    </>
  );
  return (
    <Modal visible transparent animationType="slide" onRequestClose={onClose}>
      <Pressable style={s.amBack} onPress={onClose}>
        <Pressable style={s.amCard} onPress={() => {}}>
          <View style={s.amHead}>
            <Text style={s.amHeadTxt}>{fr ? 'Équipements et commodités' : 'Amenities & facilities'}</Text>
            <Pressable onPress={onClose} hitSlop={10} style={s.amX}><Sym n="close" size={15} bold /></Pressable>
          </View>
          <ScrollView contentContainerStyle={{ paddingHorizontal: 18, paddingTop: 4, paddingBottom: 24 }}>
            {sec(fr ? 'Dans le logement' : 'In the home', AM_HOME, l.meuble, 0)}
            {sec(fr ? 'Dans l’immeuble' : 'In the building', AM_BLD, l.building, 1)}
          </ScrollView>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

const ORDER = ['wifi', 'ac', 'gen', 'water', 'park', 'sec', 'kit', 'tv', 'hot', 'bal', 'lift']; // most useful first

const mmss = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;

// Video of the home. A tap opens the full-screen viewer.
const VideoThumb = ({ v, label, soon, onPress, height = 200 }) => (
  <Pressable onPress={onPress} style={[s.video, { height }]}>
    <Pic image={v.image} room={v.room} art={v.art} style={FILL} />
    <View style={s.vBadge}><Text style={s.vBadgeTxt} numberOfLines={1}>🎥 {label}</Text></View>
    <PlayMark size={50} font={18} border={C.white} bg="rgba(0,0,0,0.5)" />
    {/* no file yet: say so instead of showing a length */}
    {v.src ? !!v.total && <View style={s.vDur}><Text style={s.vDurTxt}>{mmss(v.total)}</Text></View> : <View style={[s.vDur, s.vSoon]}><Text style={[s.vDurTxt, { color: '#8A5A00' }]}>{soon}</Text></View>}
  </Pressable>
);

// Page of a home: video, photos, the stay (dates + guests), then description and equipment.
// The button asks for whatever is still missing; it becomes "Réserver maintenant" once dates and guests are chosen.
export default function ReservationScreen({ listing: l, onBack, onPay, trip = {}, onFlow }) {
  const { t, lang } = useI18n();
  const small = useWindowDimensions().width < 385;
  const { isFav, toggleFav, isLiked, toggleLike } = useStore();
  const videos = l.videos || DEFAULT_VIDEOS;
  const photos = l.photos || DEFAULT_PHOTOS;
  // 2 rows of 4 photos; if there are more, the 8th place becomes "+N photos"
  const photoTotal = l.photoCount || photos.length;
  const shown = photoTotal > 8 ? 7 : 8;
  const maxGuests = l.maxGuests || 16;
  const name = listingTitle(l, t);
  // Red as soon as the home is liked (heart of the video feed) or in the favourites (heart of the cards).
  const loved = isLiked(l) || isFav(l);
  const onHeart = () => {
    if (!loved) { toggleLike(l); return; }
    if (isLiked(l)) toggleLike(l);
    if (isFav(l)) toggleFav(l);
  };

  const { start, end, guests } = trip;
  const [gallery, setGallery] = useState(null);
  const [amOpen, setAmOpen] = useState(false);

  const nights = start && end ? nb(start, end) : 0;
  const hasDates = nights > 0;
  const hasGuests = !!guests;
  const complete = hasDates && hasGuests;
  const have = eqOf(l);
  const equipment = EQ.filter((e) => have.includes(e[0])).sort((a, b) => ORDER.indexOf(a[0]) - ORDER.indexOf(b[0])).slice(0, 8);

  const open = (url) => Linking.openURL(url).catch(() => {});
  const share = () => Share.share({ message: `${t('rlMsg', { t: name, q: l.quartier, p: fmt(l.price).replace(' FCFA', '') })} ${SHARE_BASE}${l.id}` }).catch(() => {});
  const submit = () => {
    if (!complete) { onFlow?.(hasDates ? 'guests' : 'dates', l); return; } // missing info → go pick it
    onPay?.({ listingId: l.id, checkIn: start, checkOut: end, nights, guests, total: nights * l.price }); // opens the payment page
  };

  return (
    <View style={{ flex: 1, backgroundColor: C.white }}>
      <View style={s.hdr}>
        <BackButton onPress={onBack} />
        <View style={{ flex: 1 }}><BrandMark house={[36, 33]} logoH={20} tag={11} gap={6} tagGap={1} /></View>
        <Pressable onPress={share} hitSlop={8} style={s.hBtn} accessibilityLabel={t('dtShare')}><Icon name="shareNodes" size={25} stroke={2} /></Pressable>
        <Pressable onPress={onHeart} hitSlop={8} style={s.hBtn} accessibilityLabel={t('dtFav')} accessibilityState={{ selected: loved }}>
          <Solid name="heart" size={27} outline={!loved} color={loved ? '#FF2D55' : C.ink} />
        </Pressable>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 14, paddingBottom: 16 }}>
        <VideoThumb v={videos[0]} label={t('resVideoIn')} soon={t('paySoon')} onPress={() => setGallery(0)} />
        <View style={s.grid}>
          {photos.slice(0, shown).map((p, i) => (
            <Pressable key={i} onPress={() => setGallery(i + videos.length)} style={s.thumb}><Pic image={p.image} room={p.room} style={FILL} /></Pressable>
          ))}
          {photoTotal > 8 && (
            <Pressable onPress={() => setGallery(Math.min(7, photos.length - 1) + videos.length)} style={[s.thumb, s.more]}><Text style={s.moreTxt}>{t('morePhotos', { n: photoTotal - 7 })}</Text></Pressable>
          )}
        </View>
        {!!videos[1] && <VideoThumb v={videos[1]} height={140} label={t('resVideoOut')} soon={t('paySoon')} onPress={() => setGallery(1)} />}

        <View style={{ marginTop: 10 }}><SealBadge /></View>
        <Text style={s.title}>{name}</Text>
        <Pressable onPress={() => open(`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${l.quartier}, Douala, Cameroun`)}`)} hitSlop={6} style={s.locRow} accessibilityRole="link">
          <GoogleMaps size={21} /><Text style={s.loc}>{l.quartier}, Douala</Text>
        </Pressable>

        <View style={s.sep} />
        <Text style={s.h2}>{t('dtStay')}</Text>
        <View style={{ gap: 8, marginTop: 10 }}>
          <TripRow icon="calendar" label={hasDates ? t('dates') : t('chooseDates')} placeholder={t('arrDep')}
            value={hasDates ? rangeLabel(start, end, lang) : ''} onPress={() => onFlow?.('dates', l)} />
          <TripRow icon="people" label={hasGuests ? t('guests') : t('chooseGuests')} placeholder={t('maxGuests', { n: maxGuests })}
            value={hasGuests ? `${t(guests === 1 ? 'guestOne' : 'guestsValue', { n: guests })} ${t('maxShort', { m: maxGuests })}` : ''}
            onPress={() => onFlow?.('guests', l)} />
        </View>
        {complete && <Text style={s.note}>{t('bookInfo')}</Text>}
        <View style={s.sep} />
        <View style={s.specs}>
          {[['bed', `${l.bed} ${t('lblBedrooms')}`], ['bath', `${l.bath} ${t('lblBathrooms')}`], ['area', areaTxt(l)]].map(([ic, tx]) => (
            <View key={ic} style={s.pill}><Icon name={ic} size={20} color={C.green} /><Text style={s.pillTxt}>{tx}</Text></View>
          ))}
        </View>
        <Text style={[s.h2, { marginTop: 14 }]}>{t('descTitle')}</Text>
        <Text style={s.body}>{t('descText', { q: l.quartier })}</Text>

        <View style={s.sep} />
        <Text style={s.h2}>{t('dtAm')}</Text>
        <View style={s.eqGrid}>
          {equipment.map((e) => (
            <View key={e[0]} style={s.eq}>
              <Icon name={EQ_ICON[e[0]]} size={24} stroke={1.8} />
              <Text style={s.eqTxt}>{e[0] === 'tv' && lang === 'fr' ? 'Télévision' : e[0] === 'water' && lang === 'fr' ? 'Réserve d’eau' : lang === 'fr' ? e[2] : e[3]}</Text>
            </View>
          ))}
        </View>
        <Pressable onPress={() => setAmOpen(true)} hitSlop={6} style={s.amBtn}>
          <Text style={s.amBtnTxt}>{t('dtAll')}</Text><Sym n="arrow" size={14} color={C.green} bold />
        </Pressable>
      </ScrollView>

      {/* pinned: price (total once the dates are chosen) + booking button */}
      <View style={s.cbar}>
        <View>
          <Text style={s.price} numberOfLines={1}>{fmt(hasDates ? nights * l.price : l.price)}</Text>
          <Text style={s.per}>{hasDates ? t(nights === 1 ? 'nightOne' : 'nightsN', { n: nights }) : t('dtPer')}</Text>
        </View>
        <Pulse style={{ flex: 1 }}>
          <Pressable onPress={submit} style={s.cta}>
            <Text style={[s.ctaTxt, small && { fontSize: 13.5 }]} numberOfLines={1} adjustsFontSizeToFit>{complete ? `✅ ${t('bookNow')}` : `📅 ${t('bookCta')}`}</Text><Shine />
          </Pressable>
        </Pulse>
      </View>

      {amOpen && <AmenitiesSheet l={l} onClose={() => setAmOpen(false)} />}
      {gallery !== null && <Gallery photos={photos} videos={videos.map((v, k) => ({ ...v, label: k === 0 ? 'videoInside' : 'videoOutside' }))} start={gallery} onClose={() => setGallery(null)} onReserve={submit} ready={complete} />}
    </View>
  );
}

const s = StyleSheet.create({
  amBtn: { alignSelf: 'flex-start', flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 12 },
  amBtnTxt: { color: C.green, fontWeight: '700', fontSize: 14 },
  amBack: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
  amCard: { backgroundColor: C.white, maxHeight: '82%', borderTopLeftRadius: 20, borderTopRightRadius: 20 },
  amHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 18, paddingVertical: 16, borderBottomWidth: 1, borderBottomColor: '#EEE' },
  amHeadTxt: { fontSize: 16, fontWeight: '700', color: C.ink },
  amSec: { color: C.green, fontWeight: '700', fontSize: 14, marginTop: 16, marginBottom: 8 },
  amGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  amItem: { width: '48%', minHeight: 39, flexDirection: 'row', alignItems: 'center', gap: 7, paddingHorizontal: 10, paddingVertical: 9, borderRadius: 10, backgroundColor: '#EEF6EB' },
  amOff: { backgroundColor: '#F3F3F3' },
  amTxt: { flex: 1, fontSize: 12.5, fontWeight: '600', color: C.ink },
  amX: { width: 32, height: 32, borderRadius: 16, backgroundColor: '#EEE', alignItems: 'center', justifyContent: 'center' },
  hdr: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 12, paddingTop: 6, paddingBottom: 8 },
  hBtn: { width: 36, height: 36, alignItems: 'center', justifyContent: 'center' },
  video: { borderRadius: 16, overflow: 'hidden', backgroundColor: '#C9DCC4', alignItems: 'center', justifyContent: 'center', marginBottom: 8 },
  vBadge: { position: 'absolute', top: 10, left: 10, backgroundColor: 'rgba(0,0,0,0.55)', borderRadius: 12, paddingHorizontal: 10, paddingVertical: 4 },
  vBadgeTxt: { color: C.white, fontSize: 12.5, fontWeight: '600' },
  vDur: { position: 'absolute', right: 10, bottom: 10, backgroundColor: 'rgba(0,0,0,0.65)', borderRadius: 9, paddingHorizontal: 8, paddingVertical: 3 },
  vSoon: { backgroundColor: '#FFF1D6' },
  vDurTxt: { color: C.white, fontSize: 12.5, fontWeight: '700' },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 8 },
  thumb: { width: '22%', flexGrow: 1, height: 68, borderRadius: 10, overflow: 'hidden', backgroundColor: '#C9DCC4' },
  more: { backgroundColor: '#3E4540', alignItems: 'center', justifyContent: 'center' },
  moreTxt: { color: C.white, fontWeight: '800', fontSize: 12, textAlign: 'center' },
  title: { fontSize: 20, fontWeight: '800', color: C.ink, marginTop: 5 },
  locRow: { alignSelf: 'flex-start', flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 5 },
  loc: { fontSize: 14, color: C.ink },
  sep: { height: 1, backgroundColor: C.line, marginVertical: 14 },
  h2: { fontSize: 17, fontWeight: '800', color: C.ink },
  eqGrid: { flexDirection: 'row', flexWrap: 'wrap', marginTop: 8 },
  eq: { width: '50%', flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: 38, paddingRight: 6 },
  eqTxt: { flex: 1, fontSize: 14, color: C.ink },
  specs: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  pill: { flexDirection: 'row', alignItems: 'center', gap: 7, height: 36, paddingLeft: 10, paddingRight: 13, borderRadius: 18, backgroundColor: C.mint },
  pillTxt: { fontSize: 13, fontWeight: '700', color: C.greenDark },
  body: { fontSize: 13.5, color: C.ink, lineHeight: 19, marginTop: 4 },
  note: { fontSize: 12.5, color: C.muted, lineHeight: 17, marginTop: 8, marginHorizontal: 2 },
  cbar: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 14, paddingTop: 10, paddingBottom: 12, borderTopWidth: 1, borderTopColor: C.line, backgroundColor: C.white },
  price: { fontSize: 17, fontWeight: '800', color: C.ink },
  per: { fontSize: 13, color: C.ink, marginTop: 1 },
  cta: { minHeight: 50, paddingHorizontal: 8, borderRadius: 13, backgroundColor: C.green, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  ctaTxt: { color: C.white, fontSize: 15.5, fontWeight: '800' },
});
