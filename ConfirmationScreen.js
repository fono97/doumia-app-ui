// "Demande de réservation reçue": shown after the customer sends a booking request.
import React from 'react';
import { Linking, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';
import { Text } from './Type';
import { Icon, Solid } from './Icons';
import { useI18n } from './i18n';
import { FILL, Pic } from './Art';
import { fmt, listingTitle } from './data';
import { C, BackButton, BrandMark } from './ui';
import { depositOf, longDate, nightsBetween, rangeLabel } from './trip';
import { WHATSAPP_NUMBER } from './config';

// Opens WhatsApp with the whole request already written.
export function sendOnWhatsApp(r, t, lang) {
  const nights = nightsBetween(r.checkIn, r.checkOut);
  const total = nights * r.listing.price;
  const text = t('cfMsg', {
    r: r.ref, t: listingTitle(r.listing, t), d: rangeLabel(r.checkIn, r.checkOut, lang), n: nights,
    g: t(r.guests === 1 ? 'payPeopleOne' : 'payPeople', { n: r.guests }), p: fmt(total), a: fmt(depositOf(total, r.listing.price).deposit),
  });
  Linking.openURL(`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`).catch(() => {});
}

export default function ConfirmationScreen({ reservation: r, onClose, onMine }) {
  const { t, lang } = useI18n();
  const l = r.listing;
  const nights = nightsBetween(r.checkIn, r.checkOut);
  const total = nights * l.price;
  const { deposit, balance, oneNight } = depositOf(total, l.price);
  const rows = [
    ['calendar', t('arrival'), longDate(r.checkIn, lang)],
    ['calendar', t('departure'), longDate(r.checkOut, lang)],
    ['bed', t('cfNights'), String(nights)],
    ['coins', t('cfTotal'), fmt(total), true],
    ['deposit', t('cfDep', { x: oneNight ? t('cfDepNight') : '20 %' }), fmt(deposit), true],
    ['layers', t('cfBal'), fmt(balance), true],
  ];
  return (
    <View style={{ flex: 1, backgroundColor: C.white }}>
      <View style={s.top}>
        <BackButton onPress={onClose} />
        <BrandMark house={[36, 33]} logoH={20} tag={11} gap={6} tagGap={1} />
        <View style={{ width: 36 }} />
      </View>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 14, paddingBottom: 12 }}>
        <View style={{ alignItems: 'center' }}>
          <Svg width={130} height={66} viewBox="0 0 130 66">
            <Circle cx="65" cy="33" r="30" fill={C.green} />
            <Path d="m51 34 10 10 19-21" fill="none" stroke="#fff" strokeWidth="6.5" strokeLinecap="round" strokeLinejoin="round" />
            <Path d="m17 15 9 5M13 33h10M17 51l9-5M113 15l-9 5M117 33h-10M113 51l-9-5" stroke={C.green} strokeWidth="3" strokeLinecap="round" />
          </Svg>
          <Text style={s.h1}>{t('cfT')}</Text>
          <View style={s.ref}><Text style={s.refTxt} selectable>{t('cfRef', { r: r.ref })}</Text></View>
          <View style={s.wait}><Icon name="clock" size={19} color="#B57900" stroke={2} /><Text style={s.waitTxt}>{t('cfWait')}</Text></View>
        </View>

        <View style={s.card}>
          <View style={s.thumb}><Pic image={l.image} room={l.room} style={FILL} /></View>
          <View style={{ flex: 1 }}>
            <Text style={s.title}>{listingTitle(l, t)}</Text>
            <Text style={s.loc}>{l.quartier}, Douala</Text>
          </View>
        </View>

        {rows.map(([icon, label, value, bold], i) => (
          <View key={i} style={[s.row, i % 2 === 1 && { backgroundColor: '#F5F7F5' }]}>
            <Icon name={icon} size={20} color={C.green} stroke={2} />
            <Text style={s.rowL}>{label}</Text>
            <Text style={[s.rowV, bold && { fontWeight: '800' }]}>{value}</Text>
          </View>
        ))}

        <View style={s.info}>
          <Icon name="info" size={25} color={C.greenDark} />
          <View style={{ flex: 1 }}>
            <Text style={s.infoT}>{t('cfNoT')}</Text>
            <Text style={s.infoB}>{t('cfNoB')}</Text>
          </View>
        </View>
      </ScrollView>
      <View style={s.foot}>
        <Pressable onPress={() => sendOnWhatsApp(r, t, lang)} style={s.wa}><Solid name="whatsapp" size={25} /><Text style={s.waTxt}>{t('cfWa')}</Text></Pressable>
        <Pressable onPress={onMine} hitSlop={8} style={{ alignSelf: 'center', paddingVertical: 10 }}><Text style={s.mine}>{t('cfMine')}</Text></Pressable>
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  top: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 14, paddingTop: 8, paddingBottom: 8 },
  h1: { fontSize: 21, fontWeight: '800', color: C.ink, textAlign: 'center', marginTop: 8 },
  ref: { backgroundColor: '#EFF1EF', borderRadius: 9, paddingHorizontal: 12, paddingVertical: 5, marginTop: 8 },
  refTxt: { fontSize: 14, color: C.ink },
  wait: { flexDirection: 'row', alignItems: 'center', gap: 7, backgroundColor: '#FFEDC2', borderRadius: 11, paddingHorizontal: 12, paddingVertical: 6, marginTop: 8 },
  waitTxt: { fontSize: 14, fontWeight: '600', color: '#5C3F00' },
  card: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 8, borderWidth: 1, borderColor: C.line, borderRadius: 14, marginTop: 14, marginBottom: 8 },
  thumb: { width: 92, height: 60, borderRadius: 10, overflow: 'hidden', backgroundColor: '#C9DCC4' },
  title: { fontSize: 15.5, fontWeight: '800', color: C.ink },
  loc: { fontSize: 13, color: C.ink, marginTop: 3 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: 34, paddingHorizontal: 8, borderRadius: 8 },
  rowL: { flex: 1, fontSize: 14, color: C.ink },
  rowV: { fontSize: 14, color: C.ink },
  info: { flexDirection: 'row', gap: 10, backgroundColor: C.mint, borderRadius: 14, padding: 12, marginTop: 10 },
  infoT: { fontSize: 15, fontWeight: '800', color: C.greenDark },
  infoB: { fontSize: 13, lineHeight: 18, color: C.ink, marginTop: 3 },
  foot: { paddingHorizontal: 14, paddingTop: 8 },
  wa: { minHeight: 52, borderRadius: 14, backgroundColor: C.green, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10 },
  waTxt: { color: C.white, fontSize: 16, fontWeight: '700' },
  mine: { color: C.greenDark, fontSize: 14.5, fontWeight: '700', textDecorationLine: 'underline' },
});
