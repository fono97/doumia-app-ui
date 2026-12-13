import React, { useState } from 'react';
import { View, ScrollView, Pressable, StyleSheet, Modal } from 'react-native';
import { Text } from './Type';
import { Icon, RedPin, Sym } from './Icons';
import { useI18n } from './i18n';
import { FILL, Pic } from './Art';
import { fmt, LISTINGS, listingTitle } from './data';
import { C, Avatar, BrandMark, LangToggle, PlayMark, TripRow, Watermark } from './ui';
import { rangeLabel, nightsBetween as nb } from './trip';
import { BookButton, Gallery } from './ListingDetailScreen';

const mmss = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;

const AMENITIES = [['📶', 'amWifi'], ['snow', 'amAc'], ['🚗', 'amParking'], ['🍳', 'amKitchen'], ['🛡️', 'amSecurity'], ['🛋️', 'amLounge'], ['🏢', 'amBalcony'], ['💧', 'amHotWater']];

// Every flag of the detail response (ListingDetailsResponse). `l.meuble` / `l.building` hold the real booleans once the detail API is wired; demo values otherwise.
const AM_HOME = [['hasLivingRoom', '🛋️', 'Salon', 'Living room'], ['hasKitchen', '🍳', 'Cuisine', 'Kitchen'], ['hasBalcony', '🌇', 'Balcon', 'Balcony'], ['hasWashingMachine', '🧺', 'Machine à laver', 'Washing machine'], ['hasAc', '❄️', 'Climatisation', 'Air conditioning'], ['hasWifi', '📶', 'Wi-Fi', 'Wi-Fi'], ['hasHotWater', '🚿', 'Eau chaude', 'Hot water'], ['hasRefrigerator', '🧊', 'Réfrigérateur', 'Refrigerator'], ['hasTv', '📺', 'TV', 'TV'], ['hasMicrowave', '♨️', 'Micro-ondes', 'Microwave'], ['hasIron', '👔', 'Fer à repasser', 'Iron']];
const AM_BLD = [['hasParking', '🚗', 'Parking', 'Parking'], ['hasSecurity', '🛡️', 'Sécurité 24h/24', '24/7 security'], ['hasGym', '🏋️', 'Salle de sport', 'Gym'], ['hasSwimmingPool', '🏊', 'Piscine', 'Swimming pool'], ['hasPartyRoom', '🎉', 'Salle des fêtes', 'Party room'], ['hasElevator', '🛗', 'Ascenseur', 'Elevator'], ['hasGenerator', '⚡', 'Groupe électrogène', 'Generator'], ['hasWaterBackup', '💧', 'Réservoir d’eau', 'Water backup'], ['hasSolarPower', '☀️', 'Énergie solaire', 'Solar power']];
const demoFlag = (l, j, g) => { const i = Math.max(0, LISTINGS.findIndex((x) => x.id === l.id)); return g ? ((i * 3 + j * 5) % 7) < 4 : ((i + j * 2) % 5) !== 3 && !(i === 3 && j % 2 === 0); };
function AmenitiesSheet({ l, onClose }) {
  const { lang } = useI18n();
  const fr = lang === 'fr';
  const sec = (title, list, src, g) => (
    <>
      <Text style={s.amSec}>{title}</Text>
      <View style={s.amGrid}>
        {list.map((a, j) => {
          const on = src ? !!src[a[0]] : demoFlag(l, j, g);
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

// ---- header ----------------------------------------------------------------
function ResHeader({ onBack }) {
  const { t } = useI18n();
  return (
    <View style={s.hdr}>
      {/* arrow · logo · language · photo, equally spaced */}
      <Pressable onPress={onBack} hitSlop={10} accessibilityLabel={t('back')}><Sym n="back" size={26} /></Pressable>
      <BrandMark house={[38, 35]} logoH={20} tag={11} gap={6} tagGap={1} />
      <LangToggle />
      <Avatar size={34} />
    </View>
  );
}

// ---- videos ----------------------------------------------------------------
function VideoThumb({ v, label, onPress }) {
  return (
    <Pressable onPress={onPress} style={s.vThumb}>
      <Pic image={v.image} room={v.room} art={v.art} style={FILL} />
      <View style={s.vBadge}><Text style={s.vBadgeTxt} numberOfLines={1}>🎥 {label}</Text></View>
      {!!v.src && <Watermark width={54} pos={{ top: 38, right: 8 }} />}
      <PlayMark size={38} font={14} border={C.white} bg="rgba(0,0,0,0.5)" />
      <View style={s.vDur}><Text style={s.vDurTxt}>{mmss(v.total || 0)}</Text></View>
      <View style={s.expand} pointerEvents="none"><Sym n="expand" size={14} color={C.white} /></View>
    </Pressable>
  );
}

export default function ReservationScreen({ listing: l, onBack, onPay, trip = {}, onFlow }) {
  const { t, lang } = useI18n();
  const videos = l.videos || [{ id: 'in', room: l.room, total: 90 }, { id: 'out', art: 'bonapriso', total: 10 }];
  const photos = l.photos || [{ room: 'living' }, { room: 'bedroom' }, { room: 'kitchen' }, { room: 'bath' }, { room: 'balcony' }, { room: 'dining' }, { room: 'bedroom2' }, { room: 'hall' }, { room: 'terrace' }];
  const photoTotal = l.photoCount || photos.length;
  // 2 rows x 4 columns max: 8 slots; if more photos, the 8th slot becomes "+N photos"
  const hasMore = photoTotal > 8;
  const shown = hasMore ? 7 : Math.min(photoTotal, 8);
  const extra = photoTotal - 7;
  const maxGuests = l.maxGuests || 16;

  const { start, end, guests } = trip;
  const [gallery, setGallery] = useState(null);
  const [amOpen, setAmOpen] = useState(false);

  const nights = start && end ? nb(start, end) : 0;
  const hasDates = nights > 0;
  const hasGuests = !!guests;
  const complete = hasDates && hasGuests;

  const submit = () => {
    if (!complete) { onFlow?.(hasDates ? 'guests' : 'dates', l); return; } // missing info → go pick it
    const payload = { listingId: l.id, checkIn: start, checkOut: end, nights, guests, total: nights * l.price };
    onPay?.(payload); // opens the payment page
  };

  return (
    <View style={{ flex: 1, backgroundColor: C.white }}>
      <ResHeader onBack={onBack} />
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 14, paddingBottom: 14 }}>
        {/* title */}
        <View style={s.titleRow}>
          <View style={{ flex: 1 }}>
            <Text style={s.title}>{listingTitle(l, t)}</Text>
            <View style={s.locRow}>
              <RedPin size={20} />
              <Text style={s.loc}>{l.quartier}, Douala</Text>
            </View>
          </View>
          <View style={s.verified}>
            <Sym n="check" size={12.5} color={C.white} bold />
            <Text style={s.verifiedTxt}>{t('verified')}</Text>
          </View>
        </View>

        {/* videos */}
        <View style={s.tapHint}><Sym n="expand" size={12.5} color={C.greenDark} bold /><Text style={s.tapHintTxt}>{t('resTap')}</Text></View>
        <VideoThumb v={videos[0]} label={t('resVideoIn')} onPress={() => setGallery(0)} />

        {/* photos: max 2 rows of 4 */}
        <View style={s.grid}>
          {photos.slice(0, shown).map((p, i) => (
            <Pressable key={i} onPress={() => setGallery(i + videos.length)} style={s.thumb}>
              <Pic image={p.image} room={p.room} style={FILL} />
              <View style={s.expandSm} pointerEvents="none"><Sym n="expand" size={11} color={C.white} /></View>
            </Pressable>
          ))}
          {hasMore && (
            <Pressable onPress={() => setGallery(7 + videos.length)} style={[s.thumb, s.more]}>
              <Text style={s.moreTxt}>{t('morePhotos', { n: extra })}</Text>
            </Pressable>
          )}
        </View>

        {videos[1] && <VideoThumb v={videos[1]} label={t('resVideoOut')} onPress={() => setGallery(1)} />}

        {/* price + stats */}
        <View style={s.priceRow}>
          <View style={[s.pill, s.price]}>
            <Text style={s.pillTxt}>🏷️ {fmt(l.price)} / {t('night')}</Text>
          </View>
          <View style={s.pill}>
            <Icon name="bed" size={22} color={C.green} />
            <Text style={s.pillTxt}>{l.bed} {t('lblBedrooms')}</Text>
          </View>
          <View style={s.pill}>
            <Icon name="bath" size={22} color={C.green} />
            <Text style={s.pillTxt}>{l.bath} {t('lblBathrooms')}</Text>
          </View>
          <View style={s.pill}>
            <Icon name="area" size={22} color={C.green} />
            <Text style={s.pillTxt}>{l.area} m²</Text>
          </View>
        </View>

        {/* description */}
        <View style={s.block}>
          <Text style={{ fontSize: 22 }}>📄</Text>
          <View style={{ flex: 1 }}>
            <Text style={s.h2}>{t('descTitle')}</Text>
            <Text style={s.body}>{t('descText', { q: l.quartier })}</Text>
          </View>
        </View>

        {/* amenities */}
        <View style={[s.block, { borderBottomWidth: 0, paddingBottom: 6 }]}>
          <Text style={{ fontSize: 22 }}>🗂️</Text>
          <Text style={s.h2}>{t('amTitle')}</Text>
        </View>
        <View style={s.chips}>
          {AMENITIES.map(([e, k]) => (
            <View key={k} style={s.chip}>
                {e === 'snow' && <Sym n="snow" size={12} style={{ marginRight: 3 }} />}
                <Text style={s.chipTxt} numberOfLines={1}>{e === 'snow' ? '' : `${e} `}{t(k)}</Text>
              </View>
          ))}
        </View>

        <Pressable onPress={() => setAmOpen(true)} style={s.amBtn}>
          <Text style={s.amBtnTxt}>{lang === 'fr' ? 'Voir tous les équipements et commodités' : 'See all amenities & facilities'}</Text>
          <Sym n="arrow" size={14.5} color={C.green} bold />
        </Pressable>

        {/* Ville / Dates de séjour / Voyageurs — always shown; tap one to set the reservation */}
        <View style={{ gap: 8, marginTop: 14 }}>
          <TripRow icon="pin" label={t('cityLabel')} value={t('city')} />
          <TripRow icon="calendar" label={hasDates ? t('dates') : t('chooseDates')} placeholder={t('arrDep')}
            value={hasDates ? rangeLabel(start, end, lang) : ''} onPress={() => onFlow?.('dates', l)} />
          <TripRow icon="people" label={hasGuests ? t('guests') : t('chooseGuests')} placeholder={t('maxGuests', { n: maxGuests })}
            value={hasGuests ? `${t(guests === 1 ? 'guestOne' : 'guestsValue', { n: guests })} ${t('maxShort', { m: maxGuests })}` : ''}
            onPress={() => onFlow?.('guests', l)} />
        </View>
        {complete && (
          <>
            {/* same size/style as the rows above */}
            <View style={[s.nightsRow, { marginTop: 8 }]}>
              <Icon name="bed" size={22} stroke={2} />
              <Text style={s.nightsTxt}>{t(nights === 1 ? 'nightOne' : 'nightsN', { n: nights })} · {fmt(nights * l.price)}</Text>
            </View>
            <Text style={s.note}>{t('bookInfo')}</Text>
          </>
        )}
      </ScrollView>

      {/* pinned booking button */}
      <View style={s.cbar}>
        <BookButton ready={complete} onPress={submit} radius={18} pad={9} />
      </View>

      {amOpen && <AmenitiesSheet l={l} onClose={() => setAmOpen(false)} />}
      {gallery !== null && <Gallery photos={photos} videos={videos.map((v, k) => ({ ...v, label: k === 0 ? 'videoInside' : 'videoOutside' }))} start={gallery} onClose={() => setGallery(null)} onReserve={submit} ready={complete} />}
      

    </View>
  );
}

const s = StyleSheet.create({
  amBtn: { marginTop: 12, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 4, paddingVertical: 13, borderRadius: 12, borderWidth: 1.5, borderColor: C.green },
  amBtnTxt: { color: C.green, fontWeight: '700', fontSize: 14.5 },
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
  hdr: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 14, paddingTop: 8, paddingBottom: 10 },

  titleRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  title: { fontSize: 19, fontWeight: '800', color: C.ink, marginTop: 4 },
  locRow: { flexDirection: 'row', alignItems: 'center', gap: 5, marginTop: 5 },
  loc: { fontSize: 14, color: C.ink },
  verified: { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: C.green, borderRadius: 10, paddingHorizontal: 11, paddingVertical: 7 },
  verifiedTxt: { color: C.white, fontWeight: '700', fontSize: 12.5 },

  tapHint: { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: '#F1F9EE', borderRadius: 10, paddingHorizontal: 10, paddingVertical: 7, marginTop: 8 },
  tapHintTxt: { fontSize: 12.5, fontWeight: '600', color: C.greenDark, flex: 1 },
  vThumb: { height: 150, marginTop: 10, borderRadius: 14, overflow: 'hidden', backgroundColor: '#C9DCC4', alignItems: 'center', justifyContent: 'center' },
  vBadge: { position: 'absolute', top: 8, left: 8, maxWidth: '92%', backgroundColor: 'rgba(0,0,0,0.5)', borderRadius: 12, paddingHorizontal: 8, paddingVertical: 3 },
  vBadgeTxt: { color: C.white, fontSize: 11.5, fontWeight: '600' },
  vDur: { position: 'absolute', right: 8, bottom: 8, backgroundColor: 'rgba(0,0,0,0.6)', borderRadius: 8, paddingHorizontal: 7, paddingVertical: 2 },
  vDurTxt: { color: C.white, fontSize: 12, fontWeight: '700' },
  expand: { position: 'absolute', left: 8, bottom: 8, width: 26, height: 26, borderRadius: 13, backgroundColor: 'rgba(0,0,0,0.5)', alignItems: 'center', justifyContent: 'center', opacity: 0.9 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 10 },
  thumb: { width: '22%', flexGrow: 1, height: 66, borderRadius: 9, overflow: 'hidden', backgroundColor: '#C9DCC4' },
  expandSm: { position: 'absolute', right: 4, bottom: 4, width: 18, height: 18, borderRadius: 9, backgroundColor: 'rgba(0,0,0,0.5)', alignItems: 'center', justifyContent: 'center', opacity: 0.85 },
  more: { backgroundColor: '#3E4540', alignItems: 'center', justifyContent: 'center' },
  moreTxt: { color: C.white, fontWeight: '800', fontSize: 11, textAlign: 'center' },

  priceRow: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', columnGap: 14, rowGap: 10, marginTop: 12, paddingBottom: 10, borderBottomWidth: 1, borderBottomColor: C.line },
  price: { marginRight: 8 },
  pill: { flexDirection: 'row', alignItems: 'center', gap: 8, height: 40, paddingLeft: 10, paddingRight: 14, borderRadius: 20, backgroundColor: C.mint },
  pillTxt: { fontSize: 14, fontWeight: '800', color: C.greenDark },
  block: { flexDirection: 'row', gap: 12, paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: C.line, alignItems: 'flex-start' },
  h2: { fontSize: 17, fontWeight: '800', color: C.ink },
  body: { fontSize: 13, color: C.ink, lineHeight: 18, marginTop: 3 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 7 },
  chip: { flexGrow: 1, flexDirection: 'row', alignItems: 'center', height: 32, paddingHorizontal: 9, borderRadius: 10, backgroundColor: '#EAF5E6' },
  chipTxt: { fontSize: 12, color: C.ink },
  nightsRow: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 50, paddingHorizontal: 12, paddingVertical: 8, borderRadius: 14, borderWidth: 1, borderColor: C.line },
  nightsTxt: { fontSize: 14, fontWeight: '800', color: C.greenDark },
  note: { fontSize: 12.5, color: C.muted, lineHeight: 17, marginTop: 8, marginHorizontal: 2 },
  cbar: { paddingHorizontal: 14, paddingTop: 10, paddingBottom: 24, borderTopWidth: 1, borderTopColor: C.line, backgroundColor: C.white },
});
