import React, { useEffect, useState } from 'react';
import { ScrollView, View, Text, Image, ActivityIndicator, Platform } from 'react-native';
import { Banner, Button } from '../components';
import { CardRevealView } from '../animations';
import { HOSPITAL } from '../config';
import { useTheme, BRAND } from '../theme';
import { getIdCard } from '../api';

const CARD_LABEL = { I: 'IPD', M: 'MEDICLAIM' };
const AGE_LABEL = { S: 'Student / Under 21', A: 'Adult 21-60', E: 'Elder 60+' };

export default function IdCardScreen({ route }) {
  const { colors } = useTheme();
  const { idNumber } = route.params;
  const [c, setC] = useState(null);
  const [err, setErr] = useState('');
  useEffect(() => { getIdCard(idNumber).then(setC).catch((e) => setErr(e.message)); }, [idNumber]);

  if (err) return <Text style={{ padding: 16, color: colors.accent }}>{err}</Text>;
  if (!c) return <ActivityIndicator style={{ marginTop: 40 }} color={colors.primary} />;

  return (
    <ScrollView style={{ backgroundColor: colors.bg }} contentContainerStyle={{ padding: 16 }}>
      <CardRevealView>
        <View style={{ backgroundColor: BRAND.navy, borderRadius: 18, padding: 18, elevation: 6, shadowColor: '#000', shadowOpacity: 0.2, shadowRadius: 12 }}>
          <Banner height={62} style={{ marginBottom: 14 }} />
          <Text style={{ color: '#93C5FD', marginBottom: 12, fontWeight: '800', letterSpacing: 1 }}>
            {CARD_LABEL[c.cardType] || c.cardType} e-ID CARD
          </Text>

          <View style={{ flexDirection: 'row' }}>
            {!!c.photoUrl && (
              <Image source={{ uri: c.photoUrl }} style={{ width: 92, height: 120, borderRadius: 10, backgroundColor: '#fff', borderWidth: 2, borderColor: '#fff' }} />
            )}
            <View style={{ marginLeft: 14, flex: 1 }}>
              <Text style={{ color: '#fff', fontWeight: '800', fontSize: 19 }}>{c.name}</Text>
              <Text style={{ color: '#CFD8F3', marginTop: 5 }}>DOB: {c.dob}</Text>
              <Text style={{ color: '#CFD8F3' }}>{AGE_LABEL[c.ageCode] || c.ageCode}</Text>
              <Text style={{ color: '#CFD8F3' }}>{c.patientType === 'N' ? 'New Patient' : 'Old Patient'}</Text>
              <Text style={{ color: '#CFD8F3' }}>Aadhaar: XXXX XXXX {c.aadhaarLast4}</Text>
            </View>
          </View>

          <View style={{ marginTop: 18, paddingTop: 12, borderTopWidth: 1, borderTopColor: 'rgba(255,255,255,0.2)' }}>
            <Text style={{ color: '#fff', fontSize: 22, fontWeight: '800', letterSpacing: 2 }}>{c.idNumber}</Text>
            <Text style={{ color: '#CFD8F3', fontSize: 12, marginTop: 4 }}>24x7 Emergency: {HOSPITAL.emergencyNumber}</Text>
          </View>
        </View>
      </CardRevealView>

      {Platform.OS === 'web' && (
        <Button
          title="Print / Save e-ID Card"
          color={BRAND.teal}
          style={{ marginTop: 16 }}
          onPress={() => window.print()}
        />
      )}
    </ScrollView>
  );
}
