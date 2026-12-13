import React, { useRef, useState } from 'react';
import { View, ScrollView, Pressable, StyleSheet, Image, KeyboardAvoidingView, Platform, Animated, Easing } from 'react-native';
import { Text, TextInput } from './Type';
import { FacebookIcon, Fade, GoogleIcon, Icon, Solid, Sym } from './Icons';
import { useI18n } from './i18n';
import { useAuth } from './auth';
import { C, BackButton, BrandMark } from './ui';
import { FILL, Pic } from './Art';
import Shine from './Shine';

// [fr, en, dial code, flag]
export const COUNTRIES = [
  ['Cameroun', 'Cameroon', '+237', '🇨🇲'], ['France', 'France', '+33', '🇫🇷'], ['États-Unis', 'United States', '+1', '🇺🇸'],
  ['Canada', 'Canada', '+1', '🇨🇦'], ['Côte d’Ivoire', 'Côte d’Ivoire', '+225', '🇨🇮'], ['Sénégal', 'Senegal', '+221', '🇸🇳'],
  ['Gabon', 'Gabon', '+241', '🇬🇦'], ['Nigeria', 'Nigeria', '+234', '🇳🇬'], ['Belgique', 'Belgium', '+32', '🇧🇪'],
  ['Royaume-Uni', 'United Kingdom', '+44', '🇬🇧'],
];

const Top = ({ onBack, title, step, labels }) => (
  <View>
    <BackButton onPress={onBack} style={s.back} />
    <Text style={s.title}>{title}</Text>
    {!!step && (
      <View style={s.stepper}>
        {labels.map((lb, i) => {
          const k = i + 1; const done = k < step; const cur = k === step;
          return (
            <React.Fragment key={lb}>
              {i > 0 && <View style={[s.bar, k <= step && { backgroundColor: C.green }]} />}
              <View style={s.stepItem}>
                <View style={[s.dot, (done || cur) && { backgroundColor: C.green }]}>
                  {done ? <Sym n="check" size={13} color={C.white} bold /> : <Text style={[s.dotTxt, cur && { color: C.white }]}>{k}</Text>}
                </View>
                <Text style={[s.stepLb, cur && { color: C.ink, fontWeight: '700' }]}>{lb}</Text>
              </View>
            </React.Fragment>
          );
        })}
      </View>
    )}
  </View>
);

const Label = ({ children, req }) => <Text style={s.label}>{children}{req && <Text style={{ color: '#D32F2F' }}> *</Text>}</Text>;

function Field({ icon, value, onChangeText, secure, ok, ...rest }) {
  const [show, setShow] = useState(false);
  return (
    <View style={s.field}>
      <Icon name={icon} size={20} />
      <TextInput style={s.input} placeholderTextColor="#757575" value={value} onChangeText={onChangeText} secureTextEntry={secure && !show} autoCapitalize="none" autoCorrect={false} {...rest} />
      {secure && <Pressable onPress={() => setShow(!show)} hitSlop={10}><Text style={{ fontSize: 16, opacity: show ? 1 : 0.7 }}>👁️</Text></Pressable>}
      {ok && <View style={s.okDot}><Sym n="check" size={12} color={C.white} bold /></View>}
    </View>
  );
}

function CountryPicker({ value, onChange }) {
  const { lang } = useI18n();
  const [open, setOpen] = useState(false);
  const label = (i) => `${COUNTRIES[i][3]} ${COUNTRIES[i][lang === 'fr' ? 0 : 1]} (${COUNTRIES[i][2]})`;
  return (
    <View>
      <Pressable style={s.field} onPress={() => setOpen(!open)}>
        <Text style={[s.input, { paddingVertical: 0 }]}>{label(value)}</Text>
        <Icon name="chevDown" size={14} stroke={2.5} />
      </Pressable>
      {open && (
        <View style={s.list}>
          {COUNTRIES.map((_, i) => (
            <Pressable key={i} style={[s.opt, i === value && { backgroundColor: C.mint }]} onPress={() => { onChange(i); setOpen(false); }}>
              <Text style={{ fontSize: 15, color: C.ink }}>{label(i)}</Text>
            </Pressable>
          ))}
        </View>
      )}
    </View>
  );
}

// 6 boxes backed by one hidden-ish TextInput per box (auto-advance, backspace, paste of 6 digits).
function PinBoxes({ value, onChange }) {
  const refs = useRef([]);
  const set = (i, txt) => {
    const digits = txt.replace(/\D/g, '');
    if (digits.length > 1) { onChange(digits.slice(0, 6)); refs.current[Math.min(digits.length, 5)]?.focus(); return; } // paste
    const arr = value.padEnd(6, ' ').split('');
    arr[i] = digits || ' ';
    onChange(arr.join('').replace(/ +$/, '').replace(/ /g, ''));
    if (digits && i < 5) refs.current[i + 1]?.focus();
  };
  return (
    <View style={s.pins}>
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <TextInput
          key={i} ref={(r) => (refs.current[i] = r)} style={s.pin} keyboardType="number-pad" maxLength={6}
          value={value[i] || ''} onChangeText={(x) => set(i, x)}
          onKeyPress={(e) => { if (e.nativeEvent.key === 'Backspace' && !value[i] && i > 0) refs.current[i - 1]?.focus(); }}
        />
      ))}
    </View>
  );
}

// user: "👤＋ Créer un compte"
const Primary = ({ label, onPress, disabled, user }) => (
  <Pressable onPress={onPress} disabled={disabled} style={[s.primary, disabled && { backgroundColor: '#B7C2B9' }]}>
    {user && <><Text style={s.primaryTxt}>👤</Text><Sym n="plusW" size={16} color={C.white} bold /></>}
    <Text style={[s.primaryTxt, user && { marginLeft: 4 }]}>{label}</Text>
  </Pressable>
);


// Big green support card: floating money emojis + pulsing WhatsApp button to draw the tap.
function SupportCard({ onPress }) {
  const { t } = useI18n();
  const float = useRef(new Animated.Value(0)).current;
  const pulse = useRef(new Animated.Value(0)).current;
  React.useEffect(() => {
    const loop = (v, ms) => Animated.loop(Animated.sequence([
      Animated.timing(v, { toValue: 1, duration: ms, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
      Animated.timing(v, { toValue: 0, duration: ms, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
    ]));
    const a = loop(float, 1200); const b = loop(pulse, 800); a.start(); b.start();
    return () => { a.stop(); b.stop(); };
  }, []); // eslint-disable-line
  const ty = (k) => ({ transform: [{ translateY: float.interpolate({ inputRange: [0, 1], outputRange: [0, k] }) }, { rotate: float.interpolate({ inputRange: [0, 1], outputRange: ['-8deg', '8deg'] }) }] });
  const scale = pulse.interpolate({ inputRange: [0, 1], outputRange: [1, 1.035] });
  return (
    <View style={s.csShadow}><View style={s.cs}>
      <Fade from={[0.34, 0]} to={[0.66, 1]} stops={[[0, '#25A244', 1], [1, '#12631F', 1]]} />
      <Animated.Text style={[s.em, { left: '10%', top: '10%', fontSize: 26 }, ty(-9)]}>💰</Animated.Text>
      <Animated.Text style={[s.em, { right: '9%', top: '7%', fontSize: 26 }, ty(9)]}>💵</Animated.Text>
      <Animated.Text style={[s.em, { left: '22%', top: '30%', fontSize: 18 }, ty(-7)]}>💵</Animated.Text>
      <Animated.Text style={[s.em, { right: '20%', top: '28%', fontSize: 20 }, ty(7)]}>💰</Animated.Text>
      <View style={{ alignSelf: 'center' }}><Image source={require('./assets/avatar.jpg')} style={s.csImg} /><View style={s.csDot} /></View>
      <Text style={s.csT}>{t('auFt')}</Text>
      <Text style={s.csS}>{t('auFs')}</Text>
      <Animated.View style={{ transform: [{ scale }] }}>
        <Pressable onPress={onPress} style={s.csBtn}><Solid name="whatsapp" size={22} color={C.green} /><Text style={s.csBtnTxt}>{t('auSp')}</Text><Shine color="#25A244" opacity={0.28} width={0.4} every={2600} move={0.6} /></Pressable>
      </Animated.View>
    </View></View>
  );
}

// mode: 'signup' | 'login'. onDone(user) when an account exists/logs in. onExplore / onSupport come from the success screen.
// Social sign-in buttons (Google / Facebook / Apple). Apple is mandatory on iOS as soon as another social login is offered.
const DEMO_PROFILE = { google: ['Marie', 'Kamga'], facebook: ['Jean', 'Talla'], apple: ['Alex', 'Mbarga'] };
const PROVIDER_NAME = { google: 'Google', facebook: 'Facebook', apple: 'Apple' };
function SocialButtons({ onPick }) {
  const { t } = useI18n();
  return (
    <View style={{ gap: 9 }}>
      <Pressable onPress={() => onPick('google')} style={s.soBtn}><GoogleIcon /><Text style={s.soTxt}>{t('soG')}</Text></Pressable>
      <Pressable onPress={() => onPick('facebook')} style={s.soBtn}><FacebookIcon /><Text style={s.soTxt}>{t('soF')}</Text></Pressable>
      <Pressable onPress={() => onPick('apple')} style={[s.soBtn, { backgroundColor: '#000', borderColor: '#000' }]}><Solid name="apple" size={20} /><Text style={[s.soTxt, { color: '#fff' }]}>{t('soA')}</Text></Pressable>
      <View style={s.soSep}><View style={s.soLine} /><Text style={s.soOr}>{t('soOr')}</Text><View style={s.soLine} /></View>
    </View>
  );
}

export default function AuthFlow({ listing, mode = 'signup', onClose, onDone, onExplore, onSupport }) {
  const { t, lang } = useI18n();
  const { signUp, logIn, socialLogIn } = useAuth();
  const [soc, setSoc] = useState(null); // provider chosen on the social buttons
  const [step, setStep] = useState('welcome'); // welcome | login | 1..4 | 5 (success)
  const [d, setD] = useState({ first: '', last: '', password: '', gender: '', country: 0, phone: '', pin: '', pin2: '', t1: false, t2: false });
  const [err, setErr] = useState('');
  const [toast, setToast] = useState(false);
  const [created, setCreated] = useState(null);
  const set = (k) => (v) => setD((p) => ({ ...p, [k]: v }));
  const labels = t('auSteps').split('|');
  const digits = d.phone.replace(/\D/g, '');
  const rules = [d.password.length >= 8, /[A-Za-z]/.test(d.password) && /\d/.test(d.password), /[^A-Za-z0-9]/.test(d.password)];
  const pinFull = d.pin.length === 6 && d.pin2.length === 6;
  const soon = () => { setToast(true); setTimeout(() => setToast(false), 1700); };

  React.useEffect(() => { if (mode === 'login') setStep('login'); else if (mode === 'signup-direct') setStep(1); }, []); // eslint-disable-line

  const backFrom = () => setStep(step === 1 || step === 'login' || step === 'wa' ? 'welcome' : step - 1);
  const pickSocial = (p) => {
    const u = socialLogIn(p);
    if (u) { onDone?.(u); return; } // already linked: straight in
    setSoc(p); setD((x) => ({ ...x, first: DEMO_PROFILE[p][0], last: DEMO_PROFILE[p][1], phone: '' })); setStep('wa');
  };

  let body;
  if (step === 'welcome') {
    body = (
      <View style={{ flex: 1 }}>
        {listing
          ? <View style={s.hero}><Pic image={listing.image} room={listing.room} style={FILL} /></View>  // the apartment's cover photo
          : <Image source={require('./assets/living.jpg')} style={s.hero} />}
        <Fade stops={[[0.55, '#fff', 0], [1, '#fff', 1]]} style={s.heroFade} />
        <Pressable onPress={onClose} style={s.x} hitSlop={10}><Sym n="close" size={16} color={C.white} /></Pressable>
        <View style={s.welcome}>
          <View style={{ alignItems: 'center' }}><BrandMark house={[46, 42]} tag={12} tagWeight="400" tagColor={C.ink} align="center" /></View>
          <Text style={s.wTitle}>{t('auWt')}</Text>
          <Text style={s.wSub}>{t('auWs')}</Text>
          <SocialButtons onPick={pickSocial} />
          <Primary label={t('auCr')} user onPress={() => setStep(1)} />
          <Pressable onPress={() => setStep('login')} style={s.secondary}><Text style={s.secondaryTxt}>👤 {t('auLi')}</Text></Pressable>
        </View>
      </View>
    );
  } else if (step === 'login') {
    body = (
      <>
        <Top onBack={backFrom} title={t('auLi')} />
        <ScrollView contentContainerStyle={s.pad} keyboardShouldPersistTaps="handled">
          <SocialButtons onPick={pickSocial} />
          <Label>{t('auCo')}</Label><CountryPicker value={d.country} onChange={set('country')} />
          <Label>{t('auPh')}</Label><Field icon="phone" value={d.phone} onChangeText={(v) => set('phone')(v.replace(/[^\d\s]/g, ''))} keyboardType="phone-pad" placeholder="6 12 34 56 78" />
          <Label>{t('auPw')}</Label><Field icon="lock" secure value={d.password} onChangeText={set('password')} />
          {!!err && <Text style={s.err}>{err}</Text>}
        </ScrollView>
        <View style={s.foot}>
          <Primary label={t('auLi')} onPress={() => { const u = logIn(d.country, digits, d.password); if (!u) { setErr(t('auNf')); return; } onDone?.(u); }} />
          <Text style={s.linkRow}>{t('auNa')} <Text style={s.link} onPress={() => { setErr(''); setStep(1); }}>{t('auCr')}</Text></Text>
        </View>
      </>
    );
  } else if (step === 'wa') {
    body = (
      <>
        <Top onBack={backFrom} title={t('soWt')} />
        <ScrollView contentContainerStyle={s.pad} keyboardShouldPersistTaps="handled">
          <View style={s.soChip}>
            {soc === 'google' ? <GoogleIcon /> : soc === 'facebook' ? <FacebookIcon /> : <Solid name="apple" size={20} color="#111" />}
            <Text style={{ fontSize: 13.5, color: C.ink }}>{t('soCn', { p: PROVIDER_NAME[soc] })} · <Text style={{ fontWeight: '800' }}>{d.first} {d.last}</Text></Text>
          </View>
          <Text style={s.info}>{t('soWi', { n: d.first })}</Text>
          <Label>{t('auCo')}</Label><CountryPicker value={d.country} onChange={set('country')} />
          <Label req>{t('auPh')}</Label><Field icon="phone" value={d.phone} onChangeText={(v) => set('phone')(v.replace(/[^\d\s]/g, ''))} keyboardType="phone-pad" placeholder="6 12 34 56 78" />
          <View style={s.note}><Icon name="info" size={16} color={C.greenDark} /><Text style={s.noteTxt}>{t('soWn')}</Text></View>
        </ScrollView>
        <View style={s.foot}>
          <Primary label={t('auNx')} disabled={!(digits.length >= 8 && digits.length <= 12)} onPress={() => {
            // <- create / link the account on your backend here (send the provider token)
            const u = signUp({ first: d.first, last: d.last, gender: '', country: d.country, digits, phone: `${COUNTRIES[d.country][2]} ${d.phone.trim()}`, password: null, provider: soc });
            setCreated(u); setStep(5);
          }} />
        </View>
      </>
    );
  } else if (step === 1) {
    const ok = d.first.trim() && d.last.trim() && rules.every(Boolean);
    body = (
      <>
        <Top onBack={backFrom} title={t('auT1')} step={1} labels={labels} />
        <ScrollView contentContainerStyle={s.pad} keyboardShouldPersistTaps="handled">
          <Label req>{t('auFn')}</Label><Field icon="user" value={d.first} onChangeText={set('first')} autoCapitalize="words" ok={!!d.first.trim()} />
          <Label req>{t('auLn')}</Label><Field icon="user" value={d.last} onChangeText={set('last')} autoCapitalize="words" ok={!!d.last.trim()} />
          <Label req>{t('auPw')}</Label><Field icon="lock" secure value={d.password} onChangeText={set('password')} />
          <View style={s.rules}>
            {['auR1', 'auR2', 'auR3'].map((k, i) => (
              <View key={k} style={s.ruleRow}>
                <View style={[s.ruleDot, rules[i] && { backgroundColor: C.green }]}><Sym n="check" size={9} color={C.white} bold /></View>
                <Text style={[s.ruleTxt, rules[i] && { color: C.ink }]}>{t(k)}</Text>
              </View>
            ))}
          </View>
          <Label>{t('auG')}</Label>
          <View style={{ flexDirection: 'row', gap: 12 }}>
            {[['m', 'male', 'auM'], ['f', 'female', 'auF']].map(([k, ic, lb]) => (
              <Pressable key={k} onPress={() => set('gender')(k)} style={[s.gender, d.gender === k && s.genderOn]}>
                <Sym n={ic} size={18} color={C.green} bold /><Text style={{ fontSize: 12.5, color: C.ink }}>{t(lb)}</Text>
              </Pressable>
            ))}
          </View>
        </ScrollView>
        <View style={s.foot}><Primary label={t('auNx')} disabled={!ok} onPress={() => setStep(2)} /></View>
      </>
    );
  } else if (step === 2) {
    body = (
      <>
        <Top onBack={backFrom} title={t('auT2')} step={2} labels={labels} />
        <ScrollView contentContainerStyle={s.pad} keyboardShouldPersistTaps="handled">
          <Text style={[s.info, { marginBottom: 0 }]}>{t('auPi')}</Text>
          <Label>{t('auCo')}</Label><CountryPicker value={d.country} onChange={set('country')} />
          <Label req>{t('auPh')}</Label><Field icon="phone" value={d.phone} onChangeText={(v) => set('phone')(v.replace(/[^\d\s]/g, ''))} keyboardType="phone-pad" placeholder="6 12 34 56 78" />
          <View style={s.note}><Icon name="info" size={16} color={C.greenDark} /><Text style={s.noteTxt}>{t('auPn')}</Text></View>
        </ScrollView>
        <View style={s.foot}><Primary label={t('auNx')} disabled={!(digits.length >= 8 && digits.length <= 12)} onPress={() => setStep(3)} /></View>
      </>
    );
  } else if (step === 3) {
    const same = d.pin === d.pin2;
    body = (
      <>
        <Top onBack={backFrom} title={t('auT3')} step={3} labels={labels} />
        <ScrollView contentContainerStyle={s.pad} keyboardShouldPersistTaps="handled">
          <Text style={[s.info, { marginBottom: 0 }]}>{t('auCi')}</Text>
          <Label req>{t('auC1')}</Label><PinBoxes value={d.pin} onChange={set('pin')} />
          <View style={{ height: 2 }} />
          <Label req>{t('auC2')}</Label><PinBoxes value={d.pin2} onChange={set('pin2')} />
          {pinFull && (
            <View style={[s.note, !same && { backgroundColor: '#FDECEA' }]}>
              <Icon name="check" size={22} color={same ? C.greenDark : '#C0392B'} />
              <Text style={s.noteTxt}>{same ? t('auOk') : t('auKo')}</Text>
            </View>
          )}
        </ScrollView>
        <View style={s.foot}><Primary label={t('auNx')} disabled={!(pinFull && same)} onPress={() => setStep(4)} /></View>
      </>
    );
  } else if (step === 4) {
    const Check = ({ k, text, link }) => {
      const [a, b] = text.split('%'); // "J'accepte les %Conditions%"
      return (
        <View style={s.checkRow}>
          <Pressable onPress={() => set(k)(!d[k])} style={[s.box, d[k] && { backgroundColor: C.green, borderColor: C.green }]}>{d[k] && <Sym n="check" size={14} color={C.white} bold />}</Pressable>
          <Text style={s.checkTxt}>{a}<Text style={s.link} onPress={soon}>{b}</Text></Text>
        </View>
      );
    };
    body = (
      <>
        <Top onBack={backFrom} title={t('auT4')} step={4} labels={labels} />
        <ScrollView contentContainerStyle={[s.pad, { alignItems: 'center' }]}>
          <Icon name="terms" size={86} color={C.green} stroke={1.4} style={{ marginTop: 8 }} />
          <Text style={s.h2}>{t('auT4')}</Text>
          <View style={{ alignSelf: 'stretch' }}>
            <Check k="t1" text={t('auTa').replace(/%([^%]+)%/, '%$1')} />
            <Check k="t2" text={t('auTb').replace(/%([^%]+)%/, '%$1')} />
          </View>
        </ScrollView>
        <View style={s.foot}>
          <Primary label={t('auCm')} disabled={!(d.t1 && d.t2)} onPress={() => {
            // <- create the account on your backend here (hash the password and the code)
            const u = signUp({ first: d.first.trim(), last: d.last.trim(), gender: d.gender, country: d.country, digits, phone: `${COUNTRIES[d.country][2]} ${d.phone.trim()}`, password: d.password, pin: d.pin });
            setCreated(u); setStep(5);
          }} />
        </View>
      </>
    );
  } else {
    body = (
      <ScrollView contentContainerStyle={[s.pad, { alignItems: 'center', paddingTop: 34 }]}>
        <BrandMark house={[40, 36]} tag={12} tagWeight="400" tagColor={C.ink} />
        <View style={s.halo}><View style={s.bigCheck}><Sym n="check" size={40} color={C.white} bold /></View></View>
        <Text style={[s.title, { marginBottom: 8 }]}>{t('auDn')}</Text>
        <Text style={s.welcomeLn}>{t('auWb', { n: '|' }).split('|').map((x, i) => (i ? <Text key={i}><Text style={{ fontWeight: '800' }}>{created?.first || ''}</Text>{x}</Text> : x))}</Text>
        <Text style={[s.info, { marginTop: 8 }]}>{t('auDs')}</Text>
        <View style={{ alignSelf: 'stretch', marginTop: 8 }}>
          <Primary label={'🏠 ' + t('auEx')} onPress={onExplore} />
        </View>
        <View style={{ alignSelf: 'stretch' }}><SupportCard onPress={onSupport} /></View>
      </ScrollView>
    );
  }

  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: C.white }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      {body}
      {toast && <View style={s.toast} pointerEvents="none"><Text style={{ color: C.white, fontSize: 13 }}>{t('paySoon')}</Text></View>}
    </KeyboardAvoidingView>
  );
}

const s = StyleSheet.create({
  soBtn: { height: 46, borderRadius: 12, borderWidth: 1, borderColor: C.line, backgroundColor: C.white, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10 },
  soTxt: { fontSize: 15, fontWeight: '700', color: C.ink },
  soSep: { flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 3, marginBottom: 0 },
  soLine: { flex: 1, height: 1, backgroundColor: C.line },
  soOr: { fontSize: 13, color: C.muted },
  soChip: { flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: C.mint, borderRadius: 12, paddingVertical: 10, paddingHorizontal: 12, marginBottom: 12 },
  back: { marginTop: 12, marginLeft: 14 },
  title: { fontSize: 21, fontWeight: '800', color: C.ink, textAlign: 'center', marginBottom: 12 },
  stepper: { flexDirection: 'row', alignItems: 'flex-start', paddingHorizontal: 16, paddingBottom: 8 },
  stepItem: { alignItems: 'center', gap: 3, minWidth: 46 },
  bar: { flex: 1, height: 2, backgroundColor: '#E3E8E3', marginTop: 12 },
  dot: { width: 26, height: 26, borderRadius: 13, backgroundColor: '#EEF0EE', alignItems: 'center', justifyContent: 'center' },
  dotTxt: { fontSize: 13, fontWeight: '800', color: C.muted },
  stepLb: { fontSize: 11, color: C.muted },
  pad: { paddingHorizontal: 18, paddingTop: 6, paddingBottom: 14 },
  label: { fontSize: 13.5, fontWeight: '700', color: C.ink, marginTop: 12, marginBottom: 6 },
  field: { flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: 46, paddingHorizontal: 12, borderWidth: 1, borderColor: C.line, borderRadius: 12, backgroundColor: C.white },
  input: { flex: 1, fontSize: 15, color: C.ink, paddingVertical: 8, marginLeft: 1 },
  okDot: { width: 22, height: 22, borderRadius: 11, backgroundColor: C.green, alignItems: 'center', justifyContent: 'center' },
  list: { borderWidth: 1, borderColor: C.line, borderRadius: 12, marginTop: 4, overflow: 'hidden' },
  opt: { paddingHorizontal: 12, paddingVertical: 11 },
  rules: { backgroundColor: '#F1F9EE', borderRadius: 12, paddingVertical: 11, paddingHorizontal: 12, marginTop: 8, gap: 3 },
  ruleRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  ruleDot: { width: 15, height: 15, borderRadius: 8, backgroundColor: '#C9D2CB', alignItems: 'center', justifyContent: 'center' },
  ruleTxt: { fontSize: 12, color: C.muted },
  gender: { flex: 1, height: 50, borderWidth: 1, borderColor: C.line, borderRadius: 12, alignItems: 'center', justifyContent: 'center', backgroundColor: C.white },
  genderOn: { borderWidth: 2, borderColor: C.green, backgroundColor: '#F1F9EE' },
  foot: { paddingHorizontal: 18, paddingTop: 10, paddingBottom: 16 },
  primary: { height: 50, borderRadius: 12, backgroundColor: C.green, flexDirection: 'row', alignItems: 'center', justifyContent: 'center' },
  primaryTxt: { color: C.white, fontSize: 16, fontWeight: '800' },
  secondary: { height: 48, borderWidth: 1, borderColor: C.line, borderRadius: 12, marginTop: 12, alignItems: 'center', justifyContent: 'center', flexDirection: 'row', backgroundColor: C.white },
  secondaryTxt: { fontSize: 15, fontWeight: '700', color: C.ink },
  linkRow: { textAlign: 'center', fontSize: 13.5, marginTop: 12, color: C.ink },
  link: { color: C.green, fontWeight: '700', textDecorationLine: 'underline' },
  err: { color: '#D32F2F', fontSize: 13, marginTop: 10 },
  info: { fontSize: 13.5, color: C.ink, textAlign: 'center', marginTop: 4, marginBottom: 8, marginHorizontal: 6, lineHeight: 19.5 },
  note: { flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: '#F1F9EE', borderRadius: 12, padding: 12, marginTop: 14 },
  noteTxt: { flex: 1, fontSize: 13, color: C.ink },
  pins: { flexDirection: 'row', gap: 8 },
  pin: { flex: 1, minWidth: 0, height: 48, borderWidth: 1.5, borderColor: C.green, borderRadius: 10, textAlign: 'center', fontSize: 20, fontWeight: '700', color: C.ink, padding: 0 },
  h2: { fontSize: 19, fontWeight: '800', color: C.ink, marginTop: 14, marginBottom: 8 },
  checkRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 12, marginVertical: 8, paddingHorizontal: 4 },
  box: { width: 24, height: 24, borderRadius: 6, borderWidth: 2, borderColor: '#B8C0BA', alignItems: 'center', justifyContent: 'center', backgroundColor: C.white },
  checkTxt: { flex: 1, fontSize: 14.5, color: C.ink, lineHeight: 20 },
  hero: { width: '100%', height: '34%', overflow: 'hidden' },
  heroFade: { bottom: undefined, height: '34%' },
  x: { position: 'absolute', top: 14, left: 14, width: 36, height: 36, borderRadius: 18, backgroundColor: 'rgba(0,0,0,0.35)', alignItems: 'center', justifyContent: 'center' },
  welcome: { flex: 1, paddingHorizontal: 22, marginTop: -26, paddingBottom: 16, justifyContent: 'flex-start' },
  wTitle: { fontSize: 23, fontWeight: '800', color: C.ink, textAlign: 'center', marginTop: 18 },
  wSub: { fontSize: 14, color: C.muted, textAlign: 'center', lineHeight: 20, marginTop: 6, marginBottom: 18, marginHorizontal: 6 },
  halo: { width: 92, height: 92, borderRadius: 46, backgroundColor: '#E6F3E1', alignItems: 'center', justifyContent: 'center', marginTop: 12, marginBottom: -2 },
  bigCheck: { width: 72, height: 72, borderRadius: 36, backgroundColor: C.green, alignItems: 'center', justifyContent: 'center' },
  welcomeLn: { fontSize: 16, color: C.ink, marginTop: 4 },
  csShadow: { marginTop: 14, borderRadius: 20, backgroundColor: '#12631F', elevation: 6, shadowColor: '#12631F', shadowOpacity: 0.35, shadowRadius: 10, shadowOffset: { width: 0, height: 8 } },
  cs: { paddingVertical: 16, paddingHorizontal: 14, borderRadius: 20, overflow: 'hidden' },
  em: { position: 'absolute' },
  csImg: { width: 124, height: 124, borderRadius: 62, borderWidth: 4, borderColor: C.white },
  csDot: { position: 'absolute', right: 8, bottom: 8, width: 28, height: 28, borderRadius: 14, backgroundColor: '#25D366', borderWidth: 3, borderColor: C.white },
  csT: { color: C.white, fontSize: 16, fontWeight: '800', textAlign: 'center', marginTop: 8 },
  csS: { color: C.white, fontSize: 13, textAlign: 'center', lineHeight: 18, marginTop: 4, marginBottom: 12, opacity: 0.95 },
  csBtn: { height: 50, borderRadius: 14, backgroundColor: C.white, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, overflow: 'hidden' },
  csBtnTxt: { fontSize: 15.5, fontWeight: '800', color: C.greenDark },
  toast: { position: 'absolute', alignSelf: 'center', bottom: 90, backgroundColor: 'rgba(0,0,0,0.82)', paddingHorizontal: 14, paddingVertical: 8, borderRadius: 14 },
});
