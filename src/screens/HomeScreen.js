import React, { useEffect, useState } from 'react';
import { Text, Image, Linking, FlatList, View, StyleSheet } from 'react-native';
import { TopEmergencyBar, Banner, Button, Card, Badge, CouponBanner, NoticeBox } from '../components';
import { FadeInView, FloatyView, PulseView, ScalePressable, AmbulanceStrip, EcgAccentBar } from '../animations';
import { PageScroll, ResponsiveRow, useResponsive } from '../responsive';
import { HOSPITAL, DOCTORS } from '../config';
import { useTheme, BRAND } from '../theme';
import { getGallery } from '../api';

export default function HomeScreen({ navigation }) {
  const { colors } = useTheme();
  const { isDesktop } = useResponsive();
  const [photos, setPhotos] = useState([]);
  useEffect(() => { getGallery().then(setPhotos).catch(() => {}); }, []);

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <TopEmergencyBar />
      <PageScroll maxWidth={1140}>
        {/* Hero Band matching HTML .hero */}
        <FadeInView delay={0}>
          <View style={[s.heroCard, { padding: isDesktop ? 34 : 20 }]}>
            <ResponsiveRow breakpoint={860} gap={24}>
              {/* Hero Left */}
              <View style={{ flex: 1.25 }}>
                <Banner height={isDesktop ? 86 : 68} style={{ marginBottom: 16, alignSelf: 'flex-start', paddingHorizontal: 14 }} />
                <View style={s.heroPill}>
                  <Text style={s.heroPillText}>LIFELINE HOSPITAL · AKOLA</Text>
                </View>
                <Text style={[s.heroTitle, { fontSize: isDesktop ? 42 : 30 }]}>
                  Students & Family <Text style={{ color: BRAND.gold }}>Health Plans</Text>
                </Text>
                <Text style={s.heroQuote}>
                  “Our focus on your health will not allow you to lose your focus from studies.”
                </Text>
                <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginTop: 18 }}>
                  <PulseView>
                    <Button title="Register & Get e-ID" variant="gold" onPress={() => navigation.navigate('Register')} />
                  </PulseView>
                  <Button title="View All Plans" variant="outline" onPress={() => navigation.navigate('Plans')} />
                  <Button
                    title={`📞 Emergency: ${HOSPITAL.emergencyDisplay}`}
                    variant="red"
                    onPress={() => Linking.openURL(`tel:${HOSPITAL.emergencyNumber}`)}
                  />
                </View>
              </View>

              {/* Hero Right: Floating Price Card matching HTML .price */}
              <View style={{ flex: 0.85, width: '100%' }}>
                <FloatyView distance={isDesktop ? 7 : 3}>
                  <View style={s.priceCard}>
                    <Text style={s.priceTag}>SPECIAL OFFER · STUDENTS PLAN</Text>
                    <Text style={s.priceAmt}>
                      <Text style={{ fontSize: 26 }}>₹</Text>1,200
                    </Text>
                    <Text style={s.pricePer}>Only • Term subscription for one year</Text>
                    <View style={s.priceList}>
                      <Text style={s.priceItem}>✓  Free hospital visit & health checkup for 1 year</Text>
                      <Text style={s.priceItem}>✓  Free consultation with any of our doctors</Text>
                      <Text style={s.priceItem}>✓  Instant Digital Health e-ID Card issued</Text>
                    </View>
                    <CouponBanner text="Subscribe now: " highlight="Rs. 200 OFF" style={{ marginBottom: 10 }} />
                    <Button
                      title="Subscribe Now"
                      variant="red"
                      onPress={() => navigation.navigate('Plans')}
                    />
                  </View>
                </FloatyView>
              </View>
            </ResponsiveRow>

            {/* Driving Ambulance Strip */}
            <AmbulanceStrip />
          </View>
        </FadeInView>

        {/* Quick Action Grid */}
        <FadeInView delay={120}>
          <ResponsiveRow breakpoint={768} gap={14} style={{ marginTop: 18 }}>
            <ScalePressable style={{ flex: 1 }} onPress={() => navigation.navigate('Register')}>
              <Card accentColor={BRAND.teal}>
                <Text style={{ fontSize: 26, marginBottom: 6 }}>💳</Text>
                <Text style={[s.cardTitle, { color: colors.text }]}>Instant e-ID Card</Text>
                <Text style={{ color: colors.muted, fontSize: 14 }}>Register with Aadhaar for IPD or Mediclaim digital card.</Text>
              </Card>
            </ScalePressable>
            <ScalePressable style={{ flex: 1 }} onPress={() => navigation.navigate('Billing')}>
              <Card accentColor={BRAND.green}>
                <Text style={{ fontSize: 26, marginBottom: 6 }}>🧾</Text>
                <Text style={[s.cardTitle, { color: colors.text }]}>Billing & TPA Desk</Text>
                <Text style={{ color: colors.muted, fontSize: 14 }}>Invoices, printable receipts & IRDAI / PM-JAY pre-auth.</Text>
              </Card>
            </ScalePressable>
            <ScalePressable style={{ flex: 1 }} onPress={() => Linking.openURL(`tel:${HOSPITAL.ambulanceNumber}`)}>
              <Card accentColor={BRAND.red}>
                <Text style={{ fontSize: 26, marginBottom: 6 }}>🚑</Text>
                <Text style={[s.cardTitle, { color: colors.text }]}>24×7 Ambulance (102)</Text>
                <Text style={{ color: colors.muted, fontSize: 14 }}>Tap to call ambulance or emergency desk immediately.</Text>
              </Card>
            </ScalePressable>
          </ResponsiveRow>
        </FadeInView>

        {/* Doctors Section matching HTML #doctors */}
        <FadeInView delay={180}>
          <View style={{ marginTop: 14, marginBottom: 12 }}>
            <Text style={s.eyebrow}>OUR DOCTORS</Text>
            <Text style={[s.sectionHeading, { color: colors.text }]}>Experienced, Trusted Specialists</Text>
            <EcgAccentBar color={BRAND.red} />
          </View>
          <ResponsiveRow breakpoint={768} gap={14}>
            {DOCTORS.map((doc, idx) => (
              <View key={idx} style={{ flex: 1 }}>
                <Card style={{ borderLeftWidth: 6, borderLeftColor: BRAND.red }}>
                  <Text style={{ color: BRAND.red, fontSize: 19, fontWeight: '900' }}>{doc.name}</Text>
                  <Text style={{ color: colors.text, fontWeight: '700', marginTop: 4 }}>{doc.degree}</Text>
                  <View style={{ marginVertical: 8 }}>
                    <Badge label={doc.role} tone="info" />
                  </View>
                  <Text style={{ color: colors.muted, fontSize: 14 }}>{doc.specialty}</Text>
                </Card>
              </View>
            ))}
          </ResponsiveRow>
        </FadeInView>

        {/* Gallery */}
        {photos.length > 0 && (
          <FadeInView delay={220}>
            <View style={{ marginTop: 16, marginBottom: 10 }}>
              <Text style={s.eyebrow}>GALLERY</Text>
              <Text style={[s.sectionHeading, { color: colors.text }]}>Inside Lifeline Hospital</Text>
            </View>
            <FlatList
              horizontal
              data={photos}
              keyExtractor={(p, i) => String(i)}
              renderItem={({ item }) => (
                <Image
                  source={{ uri: item.url }}
                  style={{
                    width: isDesktop ? 320 : 260,
                    height: isDesktop ? 190 : 155,
                    borderRadius: 16,
                    marginRight: 12,
                    borderWidth: 1,
                    borderColor: colors.border,
                  }}
                />
              )}
              showsHorizontalScrollIndicator={false}
            />
          </FadeInView>
        )}

        <NoticeBox
          text="The annual subscription includes free consultation charges. Any medicines required or hospital admission charges will be applicable as per hospital tariff."
        />
      </PageScroll>
    </View>
  );
}

const s = StyleSheet.create({
  heroCard: {
    backgroundColor: BRAND.navy,
    borderRadius: 24,
    overflow: 'hidden',
    elevation: 6,
    shadowColor: '#082c40',
    shadowOpacity: 0.28,
    shadowRadius: 18,
  },
  heroPill: {
    alignSelf: 'flex-start',
    backgroundColor: 'rgba(255,255,255,0.14)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.28)',
    paddingVertical: 5,
    paddingHorizontal: 14,
    borderRadius: 999,
    marginBottom: 12,
  },
  heroPillText: { color: '#d9eef7', fontSize: 12, fontWeight: '700', letterSpacing: 1 },
  heroTitle: { color: '#ffffff', fontWeight: '900', lineHeight: 46 },
  heroQuote: { color: '#d9eef7', fontSize: 16, fontStyle: 'italic', marginTop: 10, lineHeight: 24 },
  priceCard: {
    backgroundColor: '#ffffff',
    borderRadius: 22,
    padding: 22,
    borderTopWidth: 6,
    borderTopColor: BRAND.gold,
    elevation: 8,
    shadowColor: '#000',
    shadowOpacity: 0.25,
    shadowRadius: 20,
  },
  priceTag: { textAlign: 'center', fontWeight: '800', color: BRAND.teal, letterSpacing: 1.2, fontSize: 12 },
  priceAmt: { textAlign: 'center', fontSize: 50, fontWeight: '900', color: BRAND.red, marginVertical: 4 },
  pricePer: { textAlign: 'center', fontWeight: '700', color: BRAND.navy, fontSize: 13.5, marginBottom: 14 },
  priceList: { borderTopWidth: 1, borderTopColor: '#dbe6ed', paddingTop: 10, marginBottom: 14, gap: 7 },
  priceItem: { color: '#14303f', fontSize: 13.5, fontWeight: '600' },
  cardTitle: { fontWeight: '800', fontSize: 16, marginBottom: 4 },
  eyebrow: { color: BRAND.red, fontWeight: '800', fontSize: 12, letterSpacing: 1.8 },
  sectionHeading: { fontSize: 24, fontWeight: '900', marginTop: 2 },
});
