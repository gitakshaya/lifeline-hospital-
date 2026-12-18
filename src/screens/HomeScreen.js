import React, { useEffect, useState } from 'react';
import { ScrollView, Text, Image, Linking, FlatList, View } from 'react-native';
import { Banner, Button, Card, Badge } from '../components';
import { FadeInView, PulseView, ScalePressable } from '../animations';
import { HOSPITAL } from '../config';
import { useTheme, BRAND } from '../theme';
import { getGallery } from '../api';

export default function HomeScreen({ navigation }) {
  const { colors } = useTheme();
  const [photos, setPhotos] = useState([]);
  useEffect(() => { getGallery().then(setPhotos).catch(() => {}); }, []);

  return (
    <ScrollView style={{ flex: 1, backgroundColor: colors.bg }} contentContainerStyle={{ padding: 16 }}>
      <FadeInView delay={0}>
        <Banner height={115} style={{ marginBottom: 12 }} />
      </FadeInView>

      <FadeInView delay={80}>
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
      </FadeInView>

      {photos.length > 0 && (
        <FadeInView delay={140}>
          <FlatList
            horizontal
            data={photos}
            keyExtractor={(p, i) => String(i)}
            renderItem={({ item }) => (
              <Image
                source={{ uri: item.url }}
                style={{ width: 260, height: 155, borderRadius: 14, marginRight: 10, borderWidth: 1, borderColor: colors.border }}
              />
            )}
            style={{ marginVertical: 12 }}
            showsHorizontalScrollIndicator={false}
          />
        </FadeInView>
      )}

      <FadeInView delay={180}>
        <Card style={{ borderLeftWidth: 4, borderLeftColor: colors.primary }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
            <Text style={{ fontWeight: '800', fontSize: 17, color: colors.text }}>Digital Health e-ID Card</Text>
            <Badge label="Instant" tone="info" />
          </View>
          <Text style={{ color: colors.muted, marginBottom: 10, lineHeight: 20 }}>
            Register with Aadhaar, select IPD or Mediclaim, and receive your Lifeline e-ID card immediately.
          </Text>
          <Button title="Register & Get e-ID" onPress={() => navigation.navigate('Register')} />
        </Card>
      </FadeInView>

      <FadeInView delay={250}>
        <View style={{ flexDirection: 'row', gap: 10 }}>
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
    </ScrollView>
  );
}
