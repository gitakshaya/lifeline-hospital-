import React, { useEffect, useState } from 'react';
import { Text, Image, Linking, FlatList, View } from 'react-native';
import { Banner, Button, Card, Badge } from '../components';
import { FadeInView, PulseView, ScalePressable } from '../animations';
import { PageScroll, ResponsiveRow, useResponsive } from '../responsive';
import { HOSPITAL } from '../config';
import { useTheme, BRAND } from '../theme';
import { getGallery } from '../api';

export default function HomeScreen({ navigation }) {
  const { colors } = useTheme();
  const { isDesktop } = useResponsive();
  const [photos, setPhotos] = useState([]);
  useEffect(() => { getGallery().then(setPhotos).catch(() => {}); }, []);

  return (
    <PageScroll maxWidth={1120}>
      <FadeInView delay={0}>
        <Banner height={isDesktop ? 135 : 115} style={{ marginBottom: 16 }} />
      </FadeInView>

      <ResponsiveRow breakpoint={840} gap={16}>
        {/* Left column: Digital e-ID & Quick Actions */}
        <View style={{ flex: 1.35 }}>
          <FadeInView delay={100}>
            <Card style={{ borderLeftWidth: 4, borderLeftColor: colors.primary }}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                <Text style={{ fontWeight: '800', fontSize: 18, color: colors.text }}>Digital Health e-ID Card</Text>
                <Badge label="Instant" tone="info" />
              </View>
              <Text style={{ color: colors.muted, marginBottom: 12, lineHeight: 21 }}>
                Register with Aadhaar, select IPD or Mediclaim, and receive your Lifeline e-ID card immediately.
              </Text>
              <Button title="Register & Get e-ID" onPress={() => navigation.navigate('Register')} />
            </Card>
          </FadeInView>

          <FadeInView delay={180}>
            <View style={{ flexDirection: 'row', gap: 12 }}>
              <ScalePressable style={{ flex: 1 }} onPress={() => navigation.navigate('Plans')}>
                <Card style={{ marginBottom: 0 }}>
                  <Text style={{ fontWeight: '800', color: colors.primary, fontSize: 15 }}>Health Plans</Text>
                  <Text style={{ color: colors.muted, fontSize: 12, marginTop: 4 }}>Zero-fee UPI / PhonePe checkout</Text>
                </Card>
              </ScalePressable>
              <ScalePressable style={{ flex: 1 }} onPress={() => navigation.navigate('Billing')}>
                <Card style={{ marginBottom: 0 }}>
                  <Text style={{ fontWeight: '800', color: colors.teal, fontSize: 15 }}>Billing & TPA</Text>
                  <Text style={{ color: colors.muted, fontSize: 12, marginTop: 4 }}>Invoices, receipts & pre-auth</Text>
                </Card>
              </ScalePressable>
            </View>
          </FadeInView>
        </View>

        {/* Right column: 24x7 Emergency Desk */}
        <View style={{ flex: 1 }}>
          <FadeInView delay={140}>
            <Card style={{ borderTopWidth: 4, borderTopColor: colors.accent }}>
              <Text style={{ fontWeight: '800', fontSize: 16, color: colors.text, marginBottom: 4 }}>
                24x7 Emergency & Ambulance
              </Text>
              <Text style={{ color: colors.muted, fontSize: 13, marginBottom: 10 }}>
                Immediate trauma, ICU, and ambulance dispatch in Akola.
              </Text>
              <PulseView>
                <Button
                  title="24x7 Emergency · Call Now"
                  color={colors.accent}
                  onPress={() => Linking.openURL(`tel:${HOSPITAL.emergencyNumber}`)}
                />
              </PulseView>
              <Button
                title="Ambulance Service (102)"
                color={BRAND.amber}
                onPress={() => Linking.openURL(`tel:${HOSPITAL.ambulanceNumber}`)}
              />
            </Card>
          </FadeInView>
        </View>
      </ResponsiveRow>

      {photos.length > 0 && (
        <FadeInView delay={240}>
          <Text style={{ fontWeight: '800', fontSize: 16, color: colors.text, marginTop: 18, marginBottom: 8 }}>
            Hospital Gallery
          </Text>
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
                  borderRadius: 14,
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
    </PageScroll>
  );
}
