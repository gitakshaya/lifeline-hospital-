import React, { useEffect, useState } from 'react';
import { FlatList, Text, View } from 'react-native';
import { Card } from '../components';
import { StaggerCard, FacilityIconMotion, EcgAccentBar } from '../animations';
import { useResponsive } from '../responsive';
import { useTheme, BRAND } from '../theme';
import { DEFAULT_FACILITIES } from '../config';
import { getFacilities } from '../api';

const MOTIONS = ['bob', 'sway', 'bob', 'alarm', 'tilt', 'scan', 'wob', 'bob'];
const FALLBACK_ICONS = ['🛏️', '🛌', '🏥', '🚨', '🔬', '🩻', '💊', '🛡️'];

export default function FacilitiesScreen() {
  const { colors } = useTheme();
  const { width, pad } = useResponsive();
  const cols = width >= 1024 ? 4 : width >= 640 ? 2 : 1;

  const [items, setItems] = useState(DEFAULT_FACILITIES);
  useEffect(() => {
    getFacilities()
      .then((res) => {
        if (Array.isArray(res) && res.length > 0) {
          setItems(
            res.map((f, i) => ({
              icon: f.icon || FALLBACK_ICONS[i % FALLBACK_ICONS.length],
              name: f.name,
              description: f.description,
              motion: MOTIONS[i % MOTIONS.length],
            }))
          );
        }
      })
      .catch(() => {});
  }, []);

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg, alignItems: 'center' }}>
      <FlatList
        key={`fac-${cols}`}
        numColumns={cols}
        style={{ width: '100%', maxWidth: 1140 }}
        contentContainerStyle={{ padding: pad }}
        columnWrapperStyle={cols > 1 ? { gap: 14 } : undefined}
        data={items}
        keyExtractor={(f, i) => String(i)}
        ListHeaderComponent={
          <View style={{ marginBottom: 18, alignItems: 'center' }}>
            <Text style={{ color: BRAND.red, fontWeight: '800', fontSize: 12, letterSpacing: 1.8 }}>HOSPITAL FACILITIES</Text>
            <Text style={{ fontSize: 26, fontWeight: '900', color: colors.text, textAlign: 'center', marginTop: 4 }}>
              Hospital Facilities Provided
            </Text>
            <Text style={{ color: colors.muted, textAlign: 'center', marginTop: 4, maxWidth: 580 }}>
              From 24×7 emergency response to in-patient comfort, Lifeline Hospital is equipped for every need.
            </Text>
            <EcgAccentBar color={BRAND.red} />
          </View>
        }
        renderItem={({ item, index }) => (
          <View style={{ flex: 1 }}>
            <StaggerCard index={index}>
              <Card accentColor={BRAND.teal} style={{ alignItems: 'center', paddingVertical: 22 }}>
                <View style={{ width: 58, height: 58, borderRadius: 16, backgroundColor: colors.chip, alignItems: 'center', justifyContent: 'center', marginBottom: 12 }}>
                  <FacilityIconMotion icon={item.icon} motion={item.motion} />
                </View>
                <Text style={{ fontWeight: '800', fontSize: 16, color: colors.text, textAlign: 'center' }}>{item.name}</Text>
                {!!item.description && (
                  <Text style={{ color: colors.muted, marginTop: 6, textAlign: 'center', fontSize: 13.5, lineHeight: 19 }}>
                    {item.description}
                  </Text>
                )}
              </Card>
            </StaggerCard>
          </View>
        )}
      />
    </View>
  );
}
