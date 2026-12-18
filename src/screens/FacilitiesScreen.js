import React, { useEffect, useState } from 'react';
import { FlatList, Text, ActivityIndicator, View } from 'react-native';
import { Card } from '../components';
import { StaggerCard } from '../animations';
import { useResponsive } from '../responsive';
import { useTheme } from '../theme';
import { getFacilities } from '../api';

export default function FacilitiesScreen() {
  const { colors } = useTheme();
  const { gridCols, pad } = useResponsive();
  const [items, setItems] = useState(null);
  const [err, setErr] = useState('');
  useEffect(() => { getFacilities().then(setItems).catch((e) => setErr(e.message)); }, []);

  if (err) return <Text style={{ padding: 16, color: colors.accent }}>{err}</Text>;
  if (!items) return <ActivityIndicator style={{ marginTop: 40 }} color={colors.primary} />;

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg, alignItems: 'center' }}>
      <FlatList
        key={`fac-${gridCols}`}
        numColumns={gridCols}
        style={{ width: '100%', maxWidth: 1120 }}
        contentContainerStyle={{ padding: pad }}
        columnWrapperStyle={gridCols > 1 ? { gap: 12 } : undefined}
        data={items}
        keyExtractor={(f, i) => String(i)}
        renderItem={({ item, index }) => (
          <View style={{ flex: 1 }}>
            <StaggerCard index={index}>
              <Card style={{ borderLeftWidth: 3, borderLeftColor: colors.teal }}>
                <Text style={{ fontWeight: '800', fontSize: 16, color: colors.text }}>{item.name}</Text>
                <Text style={{ color: colors.muted, marginTop: 4, lineHeight: 20 }}>{item.description}</Text>
              </Card>
            </StaggerCard>
          </View>
        )}
      />
    </View>
  );
}
