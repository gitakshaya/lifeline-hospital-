import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Linking } from 'react-native';
import { Button, Card, Badge, CouponBanner, NoticeBox } from '../components';
import { FadeInView, StaggerCard, PulseView, EcgAccentBar, PriceCompareLoop } from '../animations';
import { PageScroll, ResponsiveRow, useResponsive } from '../responsive';
import { resolvePlanDetail } from '../planCatalog';
import { HOSPITAL } from '../config';
import { useTheme, BRAND } from '../theme';

export default function PlanDetailScreen({ navigation, route }) {
  const { colors, isDark } = useTheme();
  const { isDesktop } = useResponsive();
  const plan = resolvePlanDetail(route.params?.plan);
  const [openFaq, setOpenFaq] = useState(0);

  const heroSurface = isDark ? colors.surface : plan.heroBg || BRAND.blush;

  return (
    <PageScroll maxWidth={1120}>
      {/* Hero Band matching Vibe check v2.html .hero */}
      <FadeInView>
        <View style={[s.hero, { backgroundColor: heroSurface, padding: isDesktop ? 34 : 20, borderColor: colors.border }]}>
          <ResponsiveRow breakpoint={840} gap={24}>
            <View style={{ flex: 1.3 }}>
              <View style={s.eyebrowPill}>
                <Text style={s.eyebrowText}>{plan.eyebrow}</Text>
              </View>
              <Text style={[s.heroTitle, { color: colors.text, fontSize: isDesktop ? 42 : 30 }]}>
                {plan.tagline}
              </Text>
              <Text style={[s.heroLead, { color: colors.body || colors.text }]}>
                {plan.subtitle}
              </Text>

              {/* Looping Price Comparison matching Vibe check v2.html .cmp */}
              <PriceCompareLoop perVisit={plan.perVisitFee || 600} yearly={plan.price} />

              <Text style={{ color: colors.muted, fontSize: 13.5, marginTop: 14 }}>
                <Text style={{ fontWeight: '800', color: colors.text }}>Eligibility: </Text>
                {plan.eligibility}
              </Text>
            </View>

            {/* Right CTA summary card */}
            <View style={{ flex: 0.85, width: '100%' }}>
              <Card accentColor={plan.accent || BRAND.red} style={{ marginBottom: 0 }}>
                <Badge label={plan.badge || 'Annual Pass'} tone="info" />
                <Text style={{ fontSize: 22, fontWeight: '900', color: colors.text, marginTop: 10 }}>
                  {plan.name}
                </Text>
                <Text style={{ fontSize: 34, fontWeight: '900', color: BRAND.red, marginVertical: 4 }}>
                  ₹{Number(plan.price).toLocaleString('en-IN')}
                  <Text style={{ fontSize: 14, color: colors.muted, fontWeight: '600' }}> / year</Text>
                </Text>
                <Text style={{ color: colors.muted, fontSize: 13.5, marginBottom: 14, lineHeight: 20 }}>
                  Cover up to ₹{Number(plan.cover || 100000).toLocaleString('en-IN')} · Zero-fee UPI / PhonePe checkout.
                </Text>
                <CouponBanner text="Apply code at checkout: " highlight="Extra Savings" style={{ marginBottom: 10 }} />
                <PulseView>
                  <Button
                    title={`Get ${plan.name}`}
                    variant="red"
                    onPress={() => navigation.navigate('Register', { plan })}
                  />
                </PulseView>
                <Button
                  title={`Questions? Call ${HOSPITAL.emergencyDisplay}`}
                  color={BRAND.ink}
                  onPress={() => Linking.openURL(`tel:${HOSPITAL.emergencyNumber}`)}
                />
              </Card>
            </View>
          </ResponsiveRow>
        </View>
      </FadeInView>

      {/* Included for 12 Months */}
      <FadeInView delay={90}>
        <View style={{ marginTop: 24, marginBottom: 12 }}>
          <Text style={s.sectionEyebrow}>INCLUDED FOR 12 MONTHS</Text>
          <Text style={[s.sectionHeading, { color: colors.text }]}>Know exactly what you’re paying for</Text>
          <EcgAccentBar color={BRAND.red} />
        </View>
        <ResponsiveRow breakpoint={768} gap={14}>
          {(plan.included || []).map((item, idx) => (
            <View key={idx} style={{ flex: 1 }}>
              <StaggerCard index={idx}>
                <Card accentColor={BRAND.teal}>
                  <View style={[s.tile, { backgroundColor: item.tile || BRAND.butter }]}>
                    <Text style={{ fontSize: 24 }}>{item.icon}</Text>
                  </View>
                  <Text style={{ fontWeight: '800', fontSize: 16.5, color: colors.text, marginTop: 10 }}>{item.title}</Text>
                  <Text style={{ color: colors.muted, fontSize: 14, marginTop: 4, lineHeight: 20 }}>{item.desc}</Text>
                  <View style={{ marginTop: 10 }}>
                    <Badge label={item.tag} tone="success" />
                  </View>
                </Card>
              </StaggerCard>
            </View>
          ))}
        </ResponsiveRow>
      </FadeInView>

      {/* Extra Rewards & Family Discounts */}
      <FadeInView delay={140}>
        <View style={{ marginTop: 22, marginBottom: 12 }}>
          <Text style={s.sectionEyebrow}>EXTRA REWARDS</Text>
          <Text style={[s.sectionHeading, { color: colors.text }]}>{plan.rewardsTitle || 'Member discounts'}</Text>
        </View>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12 }}>
          {(plan.rewards || []).map((r, idx) => (
            <View key={idx} style={{ width: isDesktop ? '48.8%' : '100%' }}>
              <StaggerCard index={idx}>
                <Card style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 14, marginBottom: 0 }}>
                  <View style={[s.tile, { backgroundColor: r.tile || BRAND.mist }]}>
                    <Text style={{ fontSize: 22 }}>{r.icon}</Text>
                  </View>
                  <View style={{ flex: 1 }}>
                    <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                      <Text style={{ fontWeight: '800', fontSize: 15.5, color: colors.text, flexShrink: 1 }}>{r.title}</Text>
                      <Badge label={r.badge} tone="danger" />
                    </View>
                    <Text style={{ color: colors.muted, fontSize: 13.5, marginTop: 4, lineHeight: 19 }}>{r.desc}</Text>
                    {!!r.example && (
                      <Text style={{ color: colors.success, fontSize: 12.5, fontWeight: '700', marginTop: 5 }}>{r.example}</Text>
                    )}
                  </View>
                </Card>
              </StaggerCard>
            </View>
          ))}
        </View>
      </FadeInView>

      {/* FAQs Accordion */}
      {Array.isArray(plan.faqs) && plan.faqs.length > 0 && (
        <FadeInView delay={180}>
          <View style={{ marginTop: 24, marginBottom: 12 }}>
            <Text style={s.sectionEyebrow}>FREQUENTLY ASKED QUESTIONS</Text>
            <Text style={[s.sectionHeading, { color: colors.text }]}>Common questions</Text>
          </View>
          {plan.faqs.map((faq, idx) => {
            const expanded = openFaq === idx;
            return (
              <TouchableOpacity key={idx} activeOpacity={0.8} onPress={() => setOpenFaq(expanded ? -1 : idx)}>
                <Card style={{ marginBottom: 10 }}>
                  <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 10 }}>
                    <Text style={{ fontWeight: '800', fontSize: 15.5, color: colors.text, flex: 1 }}>{faq.q}</Text>
                    <Text style={{ fontSize: 20, fontWeight: '800', color: BRAND.red }}>{expanded ? '−' : '+'}</Text>
                  </View>
                  {expanded && (
                    <Text style={{ color: colors.muted, fontSize: 14, marginTop: 8, lineHeight: 21 }}>{faq.a}</Text>
                  )}
                </Card>
              </TouchableOpacity>
            );
          })}
        </FadeInView>
      )}

      <NoticeBox text="Rupee amounts shown are examples of how each discount works. Bring your Lifeline e-ID card and an authorised government ID when visiting the hospital." />

      <View style={{ marginTop: 14, marginBottom: 20 }}>
        <Button
          title={`Register & Buy ${plan.name} (₹${Number(plan.price).toLocaleString('en-IN')})`}
          variant="red"
          onPress={() => navigation.navigate('Register', { plan })}
        />
      </View>
    </PageScroll>
  );
}

const s = StyleSheet.create({
  hero: { borderRadius: 24, borderWidth: 1, overflow: 'hidden' },
  eyebrowPill: { alignSelf: 'flex-start', backgroundColor: '#FFFFFF', paddingVertical: 6, paddingHorizontal: 14, borderRadius: 999, marginBottom: 12 },
  eyebrowText: { color: BRAND.red, fontWeight: '800', fontSize: 12, letterSpacing: 1.2 },
  heroTitle: { fontWeight: '900', lineHeight: 46 },
  heroLead: { fontSize: 16.5, lineHeight: 24, marginTop: 10, fontWeight: '600' },
  cmpRow: { flexDirection: 'row', gap: 12, marginTop: 18, maxWidth: 460 },
  cmpCard: { flex: 1, borderRadius: 18, padding: 16, borderWidth: 1 },
  cmpStrike: { fontSize: 28, fontWeight: '900', textDecorationLine: 'line-through', textDecorationColor: BRAND.red },
  cmpPrice: { fontSize: 30, fontWeight: '900' },
  tile: { width: 54, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
  sectionEyebrow: { color: BRAND.red, fontWeight: '800', fontSize: 12, letterSpacing: 1.6 },
  sectionHeading: { fontSize: 24, fontWeight: '900', marginTop: 2 },
});
