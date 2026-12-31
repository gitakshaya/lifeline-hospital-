import React, { useEffect, useState } from 'react';
import { Text, Image, Linking, FlatList, View, StyleSheet } from 'react-native';
import { TopEmergencyBar, Banner, Button, Card, Badge, NoticeBox } from '../components';
import { FadeInView, PulseView, ScalePressable, FlipHealthCard, PriceCompareLoop, EcgAccentBar } from '../animations';
import { PageScroll, ResponsiveRow, useResponsive } from '../responsive';
import { HOSPITAL, DOCTORS } from '../config';
import { PLAN_CATALOG } from '../planCatalog';
import { useTheme, BRAND } from '../theme';
import { getGallery } from '../api';

export default function HomeScreen({ navigation }) {
  const { colors, isDark } = useTheme();
  const { isDesktop } = useResponsive();
  const [photos, setPhotos] = useState([]);
  useEffect(() => { getGallery().then(setPhotos).catch(() => {}); }, []);

  const heroBg = isDark ? colors.surface : BRAND.blush;

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <TopEmergencyBar />
      <PageScroll maxWidth={1140}>
        {/* Blush Hero Band matching Vibe check v2.html .hero */}
        <FadeInView delay={0}>
          <View style={[s.heroCard, { backgroundColor: heroBg, padding: isDesktop ? 36 : 20, borderColor: colors.border }]}>
            <ResponsiveRow breakpoint={860} gap={28}>
              {/* Hero Left */}
              <View style={{ flex: 1.2 }}>
                <Banner height={isDesktop ? 76 : 62} style={{ marginBottom: 14, alignSelf: 'flex-start', paddingHorizontal: 14 }} />
                <View style={s.eyebrowPill}>
                  <Text style={s.eyebrowText}>VIBE CHECK · SMART SAVINGS</Text>
                </View>
                <Text style={[s.heroTitle, { color: colors.text, fontSize: isDesktop ? 46 : 32 }]}>
                  Invest smart. Stay checked!
                </Text>
                <Text style={[s.heroLead, { color: colors.text }]}>
                  Why pay ₹600 every visit when ₹1,200 can cover your OPD consultations for an entire year?
                </Text>

                {/* Looping ₹600 vs ₹1,200 Price Comparison */}
                <PriceCompareLoop perVisit={600} yearly={1200} />

                <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginTop: 22 }}>
                  <PulseView>
                    <Button
                      title="Explore VibeCheck Pass"
                      variant="red"
                      onPress={() => navigation.navigate('PlanDetail', { plan: PLAN_CATALOG[0] })}
                    />
                  </PulseView>
                  <Button
                    title="Register & Get e-ID"
                    color={BRAND.ink}
                    onPress={() => navigation.navigate('Register')}
                  />
                </View>
              </View>

              {/* Hero Right: Swinging & 3D Flippable Health Pass Card */}
              <View style={{ flex: 0.85, width: '100%', alignItems: 'center' }}>
                <FlipHealthCard
                  title="VibeCheck"
                  subtitle="HEALTH PASS"
                  tag="Sample"
                  name="Aarav Deshmukh"
                  dob="4 Jan 2007"
                  age="19 yrs"
                  bloodGroup="B+"
                  idNumber="NIS20261248392"
                  slotColor={heroBg}
                />
              </View>
            </ResponsiveRow>
          </View>
        </FadeInView>

        {/* Pastel-tiled Quick Action Grid */}
        <FadeInView delay={120}>
          <ResponsiveRow breakpoint={768} gap={14} style={{ marginTop: 20 }}>
            <ScalePressable style={{ flex: 1 }} onPress={() => navigation.navigate('Plans')}>
              <Card accentColor={BRAND.red}>
                <View style={[s.tile, { backgroundColor: BRAND.butter }]}>
                  <Text style={{ fontSize: 22 }}>💳</Text>
                </View>
                <Text style={[s.cardTitle, { color: colors.text }]}>Health Passes</Text>
                <Text style={{ color: colors.muted, fontSize: 14 }}>VibeCheck, Basic, Family & Senior 60+ plans.</Text>
              </Card>
            </ScalePressable>
            {/* Billing & TPA Desk quick-action card commented out
            <ScalePressable style={{ flex: 1 }} onPress={() => navigation.navigate('Billing')}>
              <Card accentColor={BRAND.ink}>
                <View style={[s.tile, { backgroundColor: BRAND.mist }]}>
                  <Text style={{ fontSize: 22 }}>🧾</Text>
                </View>
                <Text style={[s.cardTitle, { color: colors.text }]}>Billing & TPA Desk</Text>
                <Text style={{ color: colors.muted, fontSize: 14 }}>Invoices, printable receipts & IRDAI / PM-JAY pre-auth.</Text>
              </Card>
            </ScalePressable>
            */}
            <ScalePressable style={{ flex: 1 }} onPress={() => Linking.openURL(`tel:${HOSPITAL.emergencyNumber}`)}>
              <Card accentColor={BRAND.green}>
                <View style={[s.tile, { backgroundColor: BRAND.sage }]}>
                  <Text style={{ fontSize: 22 }}>🚑</Text>
                </View>
                <Text style={[s.cardTitle, { color: colors.text }]}>24×7 Emergency</Text>
                <Text style={{ color: colors.muted, fontSize: 14 }}>Call {HOSPITAL.emergencyDisplay} or Ambulance (102).</Text>
              </Card>
            </ScalePressable>
          </ResponsiveRow>
        </FadeInView>

        {/* Doctors Section */}
        <FadeInView delay={180}>
          <View style={{ marginTop: 18, marginBottom: 12 }}>
            <Text style={s.eyebrow}>YOUR GUARDIANS OF HEALTH</Text>
            <Text style={[s.sectionHeading, { color: colors.text }]}>Experienced, Trusted Specialists</Text>
            <EcgAccentBar color={BRAND.red} />
          </View>
          <ResponsiveRow breakpoint={768} gap={14}>
            {DOCTORS.map((doc, idx) => (
              <View key={idx} style={{ flex: 1 }}>
                <Card style={{ borderLeftWidth: 5, borderLeftColor: BRAND.red }}>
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
          text="Your health is priceless. Unlimited specialist OPD consultations are covered for 12 months as per plan terms; medicines and hospital admission carry member discounts."
        />
      </PageScroll>
    </View>
  );
}

const s = StyleSheet.create({
  heroCard: {
    borderRadius: 26,
    borderWidth: 1,
    overflow: 'hidden',
  },
  eyebrowPill: {
    alignSelf: 'flex-start',
    backgroundColor: '#FFFFFF',
    paddingVertical: 6,
    paddingHorizontal: 16,
    borderRadius: 999,
    marginBottom: 12,
  },
  eyebrowText: { color: BRAND.red, fontSize: 12.5, fontWeight: '800', letterSpacing: 1.1 },
  heroTitle: { fontWeight: '900', lineHeight: 50 },
  heroLead: { fontSize: 17, marginTop: 10, lineHeight: 25, fontWeight: '600' },
  tile: { width: 54, height: 42, borderRadius: 21, alignItems: 'center', justifyContent: 'center', marginBottom: 10 },
  cardTitle: { fontWeight: '800', fontSize: 16.5, marginBottom: 4 },
  eyebrow: { color: BRAND.red, fontWeight: '800', fontSize: 12, letterSpacing: 1.8 },
  sectionHeading: { fontSize: 24, fontWeight: '900', marginTop: 2 },
});
