import React, { useEffect, useState } from 'react';
import { Text, ActivityIndicator, Platform } from 'react-native';
import { Button } from '../components';
import { FlipHealthCard } from '../animations';
import { PageScroll } from '../responsive';
import { HOSPITAL } from '../config';
import { useTheme, BRAND } from '../theme';
import { getIdCard } from '../api';

const CARD_LABEL = { I: 'IPD PASS', M: 'MEDICLAIM PASS' };
const AGE_LABEL = { S: 'Under 21', A: 'Adult 21–60', E: 'Senior 60+' };

export default function IdCardScreen({ route }) {
  const { colors } = useTheme();
  const { idNumber } = route.params;
  const [c, setC] = useState(null);
  const [err, setErr] = useState('');
  useEffect(() => { getIdCard(idNumber).then(setC).catch((e) => setErr(e.message)); }, [idNumber]);

  if (err) return <Text style={{ padding: 16, color: colors.accent }}>{err}</Text>;
  if (!c) return <ActivityIndicator style={{ marginTop: 40 }} color={colors.primary} />;

  return (
    <PageScroll maxWidth={480}>
      <FlipHealthCard
        title="Lifeline"
        subtitle={CARD_LABEL[c.cardType] || 'HEALTH PASS'}
        tag={c.patientType === 'N' ? 'New' : 'Existing'}
        name={c.name}
        dob={c.dob}
        age={AGE_LABEL[c.ageCode] || c.ageCode}
        bloodGroup={`ID · ${c.cardType}`}
        idNumber={c.idNumber}
        contact={`Aadhaar · XXXX ${c.aadhaarLast4}`}
        validUntil="12 Months Active"
        guardian={`${HOSPITAL.name}, Akola`}
        emergencyText={`Emergency? Call ${HOSPITAL.emergencyDisplay}, open 24×7`}
        photoUrl={c.photoUrl}
        slotColor={colors.bg}
      />

      {Platform.OS === 'web' && (
        <Button
          title="Print / Save e-ID Card"
          variant="red"
          style={{ marginTop: 18 }}
          onPress={() => window.print()}
        />
      )}
    </PageScroll>
  );
}
