import React, { useState, useRef, useEffect } from 'react';
import {
  View, ScrollView, Pressable, StyleSheet, Image, Modal, FlatList, Alert, useWindowDimensions,
} from 'react-native';
import { Text } from './Type';
import { Icon, Solid, Sym } from './Icons';
import { useVideoPlayer, VideoView } from 'expo-video';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useI18n } from './i18n';
import { FILL, FULL, Pic } from './Art';
import Shine from './Shine';
import { fmt } from './data';
import { C, BrandMark, Watermark, Pulse } from './ui';

// Demo media. Real ones: src: require('./assets/interior.mp4'), photos: [{ image: require('./assets/p1.jpg') }, ...]
// A listing from your backend can carry its own `videos` / `photos` / `photoCount`.
export const DEFAULT_VIDEOS = [
  { id: 'in', label: 'videoInside', room: 'living', src: null, total: 90 },
  { id: 'out', label: 'videoOutside', art: 'bonapriso', src: null, total: 10 },
];
export const DEFAULT_PHOTOS = ['living', 'bedroom', 'kitchen', 'bath', 'balcony', 'dining', 'bedroom2', 'hall', 'terrace'].map((room) => ({ room }));

const mmss = (sec) => `${Math.floor(sec / 60)}:${String(Math.floor(sec % 60)).padStart(2, '0')}`;

function DetailHeader({ onBack }) {
  const { t } = useI18n();
  return (
    <View style={s.hdr}>
      <Pressable onPress={onBack} hitSlop={8} accessibilityLabel={t('back')}>
        <BrandMark house={[35, 32]} logoH={19} tag={12} tagGap={1} />
      </Pressable>
      <View style={s.cityPill}>
        <Solid name="pin" size={17} color={C.green} />
        <Text style={s.cityTxt}>Douala</Text>
        <Icon name="chevDown" size={16} stroke={2.5} />
      </View>
    </View>
  );
}

function VideoCard({ v, index, count, onLayout, h = 192 }) {
  const { t } = useI18n();
  const ref = useRef(null);
  const src = v.src;
  const player = useVideoPlayer(src, (p) => { p.loop = false; });
  const [playing, setPlaying] = useState(false);
  const [cur, setCur] = useState(0);
  const [total, setTotal] = useState(v.total);
  const [muted, setMuted] = useState(false);
  const [tw, setTw] = useState(1);

  useEffect(() => {
    const id = setInterval(() => {
      if (src) { setCur(player.currentTime || 0); if (player.duration > 0) setTotal(player.duration); }
      else if (playing) setCur((c) => c + 0.5); // demo clock when no video file yet
    }, 500);
    return () => clearInterval(id);
  }, [playing, src]);
  useEffect(() => { if (!src && cur >= total) { setPlaying(false); setCur(0); } }, [cur]);
  useEffect(() => { if (src) { playing ? player.play() : player.pause(); } }, [playing]);
  useEffect(() => { if (src) player.muted = muted; }, [muted]);
  useEffect(() => {
    if (!src) return;
    const sub = player.addListener('playToEnd', () => setPlaying(false));
    return () => sub.remove();
  }, [player]);

  const seek = (r) => {
    const x = Math.max(0, Math.min(1, r)) * total;
    setCur(x);
    if (src) player.currentTime = x;
  };
  const showCtl = playing || cur > 0;
  const pct = total ? Math.min(100, (cur / total) * 100) : 0;

  return (
    <View style={[s.video, { height: h }]} onLayout={onLayout}>
      {src
        ? <View style={FILL}><VideoView ref={ref} player={player} style={FULL} contentFit="cover" nativeControls={false} allowsFullscreen /></View>
        : <Pic image={v.image} room={v.room} art={v.art} style={FILL} />}
      {/* cover photo until the video is started */}
      {src && !showCtl && <Pic image={v.image} room={v.room} art={v.art} style={FILL} />}
      <Pressable style={StyleSheet.absoluteFill} onPress={() => setPlaying(!playing)} />
      <Watermark width={56} pos={{ top: 38, right: 10 }} />
      <View style={s.vBadge} pointerEvents="none">
        <Text style={s.vBadgeTxt} numberOfLines={1}>🎥 {t(v.label)}</Text>
      </View>
      <View style={s.vCount} pointerEvents="none"><Text style={s.vCountTxt}>{index + 1}/{count}</Text></View>
      {!playing && (
        <Pressable style={s.bigPlay} onPress={() => setPlaying(true)} accessibilityLabel="Play">
          <Sym n="play" size={16} color={C.green} />
        </Pressable>
      )}
      {showCtl ? (
        <View style={s.ctl}>
          <Pressable onPress={() => setPlaying(!playing)} hitSlop={8}>
            <Sym n={playing ? 'pause' : 'play'} size={13} color={C.white} />
          </Pressable>
          <Text style={s.time}>{mmss(cur)} / {mmss(total)}</Text>
          <Pressable style={s.track} onLayout={(e) => setTw(e.nativeEvent.layout.width)}
            onPress={(e) => seek(e.nativeEvent.locationX / tw)}>
            <View style={s.trackBg} />
            <View style={[s.trackFill, { width: `${pct}%` }]} />
            <View style={[s.knob, { left: `${pct}%` }]} />
          </Pressable>
          <Pressable onPress={() => setMuted(!muted)} hitSlop={8}>
            <Text style={{ fontSize: 12 }}>{muted ? '🔇' : '🔊'}</Text>
          </Pressable>
          <Pressable onPress={() => ref.current?.enterFullscreen?.()} hitSlop={8}>
            <Sym n="full" size={12} color={C.white} />
          </Pressable>
        </View>
      ) : (
        <View style={s.dur} pointerEvents="none"><Text style={s.durTxt}>{mmss(total)}</Text></View>
      )}
    </View>
  );
}

function GalleryVideo({ item, active, width, height }) {
  const { t } = useI18n();
  const player = useVideoPlayer(item.src ?? null, (p) => { p.loop = false; });
  useEffect(() => { if (!item.src) return; if (active) { player.muted = false; player.play(); } else player.pause(); }, [active]);
  return (
    <View style={{ width, height }}>
      {item.src
        ? <View style={FILL}><VideoView player={player} style={FULL} contentFit="cover" nativeControls /></View> /* same frame as the photos: fills it, no black bars */
        : <><Pic image={item.image} room={item.room} art={item.art} style={FILL} />
            <View style={s.gSoon}><Text style={{ color: C.white, fontSize: 14 }}>{t('videoSoon')}</Text></View></>}
      <View style={s.gLabel}><Text style={{ color: C.white, fontSize: 12.5, fontWeight: '600' }}>🎥 {t(item.label === 'videoInside' ? 'resVideoIn' : item.label === 'videoOutside' ? 'resVideoOut' : item.label)}</Text></View>
    </View>
  );
}

// items = videos first (interior, exterior), then photos. Swipe left/right through all of them.
export function Gallery({ photos, videos = [], start, onClose, onReserve, ready }) {
  const { t } = useI18n();
  const { width } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const items = [...videos.map((v) => ({ ...v, type: 'video' })), ...photos.map((p) => ({ ...p, type: 'photo' }))];
  const [i, setI] = useState(Math.min(start, items.length - 1));
  const [h, setH] = useState(0); // height left for the photo between the top bar and the thumbnails
  const list = useRef(null);
  const go = (k) => { const n = Math.max(0, Math.min(items.length - 1, k)); list.current?.scrollToIndex({ index: n, animated: true }); setI(n); };
  return (
    <Modal visible animationType="fade" onRequestClose={onClose} statusBarTranslucent>
      <View style={{ flex: 1, backgroundColor: '#000', paddingTop: insets.top, paddingBottom: insets.bottom }}>
        <View style={s.gTop}>
          <Pressable onPress={onClose} style={s.gClose} hitSlop={10}><Sym n="close" size={22} color={C.white} bold /></Pressable>
          <View style={s.gCount}><Text style={s.gCountTxt}>{i + 1} / {items.length}</Text></View>
          <View style={{ width: 38 }} />
        </View>
        <View style={{ flex: 1 }} onLayout={(e) => setH(e.nativeEvent.layout.height)}>
          {h > 0 && (
            <FlatList
              ref={list} data={items} horizontal pagingEnabled showsHorizontalScrollIndicator={false}
              initialScrollIndex={i} keyExtractor={(_, k) => String(k)}
              getItemLayout={(_, k) => ({ length: width, offset: width * k, index: k })}
              onMomentumScrollEnd={(e) => setI(Math.round(e.nativeEvent.contentOffset.x / width))}
              renderItem={({ item, index }) => (
                <View style={{ width, height: h, justifyContent: 'center' }}>
                  {item.type === 'video'
                    ? <GalleryVideo item={item} active={index === i} width={width} height={h * 0.74} />
                    : <View style={{ width, height: h * 0.74 }}><Pic image={item.image} room={item.room} style={FILL} /></View>}
                </View>
              )}
            />
          )}
          <Pressable onPress={() => go(i - 1)} style={[s.gNav, { left: 8 }]} hitSlop={10}><Sym n="left" size={20} color={C.white} bold /></Pressable>
          <Pressable onPress={() => go(i + 1)} style={[s.gNav, { right: 8 }]} hitSlop={10}><Sym n="right" size={20} color={C.white} bold /></Pressable>
        </View>
        <FlatList horizontal data={items} keyExtractor={(_, k) => 't' + k} showsHorizontalScrollIndicator={false}
          style={{ flexGrow: 0 }} contentContainerStyle={{ paddingHorizontal: 12, paddingVertical: 10, gap: 8 }}
          renderItem={({ item, index }) => (
            <Pressable onPress={() => go(index)} style={[s.gTh, index === i && s.gThOn]}>
              <Pic image={item.image} room={item.room} art={item.art} style={FILL} />
              {item.type === 'video' && <View style={s.gThPlay}><Sym n="play" size={9} color="#111" /></View>}
            </Pressable>
          )}
        />
        <Text style={s.gHint}>{t('resVideoHint')}</Text>
        {/* reserve straight from the video / photo, no need to close the viewer first */}
        {onReserve && <View style={s.gBook}><BookButton ready={ready} onPress={() => { onClose(); onReserve(); }} /></View>}
      </View>
    </Modal>
  );
}

// Big green button: "📅 Demander une réservation" (dates / guests missing) or "✅ Réserver maintenant".
export function BookButton({ ready, onPress, radius = 16, pad = 10 }) {
  const { t } = useI18n();
  return (
    <Pulse>
      <Pressable onPress={onPress} style={[s.book, { borderRadius: radius, paddingVertical: pad }]}>
        <Text style={s.bookT}>{ready ? `✅ ${t('bookNow')}` : `📅 ${t('bookCta')}`}</Text>
        <Text style={s.bookS}>{ready ? t('bookSub') : t('bookSubSel')}</Text>
        <Shine />
      </Pressable>
    </Pulse>
  );
}

const SpecCard = ({ label }) => (
  <View style={s.spec}><Text style={s.specTxt} numberOfLines={1}>{label}</Text></View>
);

export default function ListingDetailScreen({ listing: l, onBack, onDetails }) {
  const { t } = useI18n();
  const videos = l.videos || DEFAULT_VIDEOS;
  const photos = l.photos || DEFAULT_PHOTOS;
  const photoTotal = l.photoCount || photos.length;
  const [sel, setSel] = useState(0);
  const [gallery, setGallery] = useState(null);
  const [tab, setTab] = useState('videos');
  const scroll = useRef(null);
  const ys = useRef({});
  const mark = (k) => (e) => { ys.current[k] = e.nativeEvent.layout.y; };
  const jump = (k) => { setTab(k); scroll.current?.scrollTo({ y: Math.max((ys.current[k] || 0) - 6, 0), animated: true }); };
  const titleKey = l.type === 'apartment' ? 'titleApt' : l.type === 'studio' ? 'titleStudio' : 'titleRoom';

  return (
    <View style={{ flex: 1, backgroundColor: C.white }}>
      <DetailHeader onBack={onBack} />
      <ScrollView ref={scroll} showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 14, paddingBottom: 12 }}>
        <VideoCard v={videos[0]} index={0} count={videos.length} onLayout={mark('videos')} h={192} />

        <View onLayout={mark('photos')} style={s.photoHead}>
          <Text style={s.photoTitle}>🖼️ {t('photosTitle', { a: sel + 1, b: photoTotal })}</Text>
          <Pressable onPress={() => setGallery(sel + videos.length)} style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }} hitSlop={8}>
            <Text style={s.seeAll}>{t('seeAllPhotos')}</Text>
            <Sym n="arrow" size={13} color={C.green} bold />
          </Pressable>
        </View>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8, paddingBottom: 11 }}>
          {photos.map((p, i) => (
            <Pressable key={i} onPress={() => { setSel(i); setGallery(i + videos.length); }} style={[s.thumb, i === sel && s.thumbOn]}>
              <Pic image={p.image} room={p.room} style={FILL} />
            </Pressable>
          ))}
        </ScrollView>

        {videos[1] && <VideoCard v={videos[1]} index={1} count={videos.length} h={109} />}

        <View onLayout={mark('price')} style={s.titleRow}>
          <View style={{ flex: 1 }}>
            <Text style={s.title}>{t(titleKey)}</Text>
            <View style={s.verRow}>
              <Text style={s.verTxt}>🛡️ {t('verified')}</Text>
              <Pressable onPress={() => Alert.alert(t('verified'), t('verifiedInfo'))} hitSlop={10}>
                <Sym n="info" size={13} color={C.green} bold />
              </Pressable>
            </View>
          </View>
          <View style={s.pricePill}><Text style={s.priceTxt}>{fmt(l.price)} / {t('night')}</Text></View>
        </View>

        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={s.specs}>
          <SpecCard label={`🛏️ ${t('bedrooms', { n: l.bed })}`} />
          <SpecCard label={`🚿 ${t('bathrooms', { n: l.bath })}`} />
          <SpecCard label={`📐 ${l.area} m²`} />
          <SpecCard label={l.extra === 'ac' ? `❄️ ${t('ac')}` : `📶 ${t('wifi')}`} />
        </ScrollView>

        <View style={s.tabs}>
          {[
            { k: 'videos', icon: '🎥', label: t('videosTab', { n: videos.length }) },
            { k: 'photos', icon: '🖼️', label: t('photosTab') },
            { k: 'price', icon: '🏷️', label: t('priceTab') },
          ].map((x) => (
            <Pressable key={x.k} onPress={() => jump(x.k)} style={[s.tabBtn, tab === x.k && s.tabBtnOn]}>
              <Text style={s.tabTxt}>{x.icon} {x.label}</Text>
            </Pressable>
          ))}
        </View>

        <Text style={s.gridTitle}>{t('allPhotos', { n: photos.length })}</Text>
        <View style={s.grid}>
          {photos.map((p, i) => (
            <Pressable key={i} onPress={() => { setSel(i); setGallery(i + videos.length); }} style={s.gridItem}>
              <Pic image={p.image} room={p.room} style={FILL} />
            </Pressable>
          ))}
        </View>
      </ScrollView>

      {/* Pinned at the bottom: no empty space under the button */}
      <View style={s.cbar}>
        <Pressable style={s.cta} onPress={() => onDetails?.(l)}>
          <Text style={s.ctaTxt}>{t('moreDetails')}</Text>
          <Sym n="arrow" size={16} color={C.white} bold />
        </Pressable>
      </View>
      {gallery !== null && <Gallery photos={photos} videos={videos} start={gallery} onClose={() => setGallery(null)} onReserve={() => onDetails?.(l)} />}
    </View>
  );
}

const s = StyleSheet.create({
  hdr: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, paddingTop: 8, paddingBottom: 10 },
  cityPill: { flexDirection: 'row', alignItems: 'center', gap: 6, height: 30, paddingHorizontal: 12, borderRadius: 15, backgroundColor: '#E4F2E0' },
  cityTxt: { fontSize: 15, fontWeight: '700', color: C.ink },

  video: { borderRadius: 16, overflow: 'hidden', backgroundColor: '#C9DCC4', marginBottom: 12 },
  vBadge: { position: 'absolute', top: 10, left: 10, maxWidth: '78%', flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: 'rgba(0,0,0,0.55)', borderRadius: 14, paddingHorizontal: 10, paddingVertical: 4 },
  vBadgeTxt: { color: C.white, fontSize: 12.5, fontWeight: '600', flexShrink: 1 },
  vCount: { position: 'absolute', top: 10, right: 10, backgroundColor: 'rgba(0,0,0,0.5)', borderRadius: 12, paddingHorizontal: 10, paddingVertical: 3 },
  vCountTxt: { color: C.white, fontWeight: '700', fontSize: 12 },
  bigPlay: { position: 'absolute', alignSelf: 'center', top: '50%', marginTop: -20, width: 40, height: 40, borderRadius: 20, backgroundColor: C.white, alignItems: 'center', justifyContent: 'center' },
  dur: { position: 'absolute', right: 10, bottom: 10, backgroundColor: 'rgba(0,0,0,0.55)', borderRadius: 11, paddingHorizontal: 10, paddingVertical: 3 },
  durTxt: { color: C.white, fontWeight: '700', fontSize: 12 },
  ctl: { position: 'absolute', left: 0, right: 0, bottom: 0, flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 12, paddingVertical: 10, backgroundColor: 'rgba(0,0,0,0.35)' },
  time: { color: C.white, fontSize: 12, fontWeight: '600' },
  track: { flex: 1, height: 22, justifyContent: 'center' },
  trackBg: { height: 4, borderRadius: 2, backgroundColor: 'rgba(255,255,255,0.5)' },
  trackFill: { position: 'absolute', left: 0, height: 4, borderRadius: 2, backgroundColor: '#2ECC40' },
  knob: { opacity: 0, position: 'absolute', marginLeft: -7, width: 14, height: 14, borderRadius: 7, backgroundColor: C.white },

  photoHead: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 0, marginBottom: 10 },
  photoTitle: { fontSize: 15, fontWeight: '800', color: C.greenDark },
  seeAll: { color: C.green, fontWeight: '700', fontSize: 13 },
  thumb: { width: 72, height: 64, borderRadius: 10, overflow: 'hidden', borderWidth: 3, borderColor: '#C9DCC4', backgroundColor: '#C9DCC4' },
  thumbOn: { width: 80, borderColor: C.green },

  titleRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 1 },
  title: { fontSize: 21, fontWeight: '800', color: C.greenDark },
  verRow: { flexDirection: 'row', alignItems: 'center', gap: 5, marginTop: 4 },
  verTxt: { fontSize: 13, fontWeight: '700', color: C.green },
  pricePill: { backgroundColor: '#DCEFD6', borderRadius: 16, paddingHorizontal: 12, paddingVertical: 6 },
  priceTxt: { fontSize: 14.5, fontWeight: '800', color: C.greenDark },

  specs: { flexDirection: 'row', flexGrow: 1, gap: 8, paddingTop: 11, paddingBottom: 4 },
  spec: { flexGrow: 1, flexShrink: 1, minHeight: 32, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, paddingHorizontal: 8, borderRadius: 10, backgroundColor: C.white, borderWidth: 1, borderColor: C.line, elevation: 2, shadowColor: '#000', shadowOpacity: 0.06, shadowRadius: 5, shadowOffset: { width: 0, height: 2 } },
  specTxt: { fontSize: 12, fontWeight: '700', color: C.ink },

  tabs: { flexDirection: 'row', gap: 7, marginTop: 7 },
  tabBtn: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, height: 32, borderRadius: 12, backgroundColor: '#EEF6EB' },
  tabBtnOn: { backgroundColor: '#D6EDD0', elevation: 2, shadowColor: '#000', shadowOpacity: 0.12, shadowRadius: 4, shadowOffset: { width: 0, height: 2 } },
  tabTxt: { fontSize: 13, fontWeight: '700', color: C.greenDark },

  cta: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 4, height: 38, borderRadius: 19, backgroundColor: C.green },
  ctaTxt: { color: C.white, fontSize: 16, fontWeight: '800' },

  gridTitle: { fontSize: 15, fontWeight: '800', color: C.greenDark, marginTop: 18, marginBottom: 10 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  gridItem: { width: '31%', flexGrow: 1, maxWidth: '31.9%', height: 100, borderRadius: 10, overflow: 'hidden', backgroundColor: '#C9DCC4' },
  cbar: { paddingHorizontal: 14, paddingTop: 10, paddingBottom: 24, borderTopWidth: 1, borderTopColor: C.line, backgroundColor: C.white },
  gSoon: { position: 'absolute', left: 0, right: 0, bottom: 24, alignItems: 'center' },
  gLabel: { position: 'absolute', top: 10, left: 10, backgroundColor: 'rgba(0,0,0,0.55)', borderRadius: 12, paddingHorizontal: 10, paddingVertical: 4 },
  gTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 14, paddingTop: 14, paddingBottom: 8 },
  gClose: { width: 38, height: 38, borderRadius: 19, backgroundColor: 'rgba(255,255,255,0.18)', alignItems: 'center', justifyContent: 'center' },
  gCount: { backgroundColor: 'rgba(255,255,255,0.18)', borderRadius: 12, paddingHorizontal: 10, paddingVertical: 4 },
  gCountTxt: { color: C.white, fontSize: 13, fontWeight: '600' },
  gNav: { position: 'absolute', top: '50%', marginTop: -17, width: 34, height: 34, borderRadius: 17, backgroundColor: C.green, borderWidth: 1.5, borderColor: C.white, alignItems: 'center', justifyContent: 'center', elevation: 4, shadowColor: '#000', shadowOpacity: 0.4, shadowRadius: 3, shadowOffset: { width: 0, height: 2 } },
  gTh: { width: 54, height: 54, borderRadius: 9, overflow: 'hidden', borderWidth: 2, borderColor: 'transparent', opacity: 0.6, backgroundColor: '#222' },
  gThOn: { borderColor: C.white, opacity: 1 },
  gThPlay: { position: 'absolute', left: '50%', top: '50%', marginLeft: -10, marginTop: -10, width: 20, height: 20, borderRadius: 10, backgroundColor: C.white, alignItems: 'center', justifyContent: 'center', paddingLeft: 1 },
  gHint: { textAlign: 'center', fontSize: 12.5, color: '#BBB', paddingBottom: 18 },
  gBook: { paddingHorizontal: 14, paddingTop: 8, paddingBottom: 14 },
  book: { backgroundColor: C.green, paddingHorizontal: 6, alignItems: 'center', overflow: 'hidden' },
  bookT: { color: C.white, fontSize: 18, fontWeight: '800', textAlign: 'center' },
  bookS: { color: C.white, fontSize: 12, marginTop: 2, textAlign: 'center' },
});
