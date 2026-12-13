import React, { useState, useRef, useEffect } from 'react';
import { View, ScrollView, Pressable, StyleSheet, FlatList, useWindowDimensions } from 'react-native';
import { Text } from './Type';
import { Fade, Icon, Sym } from './Icons';
import { useVideoPlayer, VideoView } from 'expo-video'; // npx expo install expo-video
import { useI18n } from './i18n';
import { FILL, FULL, Pic } from './Art';
import { QUARTIERS, LISTINGS, fmt } from './data';
import { useStore } from './store';
import { C, Duration, Header, HeartButton, PlayMark, SectionTitle, QuartierCard, TypeTiles, TYPE_ITEMS, VerifiedBadge, Watermark } from './ui';
import { dateLabel } from './trip';
import { useFilters } from './Filters';

// Slide 0 = video (muted, slow loop). Add yours: video: require('./assets/hero.mp4')
// Photos: image: require('./assets/hero1.jpg'). Without files, illustrations are shown.
const HERO_SLIDES = [
  { id: 'v1', type: 'video', video: require('./assets/interior.mp4'), image: require('./assets/living.jpg') },
  { id: 'p1', image: require('./assets/living.jpg') },
  { id: 'h1', image: require('./assets/hero/luxury.jpg') },
  { id: 'h2', image: require('./assets/hero/aerial.jpg') },
  { id: 'h3', image: require('./assets/hero/avenue.jpg') },
  { id: 'h4', image: require('./assets/hero/market.jpg') },
  { id: 'h5', image: require('./assets/hero/rooftops.jpg') },
  { id: 'p2', image: require('./assets/quartiers/bonapriso.jpg') },
  { id: 'p3', image: require('./assets/quartiers/akwa.jpg') },
  { id: 'p4', image: require('./assets/quartiers/bali.jpg') },
  { id: 'p5', image: require('./assets/quartiers/yassa.jpg') },
];
// The video plays once, fully, then the carousel moves on to the photos (4 s each) and loops back to the video.

function Hero({ onSearch }) {
  const { t } = useI18n();
  const { width } = useWindowDimensions();
  const slideW = width - 28;
  const listRef = useRef(null);
  const pageRef = useRef(0);
  const dragging = useRef(false);
  const [page, setPage] = useState(0);
  const [playing, setPlaying] = useState(true);
  const videoSource = HERO_SLIDES[0].video;
  const player = useVideoPlayer(videoSource, (p) => { p.loop = false; p.muted = true; });

  useEffect(() => {
    if (!videoSource) return;
    if (page === 0 && playing) player.play(); else player.pause();
  }, [page, playing, player, videoSource]);
  useEffect(() => { if (page === 0 && videoSource) player.currentTime = 0; }, [page]); // coming back to the video: restart it

  const goTo = (i) => { pageRef.current = i; setPage(i); listRef.current?.scrollToOffset({ offset: i * slideW, animated: true }); };
  // Video slide: move on when the video has ended. Photo slides: move on after 4 s.
  useEffect(() => {
    if (!videoSource) return undefined;
    const sub = player.addListener('playToEnd', () => { if (pageRef.current === 0) goTo(1); });
    return () => sub.remove();
  }, [player, slideW]);
  useEffect(() => {
    if (page === 0 && videoSource) return undefined;
    const id = setTimeout(() => { if (!dragging.current) goTo((pageRef.current + 1) % HERO_SLIDES.length); }, 4000);
    return () => clearTimeout(id);
  }, [page, slideW]);

  return (
    <View>
      <View style={s.hero}>
        <FlatList
          ref={listRef} data={HERO_SLIDES} horizontal pagingEnabled showsHorizontalScrollIndicator={false}
          keyExtractor={(i) => i.id}
          getItemLayout={(_, index) => ({ length: slideW, offset: slideW * index, index })}
          onScrollBeginDrag={() => { dragging.current = true; }}
          onMomentumScrollEnd={(e) => {
            dragging.current = false;
            const i = Math.round(e.nativeEvent.contentOffset.x / slideW);
            pageRef.current = i; setPage(i);
          }}
          renderItem={({ item }) => (
            <View style={{ width: slideW, height: 250 }}>
              {item.type === 'video' && item.video
                ? (
                  <Pressable style={StyleSheet.absoluteFill} onPress={() => setPlaying((p) => !p)}>
                    <Pic image={item.image} style={FILL} />
                    <View style={FILL}><VideoView player={player} style={FULL} contentFit="cover" nativeControls={false} /></View>
                  </Pressable>
                )
                : <Pic image={item.image} art={item.art} style={FILL} />}
            </View>
          )}
        />
        <View style={s.shade} pointerEvents="none" />
        <Watermark pos={{ bottom: 44, right: 12 }} />
        <View style={s.heroTxt} pointerEvents="none">
          <Text style={[s.heroTitle, slideW < 345 && { fontSize: 25, lineHeight: 28 }]}>{t('heroTitle')}</Text>
          <Text style={[s.heroSub, slideW < 360 && { fontSize: slideW < 345 ? 14.5 : 15 }]}>{t('heroSub')}</Text>
        </View>
        {page === 0 && !!videoSource && !playing && (
          <Pressable onPress={() => setPlaying(true)} style={s.heroPlay} accessibilityLabel="Play">
            <Sym n="play" size={16} color={C.white} />
          </Pressable>
        )}
        <View style={s.dots}>
          {HERO_SLIDES.map((x, i) => (
            <Pressable key={x.id} onPress={() => goTo(i)} hitSlop={6} style={[s.dotI, i === page && s.dotOn]} />
          ))}
        </View>
      </View>
      <Pressable onPress={onSearch} style={s.search} accessibilityRole="button">
        <Icon name="search" size={22} stroke={2} />
        <Text style={s.searchTxt}>{t('whereTo')}</Text>
        <View style={s.sDiv} />
        <Text style={s.sCity}>Douala</Text>
        <Icon name="chevRight" size={20} stroke={2.5} />
      </Pressable>
    </View>
  );
}

const titleOf = (l, t) => (l.sx != null && l.sx >= 0
  ? `${t(l.type === 'apartment' ? 'titleApt' : l.type === 'studio' ? 'titleStudio' : 'titleRoom')} ${t('sx' + l.sx)}`
  : t(l.type === 'apartment' ? 'aptIn' : l.type === 'studio' ? 'studioIn' : 'roomIn', { q: l.quartier }));

// Featured / recently viewed card (horizontal carousels). Tap = open the video feed on this home.
function HomeCard({ l, onOpen }) {
  const { t } = useI18n();
  const { isFav, toggleFav } = useStore();
  return (
    <Pressable onPress={() => onOpen(l)} style={({ pressed }) => [s.hc, pressed && { opacity: 0.9, transform: [{ scale: 0.985 }] }]}>
      <View style={s.hcImg}>
        <Pic image={l.image} room={l.room} style={FILL} />
        <VerifiedBadge style={{ position: 'absolute', top: 8, left: 8 }} />
        <HeartButton on={isFav(l)} onPress={() => toggleFav(l)} />
        <PlayMark />
        <Duration value={l.duration} style={{ left: 8, bottom: 8 }} />
      </View>
      <Text style={s.hcTitle}>{titleOf(l, t)}</Text>
      <View style={s.hcLine}><Icon name="pin" size={13} color={C.muted} /><Text style={s.hcSub} numberOfLines={1}>{l.quartier} · {t('bd', { n: l.bed })} · {l.area} m²</Text></View>
      <Text style={s.hcPrice}>{fmt(l.price)} / {t('night')}</Text>
    </Pressable>
  );
}

function VideoTile({ l, onOpen }) {
  const { t } = useI18n();
  return (
    <Pressable onPress={() => onOpen(l)} style={({ pressed }) => [s.vt, pressed && { opacity: 0.9 }]}>
      <Pic image={l.image} room={l.room} style={FILL} />
      <Fade stops={[[0.45, '#000', 0], [1, '#000', 0.65]]} />
      <PlayMark style={{ position: 'absolute', left: 39, top: 176 * 0.38 - 17 }} />
      <View style={s.vtFoot}>
        <Text style={s.vtTxt}>{titleOf(l, t)}</Text>
        <Text style={s.vtSub}>{l.quartier} · {fmt(l.price)}</Text>
      </View>
    </Pressable>
  );
}

const WHY = [['video', 'hmW1', 'hmW1s'], ['chat', 'hmW2', 'hmW2s'], ['lock', 'hmW3', 'hmW3s']];

export default function HomeScreen({ go, setType, onOpen, onSearch, onQuartier, onSeeQuartiers }) {
  const { t, lang } = useI18n();
  const [sel, setSel] = useState('apartment');
  const { reservations, recent } = useStore();
  const { setF, reset } = useFilters();
  const pending = reservations.find((r) => r.status === 'pending');
  const open = (l) => onOpen?.(l, LISTINGS);
  const budget = (pmin, pmax) => { reset(); setF((p) => ({ ...p, pmin, pmax })); setType('all'); go('explore'); };
  return (
    <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 12 }}>
      <Header />
      <View style={{ paddingHorizontal: 14 }}>
        <Hero onSearch={() => (onSearch ? onSearch() : go('explore'))} />
        <SectionTitle title={t('types')} green />
        <TypeTiles
          items={TYPE_ITEMS.slice(1)} value={sel}
          onChange={(k) => { setSel(k); setType(k); go('explore'); }}
        />
        <SectionTitle title={t('discover')} action={t('seeAll')} onAction={onSeeQuartiers || (() => go('explore'))} />
        <FlatList
          horizontal data={QUARTIERS} keyExtractor={(q) => q.id} showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ gap: 12, paddingRight: 14 }} snapToInterval={152} decelerationRate="fast"
          renderItem={({ item }) => <QuartierCard q={item} onPress={onQuartier || (() => go('explore'))} />}
        />
        {pending && (
          <Pressable onPress={() => go('bookings')} style={s.pend}>
            <Icon name="calendar" size={26} color="#7A5200" />
            <View style={{ flex: 1 }}>
              <Text style={s.pendT}>{t('hmPending')}</Text>
              <Text style={s.pendS}>{titleOf(pending.listing, t)} · {dateLabel(pending.checkIn, lang)}</Text>
            </View>
            <View style={s.pendBtn}><Text style={s.pendBtnTxt}>{t('hmFinish')}</Text></View>
          </Pressable>
        )}

        <SectionTitle title={t('hmVideos')} action={t('hmVideosSub')} muted />
        <FlatList horizontal data={LISTINGS} keyExtractor={(l) => l.id} showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 10, paddingTop: 2, paddingLeft: 2, paddingRight: 14, paddingBottom: 6 }}
          renderItem={({ item }) => <VideoTile l={item} onOpen={open} />} />

        <SectionTitle title={t('hmBudget')} />
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8, paddingBottom: 4 }}>
          {[['', '25000', 'hmB0'], ['25000', '50000', 'hmB1'], ['50000', '', 'hmB2']].map(([a, b, k]) => (
            <Pressable key={k} onPress={() => budget(a, b)} style={s.bud}><Text style={s.budTxt}>{t(k)}</Text></Pressable>
          ))}
        </ScrollView>

        <SectionTitle title={t('hmFeatured')} />
        <FlatList horizontal data={LISTINGS} keyExtractor={(l) => l.id} showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 12, paddingTop: 4, paddingRight: 14, paddingBottom: 6 }}
          renderItem={({ item }) => <HomeCard l={item} onOpen={open} />} />

        {recent.length > 0 && (
          <>
            <SectionTitle title={t('hmRecent')} />
            <FlatList horizontal data={recent} keyExtractor={(l) => l.id} showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 12, paddingTop: 4, paddingRight: 14, paddingBottom: 6 }}
              renderItem={({ item }) => <HomeCard l={item} onOpen={open} />} />
          </>
        )}

        <SectionTitle title={t('hmWhy')} />
        <View style={{ gap: 10 }}>
          {WHY.map(([ic, a, b]) => (
            <View key={a} style={s.why}>
              <View style={s.whyIc}><Icon name={ic} size={20} color={C.green} /></View>
              <View style={{ flex: 1 }}><Text style={s.whyT}>{t(a)}</Text><Text style={s.whyS}>{t(b)}</Text></View>
            </View>
          ))}
        </View>
      </View>
    </ScrollView>
  );
}

const s = StyleSheet.create({
  hc: { width: 210 },
  hcImg: { height: 140, borderRadius: 16, overflow: 'hidden', backgroundColor: '#C9DCC4', alignItems: 'center', justifyContent: 'center' },
  hcTitle: { fontSize: 14.5, fontWeight: '700', color: C.ink, marginTop: 7 },
  hcLine: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 2 },
  hcSub: { fontSize: 12, color: C.muted, flexShrink: 1 },
  hcPrice: { fontSize: 14.5, fontWeight: '800', color: C.greenDark, marginTop: 3 },
  vt: { width: 112, height: 176, borderRadius: 14, overflow: 'hidden', backgroundColor: '#C9DCC4' },
  vtFoot: { position: 'absolute', left: 8, right: 8, bottom: 8 },
  vtTxt: { color: C.white, fontSize: 12, fontWeight: '700', lineHeight: 15 },
  vtSub: { color: C.white, fontSize: 11, fontWeight: '600', lineHeight: 14, opacity: 0.9 },
  bud: { height: 40, paddingHorizontal: 15, borderRadius: 20, borderWidth: 1.5, borderColor: C.green, backgroundColor: C.white, alignItems: 'center', justifyContent: 'center' },
  budTxt: { color: C.greenDark, fontWeight: '700', fontSize: 13.5 },
  why: { flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: '#F1F9EE', borderRadius: 14, padding: 12 },
  whyIc: { width: 40, height: 40, borderRadius: 20, backgroundColor: C.white, alignItems: 'center', justifyContent: 'center' },
  whyT: { fontSize: 14, fontWeight: '700', color: C.ink },
  whyS: { fontSize: 12.5, color: C.muted, marginTop: 1 },
  pend: { flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: '#FFF6E3', borderWidth: 1, borderColor: '#F3D9A0', borderRadius: 14, padding: 12, marginTop: 14 },
  pendT: { fontSize: 14, fontWeight: '700', color: C.ink },
  pendS: { fontSize: 12.5, color: '#7A5200', marginTop: 1 },
  pendBtn: { height: 36, paddingHorizontal: 14, borderRadius: 18, backgroundColor: C.green, alignItems: 'center', justifyContent: 'center' },
  pendBtnTxt: { color: C.white, fontWeight: '700', fontSize: 13 },
  hero: { height: 250, borderRadius: 16, overflow: 'hidden', backgroundColor: '#C9DCC4' },
  shade: { ...StyleSheet.absoluteFill, backgroundColor: 'rgba(20,10,40,0.30)' },
  heroTxt: { position: 'absolute', top: 12, left: 14, right: 14, gap: 6 },
  heroTitle: { color: C.white, fontSize: 27, fontWeight: '800', lineHeight: 30, textShadowColor: 'rgba(0,0,0,0.55)', textShadowRadius: 5, textShadowOffset: { width: 0, height: 1 } },
  heroSub: { color: C.white, fontSize: 16, fontWeight: '600', lineHeight: 21, textShadowColor: 'rgba(0,0,0,0.6)', textShadowRadius: 4, textShadowOffset: { width: 0, height: 1 } },
  heroPlay: { position: 'absolute', alignSelf: 'center', top: 120, width: 40, height: 40, borderRadius: 20, borderWidth: 1.5, borderColor: C.white, backgroundColor: 'rgba(0,0,0,0.5)', alignItems: 'center', justifyContent: 'center' },
  dots: { position: 'absolute', bottom: 36, left: 0, right: 0, flexDirection: 'row', gap: 7, justifyContent: 'center' },
  dotI: { width: 10, height: 10, borderRadius: 5, backgroundColor: 'rgba(255,255,255,0.7)' },
  dotOn: { backgroundColor: '#2ECC40' },
  search: { flexDirection: 'row', alignItems: 'center', gap: 12, height: 50, marginTop: -26, marginHorizontal: 6, paddingHorizontal: 16, borderRadius: 16, backgroundColor: C.white, borderWidth: 1, borderColor: C.line, elevation: 5, shadowColor: '#000', shadowOpacity: 0.12, shadowRadius: 6, shadowOffset: { width: 0, height: 4 } },
  sDiv: { width: 1, height: 22, backgroundColor: C.line },
  sCity: { fontSize: 16, fontWeight: '700', color: C.ink },
  searchTxt: { flex: 1, fontSize: 15, color: C.muted },
});
