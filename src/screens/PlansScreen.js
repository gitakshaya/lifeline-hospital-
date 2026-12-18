import React, { useEffect, useState } from 'react';
import { FlatList, Text, ActivityIndicator, View } from 'react-native';
import { Card, Button, Badge } from '../components';
import { StaggerCard } from '../animations';
import { useTheme } from '../theme';
import { getPlans } from '../api';

export default function PlansScreen({ navigation }) {
  const { colors } = useTheme();
  const [plans, setPlans] = useState(null);
  const [err, setErr] = useState('');
  useEffect(() => { getPlans().then(setPlans).catch((e) => setErr(e.message)); }, []);

  if (err) return <Text style={{ padding: 16, color: colors.accent }}>{err}</Text>;
  if (!plans) return <ActivityIndicator style={{ marginTop: 40 }} color={colors.primary} />;

  return (
    <FlatList
      style={{ backgroundColor: colors.bg }}
      contentContainerStyle={{ padding: 16 }}
      data={plans}
      keyExtractor={(p) => String(p.id)}
      renderItem={({ item, index }) => (
        <StaggerCard index={index}>
          <Card>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
              <Text style={{ fontWeight: '800', fontSize: 18, color: colors.text }}>{item.name}</Text>
              <Badge label="₹0 UPI Fee" tone="success" />
            </View>
            <Text style={{ color: colors.primary, fontSize: 22, fontWeight: '800', marginVertical: 6 }}>
              ₹{item.price} <Text style={{ fontSize: 13, fontWeight: '500', color: colors.muted }}>/ year</Text>
            </Text>
            <Text style={{ color: colors.text, fontWeight: '600' }}>Cover: ₹{Number(item.cover).toLocaleString('en-IN')}</Text>
            <Text style={{ color: colors.muted, marginTop: 4, marginBottom: 10, lineHeight: 20 }}>{item.benefits}</Text>
            <Button title="Choose This Plan" onPress={() => navigation.navigate('Register', { plan: item })} />
          </Card>
        </StaggerCard>
      )}
    />
  );
}
