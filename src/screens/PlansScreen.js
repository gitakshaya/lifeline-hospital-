import React, { useEffect, useState } from 'react';
import { FlatList, Text, View, TouchableOpacity } from 'react-native';
import { Card, Button, Badge } from '../components';
import { StaggerCard, EcgAccentBar } from '../animations';
import { useResponsive } from '../responsive';
import { PLAN_CATALOG, resolvePlanDetail } from '../planCatalog';
import { useTheme, BRAND } from '../theme';
import { getPlans } from '../api';

export default function PlansScreen({ navigation }) {
  const { colors } = useTheme();
  const { gridCols, pad } = useResponsive();
  const [plans, setPlans] = useState(PLAN_CATALOG);

  useEffect(() => {
    getPlans()
      .then((sheetPlans) => {
        if (Array.isArray(sheetPlans) && sheetPlans.length > 0) {
          const enriched = sheetPlans.map((sp) => resolvePlanDetail(sp));
          const hasVibe = enriched.some((p) => String(p.name).toLowerCase().includes('vibe'));
          setPlans(hasVibe ? enriched : [PLAN_CATALOG[0], ...enriched]);
        }
      })
      .catch(() => {});
  }, []);

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg, alignItems: 'center' }}>
      <FlatList
        key={`plans-${gridCols}`}
        numColumns={gridCols}
        style={{ width: '100%', maxWidth: 1140 }}
        contentContainerStyle={{ padding: pad }}
        columnWrapperStyle={gridCols > 1 ? { gap: 14 } : undefined}
        data={plans}
        keyExtractor={(p) => String(p.id)}
        ListHeaderComponent={
          <View style={{ marginBottom: 18, alignItems: 'center' }}>
            <Text style={{ color: BRAND.red, fontWeight: '800', fontSize: 12, letterSpacing: 1.8 }}>HEALTH PASSES</Text>
            <Text style={{ fontSize: 26, fontWeight: '900', color: colors.text, textAlign: 'center', marginTop: 4 }}>
              Choose Your Lifeline Health Plan
            </Text>
            <Text style={{ color: colors.muted, textAlign: 'center', marginTop: 4 }}>
              Tap any card to explore full benefits, family discounts, and FAQs.
            </Text>
            <EcgAccentBar color={BRAND.red} />
          </View>
        }
        renderItem={({ item, index }) => {
          const detail = resolvePlanDetail(item);
          return (
            <View style={{ flex: 1 }}>
              <StaggerCard index={index}>
                <TouchableOpacity
                  activeOpacity={0.88}
                  onPress={() => navigation.navigate('PlanDetail', { plan: detail })}
                >
                  <Card accentColor={detail.accent || BRAND.red}>
                    <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                      <Text style={{ fontWeight: '900', fontSize: 18, color: colors.text, flexShrink: 1 }}>
                        {detail.name}
                      </Text>
                      <Badge label={detail.badge || '₹0 UPI Fee'} tone={detail.id === 'vibecheck' ? 'danger' : 'success'} />
                    </View>
                    <Text style={{ color: BRAND.red, fontSize: 26, fontWeight: '900', marginVertical: 6 }}>
                      ₹{Number(detail.price).toLocaleString('en-IN')}{' '}
                      <Text style={{ fontSize: 13, fontWeight: '600', color: colors.muted }}>/ year</Text>
                    </Text>
                    <Text style={{ color: colors.text, fontWeight: '700', fontSize: 13.5 }}>
                      Cover: ₹{Number(detail.cover || 100000).toLocaleString('en-IN')}
                    </Text>
                    <Text style={{ color: colors.muted, marginTop: 4, marginBottom: 12, lineHeight: 20, fontSize: 13.5 }}>
                      {detail.benefits}
                    </Text>
                    <Button
                      title="View Full Plan Details"
                      variant={detail.id === 'vibecheck' ? 'red' : 'primary'}
                      onPress={() => navigation.navigate('PlanDetail', { plan: detail })}
                    />
                  </Card>
                </TouchableOpacity>
              </StaggerCard>
            </View>
          );
        }}
      />
    </View>
  );
}
