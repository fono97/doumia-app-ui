import React from 'react';
import { View, ScrollView, Pressable, StyleSheet, Image, Linking } from 'react-native';
import { Text } from './Type';
import { Icon } from './Icons';
import { useI18n } from './i18n';
import { C } from './ui';
import { useAuth } from './auth';
import { WHATSAPP_NUMBER } from './config';

// Centre "+" tab: owners propose their furnished home. Publication is always reviewed by the Doumia team.
// Demo: after account creation the owner is sent to WhatsApp with a pre-filled message. Replace with a real listing form + backend later.
const POINTS = [
  { icon: 'globe', t: 'ad1', s: 'ad1s' },
  { icon: 'video', t: 'ad2', s: 'ad2s' },
  { icon: 'shieldCheck', t: 'ad3', s: 'ad3s' },
  { icon: 'help', t: 'ad4', s: 'ad4s' },
];

export default function AddScreen({ onNeedAuth }) {
  const { t } = useI18n();
  const { user } = useAuth();
  const wa = () => Linking.openURL(`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(t('adMsg'))}`).catch(() => {});
  const propose = () => { if (!user) onNeedAuth(wa); else wa(); };
  return (
    <ScrollView style={{ flex: 1, backgroundColor: C.white }} contentContainerStyle={{ paddingHorizontal: 16, paddingTop: 6, paddingBottom: 34 }} showsVerticalScrollIndicator={false}>
      <Image source={require('./assets/hero/luxury.jpg')} style={s.hero} />
      <Text style={s.h}>{t('adT')}</Text>
      <Text style={s.sub}>{t('adS')}</Text>
      {POINTS.map((p) => (
        <View key={p.t} style={s.row}>
          <View style={s.ico}><Icon name={p.icon} size={22} color="#0B7A2E" /></View>
          <View style={{ flex: 1 }}>
            <Text style={s.rt}>{t(p.t)}</Text>
            <Text style={s.rs}>{t(p.s)}</Text>
          </View>
        </View>
      ))}
      <Pressable onPress={propose} style={s.cta}><Text style={s.ctaTxt}>{t('adGo')}</Text></Pressable>
      <Pressable onPress={wa} style={s.cta2}><Text style={s.cta2Txt}>{t('adCt')}</Text></Pressable>
      <Text style={s.note}>{t('adNt')}</Text>
    </ScrollView>
  );
}

const s = StyleSheet.create({
  hero: { width: '100%', height: 170, borderRadius: 16, marginBottom: 12 },
  h: { fontSize: 20, fontWeight: '800', color: C.ink, textAlign: 'center' },
  sub: { fontSize: 14, color: C.muted, textAlign: 'center', marginTop: 4, marginBottom: 14 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 12 },
  ico: { width: 44, height: 44, borderRadius: 12, backgroundColor: C.mint, alignItems: 'center', justifyContent: 'center' },
  rt: { fontSize: 15, fontWeight: '700', color: C.ink },
  rs: { fontSize: 13, color: C.muted },
  cta: { height: 50, borderRadius: 12, backgroundColor: C.green, alignItems: 'center', justifyContent: 'center' },
  ctaTxt: { color: C.white, fontSize: 16, fontWeight: '800' },
  cta2: { height: 48, borderRadius: 12, borderWidth: 1, borderColor: C.line, alignItems: 'center', justifyContent: 'center', marginTop: 10 },
  cta2Txt: { color: C.ink, fontSize: 15, fontWeight: '700' },
  note: { textAlign: 'center', fontSize: 12.5, color: C.muted, marginTop: 12 },
});
