// Landing — rebuilt Devanagari Hindi-first with the website's exact
// homepage copy (audit §1). Navy #1e2a5e + saffron accents.
import { Link, router } from 'expo-router';
import { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { DISCLAIMER_HI } from '../src/lib/labels';
import { COLORS } from '../src/lib/theme';
import { supabase } from '../src/lib/supabase';

const FEATURES: Array<{ title: string; body: string }> = [
  {
    title: 'AI Teacher',
    body: 'हिंदी, हिंग्लिश या English में डाउट पूछो। सवाल की फ़ोटो खींचो, बोलकर पूछो — स्टेप-बाय-स्टेप हल पाओ।',
  },
  {
    title: 'Exam Mentor',
    body: 'आपके असली उत्तरों से कमज़ोर अध्याय पहचान कर बताता है आज क्या पढ़ना है।',
  },
  {
    title: 'स्मार्ट MCQ',
    body: 'तुरंत उत्तर, व्याख्या, और गलत सवाल अपने-आप Mistake Notebook में।',
  },
  {
    title: 'PYQ बैंक',
    body: 'वर्ष और स्रोत के साथ साफ़ लेबल वाले पिछले वर्षों के प्रश्न।',
  },
  {
    title: 'मॉक टेस्ट',
    body: 'असली परीक्षा जैसा टाइमर, रिव्यू मार्क और विस्तृत रिज़ल्ट।',
  },
  {
    title: 'VVI प्रश्न',
    body: 'परीक्षा से पहले सबसे ज़रूरी प्रश्नों का तेज़ रिविज़न।',
  },
];

const STEPS: Array<{ n: string; title: string; body: string }> = [
  { n: '01', title: 'बोर्ड और कक्षा चुनो', body: 'अपना बोर्ड, कक्षा 10 या 12, स्ट्रीम और माध्यम।' },
  { n: '02', title: 'रोज़ अभ्यास करो', body: 'नोट्स पढ़ो, MCQ लगाओ, स्ट्रीक बनाओ।' },
  { n: '03', title: 'कमज़ोरी सुधारो', body: 'Mentor और रिवीजन सिस्टम गलतियों को दोहराता है।' },
  { n: '04', title: 'बोर्ड में स्कोर करो', body: 'मॉक टेस्ट से तैयारी परखो, आत्मविश्वास से परीक्षा दो।' },
];

const STREAMS = [
  { title: 'कक्षा 10', body: 'मैट्रिक' },
  { title: '12 Science', body: 'PCM / PCB' },
  { title: '12 Arts', body: 'मानविकी' },
  { title: '12 Commerce', body: 'लेखा · व्यवसाय' },
];

const FAQS: Array<{ q: string; a: string }> = [
  {
    q: 'क्या यह किसी बोर्ड की आधिकारिक वेबसाइट है?',
    a: 'नहीं। Exam Saathi एक स्वतंत्र तैयारी मंच है, CBSE, BSEB, किसी अन्य बोर्ड या सरकारी संस्था से संबद्ध नहीं है। आधिकारिक सूचना के लिए अपने बोर्ड की वेबसाइट देखें।',
  },
  {
    q: 'क्या यह मुफ़्त है?',
    a: 'हाँ, फ्री प्लान में नोट्स, अभ्यास और रोज़ सीमित AI सवाल मिलते हैं। अतिरिक्त सुविधाओं के लिए प्लान पेज देखें।',
  },
  {
    q: 'AI से बने प्रश्न कैसे पहचानें?',
    a: 'हर प्रश्न पर स्रोत का लेबल होता है। अभ्यास या AI प्रश्नों को कभी आधिकारिक नहीं बताया जाता।',
  },
  {
    q: 'क्या हिंदी माध्यम में पढ़ सकते हैं?',
    a: 'बिल्कुल — पूरा ऐप हिंदी-प्रथम है, English माध्यम भी उपलब्ध है।',
  },
];

export default function Home() {
  const [loggedIn, setLoggedIn] = useState(false);

  useEffect(() => {
    supabase.auth
      .getSession()
      .then(({ data }) => setLoggedIn(!!data.session))
      .catch(() => setLoggedIn(false));
  }, []);

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <View style={styles.tricolor}>
        <View style={[styles.tricolorSeg, { backgroundColor: COLORS.saffron }]} />
        <View style={[styles.tricolorSeg, { backgroundColor: '#ffffff' }]} />
        <View style={[styles.tricolorSeg, { backgroundColor: COLORS.leaf }]} />
      </View>
      <Text style={styles.ticker}>
        CBSE · BSEB · कक्षा 10 · 12 Science · 12 Arts · 12 Commerce · नोट्स · MCQ · PYQ · VVI · मॉक टेस्ट · AI Teacher · Exam Mentor · हिंदी + English
      </Text>
      <Text style={styles.badge}>CBSE + BSEB · कक्षा 10 &amp; 12</Text>
      <Text style={styles.title}>
        Exam <Text style={styles.titleAccent}>Saathi</Text>
      </Text>
      <Text style={styles.subtitle}>आपका बोर्ड। आपकी तैयारी।</Text>
      <Text style={styles.body}>
        अध्याय-वार नोट्स, असली PYQ, मॉक टेस्ट और आपका अपना AI Teacher — जो आपकी गलतियों से सीखकर
        बताता है कि आज क्या पढ़ना है।
      </Text>

      {loggedIn ? (
        <TouchableOpacity style={styles.primary} onPress={() => router.replace('/(tabs)')}>
          <Text style={styles.primaryText}>डैशबोर्ड खोलें →</Text>
        </TouchableOpacity>
      ) : (
        <>
          <Link href="/register" asChild>
            <TouchableOpacity style={styles.primary}>
              <Text style={styles.primaryText}>मुफ़्त शुरू करें →</Text>
            </TouchableOpacity>
          </Link>
          <Link href="/login" asChild>
            <TouchableOpacity style={styles.ghost}>
              <Text style={styles.ghostText}>लॉगिन करें</Text>
            </TouchableOpacity>
          </Link>
        </>
      )}

      <View style={styles.statsRow}>
        <View style={styles.stat}>
          <Text style={styles.statNum}>4</Text>
          <Text style={styles.statLabel}>स्ट्रीम</Text>
        </View>
        <View style={styles.stat}>
          <Text style={styles.statNum}>3</Text>
          <Text style={styles.statLabel}>भाषा मोड</Text>
        </View>
        <View style={styles.stat}>
          <Text style={styles.statNum}>24×7</Text>
          <Text style={styles.statLabel}>AI डाउट</Text>
        </View>
      </View>

      <View style={styles.mockup}>
        <Text style={styles.mockHello}>नमस्ते 👋</Text>
        <Text style={styles.mockSub}>आज का प्लान तैयार है</Text>
        <Text style={styles.mockStreak}>🔥 7 दिन की स्ट्रीक</Text>
        <Text style={styles.mockGoal}>आज का लक्ष्य 12/20 MCQ</Text>
        <View style={styles.mockTiles}>
          <Text style={styles.mockTile}>पढ़ाई</Text>
          <Text style={styles.mockTile}>MCQ</Text>
          <Text style={styles.mockTile}>PYQ</Text>
          <Text style={styles.mockTile}>AI</Text>
        </View>
        <Text style={styles.mockChat}>न्यूटन का दूसरा नियम: F = m × a। उदाहरण से समझो…</Text>
        <Text style={styles.mockWeak}>कमज़ोर अध्याय: प्रकाश · 42%</Text>
      </View>

      <Text style={styles.kicker}>अपना बोर्ड चुनें</Text>
      <View style={styles.boardRow}>
        {['CBSE', 'BSEB', 'CISCE', 'NIOS', 'State Boards'].map((b) => (
          <Link key={b} href="/register" asChild>
            <TouchableOpacity style={styles.boardChip}>
              <Text style={styles.boardChipText}>{b}</Text>
            </TouchableOpacity>
          </Link>
        ))}
      </View>
      <Text style={styles.note}>
        सामग्री की उपलब्धता बोर्ड और कक्षा के अनुसार अलग है। केवल प्रकाशित, स्रोत-लेबल वाली
        सामग्री दिखाई जाती है।
      </Text>

      <Text style={styles.subjects}>गणित · विज्ञान · सामाजिक विज्ञान · हिंदी · English · संस्कृत</Text>

      <Text style={styles.kicker}>क्या-क्या मिलेगा</Text>
      <Text style={styles.h2}>एक ऐप। पूरी तैयारी।</Text>
      <Text style={styles.body}>
        कोई जेनेरिक कोर्स नहीं — आपके बोर्ड, कक्षा, स्ट्रीम और माध्यम के हिसाब से, सिर्फ़ आपके काम
        की चीज़ें।
      </Text>
      {FEATURES.map((f) => (
        <View key={f.title} style={styles.featureCard}>
          <Text style={styles.featureTitle}>{f.title}</Text>
          <Text style={styles.featureBody}>{f.body}</Text>
        </View>
      ))}

      <Text style={styles.kicker}>4 कदम</Text>
      <Text style={styles.h2}>टॉपर बनने का रास्ता</Text>
      {STEPS.map((s) => (
        <View key={s.n} style={styles.step}>
          <Text style={styles.stepNum}>{s.n}</Text>
          <View style={styles.stepText}>
            <Text style={styles.featureTitle}>{s.title}</Text>
            <Text style={styles.featureBody}>{s.body}</Text>
          </View>
        </View>
      ))}

      <Text style={styles.kicker}>आपकी कक्षा</Text>
      <Text style={styles.h2}>हर स्ट्रीम के लिए तैयार</Text>
      {STREAMS.map((s) => (
        <View key={s.title} style={styles.featureCard}>
          <Text style={styles.featureTitle}>{s.title}</Text>
          <Text style={styles.featureBody}>{s.body}</Text>
        </View>
      ))}

      <Text style={styles.h2}>ईमानदार तैयारी, बिना झूठे वादे</Text>
      <Text style={styles.body}>
        हर प्रश्न पर स्रोत लिखा होता है। AI या अभ्यास प्रश्नों को कभी &quot;बोर्ड का
        आधिकारिक&quot; नहीं बताया जाता। आपकी प्रगति सिर्फ़ आपके असली उत्तरों से गिनी जाती है।
      </Text>
      {FAQS.map((f) => (
        <View key={f.q} style={styles.featureCard}>
          <Text style={styles.featureTitle}>{f.q}</Text>
          <Text style={styles.featureBody}>{f.a}</Text>
        </View>
      ))}

      <View style={styles.cta}>
        <Text style={styles.ctaTitle}>आज से शुरू करो, बोर्ड में चमको।</Text>
        <Text style={styles.ctaSub}>फ्री अकाउंट — 30 सेकंड में।</Text>
        <Link href="/register" asChild>
          <TouchableOpacity style={styles.saffron}>
            <Text style={styles.saffronText}>अकाउंट बनाएँ</Text>
          </TouchableOpacity>
        </Link>
      </View>

      <Text style={styles.footerTag}>पढ़ो स्मार्ट. प्रैक्टिस डेली. बोर्ड में स्कोर करो.</Text>
      <Text style={styles.note}>{DISCLAIMER_HI}</Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  badge: {
    alignSelf: 'flex-start',
    backgroundColor: COLORS.primarySoft,
    borderRadius: 999,
    color: COLORS.navy,
    fontWeight: '700',
    overflow: 'hidden',
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  boardChip: {
    backgroundColor: COLORS.card,
    borderColor: COLORS.border,
    borderRadius: 999,
    borderWidth: 1,
    marginRight: 8,
    marginTop: 8,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  boardChipText: { color: COLORS.navy, fontWeight: '700' },
  boardRow: { flexDirection: 'row', flexWrap: 'wrap', marginTop: 8 },
  body: { color: COLORS.bodyText, fontSize: 16, lineHeight: 24, marginTop: 12 },
  container: { backgroundColor: COLORS.background, flexGrow: 1, padding: 24, paddingTop: 48 },
  cta: {
    backgroundColor: COLORS.navy,
    borderRadius: 16,
    marginTop: 28,
    padding: 20,
  },
  ctaSub: { color: '#c7d0f0', fontSize: 15, marginTop: 6 },
  ctaTitle: { color: COLORS.white, fontSize: 22, fontWeight: '800' },
  featureBody: { color: COLORS.bodyText, fontSize: 14, lineHeight: 21, marginTop: 4 },
  featureCard: {
    backgroundColor: COLORS.card,
    borderColor: COLORS.border,
    borderRadius: 14,
    borderWidth: 1,
    marginTop: 12,
    padding: 16,
  },
  featureTitle: { color: COLORS.navy, fontSize: 16, fontWeight: '700' },
  footerTag: { color: COLORS.navy, fontSize: 15, fontWeight: '700', marginTop: 28 },
  ghost: {
    alignItems: 'center',
    borderColor: COLORS.borderStrong,
    borderRadius: 12,
    borderWidth: 1,
    marginTop: 12,
    padding: 14,
  },
  ghostText: { color: COLORS.navy, fontSize: 16, fontWeight: '700' },
  h2: { color: COLORS.navy, fontSize: 24, fontWeight: '800', marginTop: 8 },
  kicker: { color: COLORS.saffronText, fontSize: 13, fontWeight: '800', marginTop: 32 },
  mockChat: {
    backgroundColor: COLORS.primarySoft,
    borderRadius: 10,
    color: COLORS.darkText,
    fontSize: 14,
    lineHeight: 20,
    marginTop: 10,
    padding: 10,
  },
  mockGoal: { color: COLORS.darkText, fontSize: 14, marginTop: 6 },
  mockHello: { color: COLORS.navy, fontSize: 18, fontWeight: '800' },
  mockStreak: { color: COLORS.darkText, fontSize: 14, fontWeight: '700', marginTop: 8 },
  mockSub: { color: COLORS.mutedText, fontSize: 14, marginTop: 2 },
  mockTile: {
    backgroundColor: COLORS.card,
    borderColor: COLORS.border,
    borderRadius: 10,
    borderWidth: 1,
    color: COLORS.navy,
    fontWeight: '700',
    marginRight: 8,
    marginTop: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  mockTiles: { flexDirection: 'row', flexWrap: 'wrap' },
  mockWeak: { color: COLORS.danger, fontSize: 13, fontWeight: '700', marginTop: 10 },
  mockup: {
    backgroundColor: COLORS.card,
    borderColor: COLORS.border,
    borderRadius: 16,
    borderWidth: 1,
    marginTop: 24,
    padding: 18,
  },
  note: { color: COLORS.mutedText, fontSize: 13, lineHeight: 19, marginTop: 12 },
  primary: {
    alignItems: 'center',
    backgroundColor: COLORS.navy,
    borderRadius: 12,
    marginTop: 24,
    padding: 16,
  },
  primaryText: { color: COLORS.white, fontSize: 16, fontWeight: '700' },
  saffron: {
    alignItems: 'center',
    backgroundColor: COLORS.saffron,
    borderRadius: 12,
    marginTop: 16,
    padding: 14,
  },
  saffronText: { color: '#3d2a00', fontSize: 16, fontWeight: '700' },
  stat: { alignItems: 'center', flex: 1 },
  statLabel: { color: COLORS.mutedText, fontSize: 13, marginTop: 2 },
  statNum: { color: COLORS.navy, fontSize: 22, fontWeight: '800' },
  statsRow: { flexDirection: 'row', marginTop: 24 },
  step: { flexDirection: 'row', marginTop: 14 },
  stepNum: { color: COLORS.saffron, fontSize: 20, fontWeight: '800', width: 44 },
  stepText: { flex: 1 },
  subjects: { color: COLORS.navy, fontSize: 15, fontWeight: '700', lineHeight: 24, marginTop: 24 },
  subtitle: { color: COLORS.navy, fontSize: 18, fontWeight: '600', marginTop: 4 },
  ticker: { color: COLORS.mutedText, fontSize: 12, lineHeight: 18, marginBottom: 16 },
  title: { color: COLORS.navy, fontSize: 40, fontWeight: '800', marginTop: 16 },
  titleAccent: { color: COLORS.primary, textDecorationLine: 'underline' },
  tricolor: { borderRadius: 999, flexDirection: 'row', height: 6, marginBottom: 16, overflow: 'hidden' },
  tricolorSeg: { flex: 1 },
});
