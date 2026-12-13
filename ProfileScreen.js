import React, { useState } from 'react';
import { View, ScrollView, Pressable, StyleSheet, Image, Linking } from 'react-native';
import { Text } from './Type';
import { Icon, Sym } from './Icons';
import { useI18n } from './i18n';
import { C } from './ui';
import { WHATSAPP_NUMBER } from './config';
import { PageTop } from './ReservationsScreen';

import { useAuth } from './auth';

export default function ProfileScreen({ onBack, go, onAuth }) {
  const { user, logOut } = useAuth();
  const { t, lang, setLang } = useI18n();
  const [toast, setToast] = useState(false);
  const soon = () => { setToast(true); setTimeout(() => setToast(false), 1700); };
  const whatsapp = () => Linking.openURL(`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(t('paySupportMsg'))}`).catch(() => {});
  const Row = ({ icon, label, value, onPress, danger }) => (
    <Pressable onPress={onPress} style={s.row}>
      <Icon name={icon} size={22} color={danger ? '#D32F2F' : C.ink} />
      <Text style={[s.rowTxt, danger && { color: '#D32F2F', fontWeight: '700' }]}>{label}</Text>
      {!!value && <Text style={s.rowVal}>{value}</Text>}
      {!danger && <Sym n="right" size={22} color={C.muted} bold />}
    </Pressable>
  );
  return (
    <View style={{ flex: 1, backgroundColor: C.white }}>
      <PageTop title={t('mzProfile')} onBack={onBack} />
      <ScrollView contentContainerStyle={{ paddingHorizontal: 14, paddingBottom: 12 }} showsVerticalScrollIndicator={false}>
        <View style={s.user}>
          <Image source={require('./assets/avatar.jpg')} style={s.avatar} />
          <View><Text style={s.name}>{user ? `${user.first} ${user.last}` : t('pfWl')}</Text><Text style={s.mail}>{user ? user.phone : t('pfWls')}</Text></View>
        </View>
        {!user && (
          <View style={{ marginBottom: 12 }}>
            <Pressable onPress={() => onAuth('signup')} style={s.cta}><Text style={s.ctaTxt}>{t('auCr')}</Text></Pressable>
            <Pressable onPress={() => onAuth('login')} style={s.cta2}><Text style={s.cta2Txt}>{t('auLi')}</Text></Pressable>
          </View>
        )}
        <Row icon="heart" label={t('mzFavs')} onPress={() => go('favs')} />
        <Row icon="recent" label={t('mzRecent')} onPress={() => go('recent')} />
        <Row icon="building" label={t('mzMine')} onPress={() => go('mine')} />
        <Row icon="calendar" label={t('mzBookings')} onPress={() => go('bookings')} />
        <Row icon="bell" label={t('mzNotif')} onPress={soon} />
        <Row icon="shieldCheck" label={t('mzSec')} onPress={soon} />
        <Row icon="globe" label={t('mzLanguage')} value={lang === 'fr' ? 'Français' : 'English'} onPress={() => setLang(lang === 'fr' ? 'en' : 'fr')} />
        <Row icon="help" label={t('mzHelp')} onPress={whatsapp} />
        <Row icon="settings" label={t('mzSet')} onPress={soon} />
        <Row icon="doc" label={t('mzTerms')} onPress={soon} />
        <Row icon="shield" label={t('mzPrivacy')} onPress={soon} />
        {!!user && <Row icon="logout" label={t('mzLogout')} danger onPress={logOut} />}
      </ScrollView>
      {toast && <View style={s.toast} pointerEvents="none"><Text style={{ color: C.white, fontSize: 13 }}>{t('paySoon')}</Text></View>}
    </View>
  );
}

const s = StyleSheet.create({
  user: { flexDirection: 'row', alignItems: 'center', gap: 14, paddingTop: 6, paddingBottom: 14, paddingHorizontal: 2 },
  avatar: { width: 64, height: 64, borderRadius: 32 },
  name: { fontSize: 19, fontWeight: '700', color: C.ink },
  mail: { fontSize: 13.5, color: C.muted },
  cta: { height: 50, borderRadius: 12, backgroundColor: C.green, alignItems: 'center', justifyContent: 'center' },
  ctaTxt: { color: C.white, fontSize: 16, fontWeight: '800' },
  cta2: { height: 48, borderRadius: 12, borderWidth: 1, borderColor: C.line, alignItems: 'center', justifyContent: 'center', marginTop: 10 },
  cta2Txt: { fontSize: 15, fontWeight: '700', color: C.ink },
  row: { flexDirection: 'row', alignItems: 'center', gap: 14, minHeight: 54, borderTopWidth: 1, borderTopColor: C.line, paddingHorizontal: 4 },
  rowTxt: { flex: 1, fontSize: 15.5, color: C.ink },
  rowVal: { fontSize: 14, color: C.muted },
  toast: { position: 'absolute', alignSelf: 'center', bottom: 30, backgroundColor: 'rgba(0,0,0,0.82)', paddingHorizontal: 14, paddingVertical: 8, borderRadius: 14 },
});
