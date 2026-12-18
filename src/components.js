import React from 'react';
import { View, Text, TouchableOpacity, TextInput, StyleSheet, ActivityIndicator, Image } from 'react-native';
import { BANNER, BANNER_RATIO } from './config';
import { useTheme } from './theme';
import { ScalePressable } from './animations';

export const Banner = ({ height = 110, style }) => {
  const { colors } = useTheme();
  return (
    <View style={[s.bannerWrap, { backgroundColor: colors.logoBg, borderColor: colors.border }, style]}>
      <Image source={BANNER} resizeMode="contain" style={{ height, width: height * BANNER_RATIO, maxWidth: '100%' }} />
    </View>
  );
};

export const Card = ({ children, style }) => {
  const { colors } = useTheme();
  return (
    <View style={[s.card, { backgroundColor: colors.card, borderColor: colors.border }, style]}>
      {children}
    </View>
  );
};

export const Button = ({ title, onPress, color, disabled, loading, style, textStyle }) => {
  const { colors } = useTheme();
  return (
    <ScalePressable onPress={onPress} disabled={disabled || loading}>
      <View style={[s.btn, { backgroundColor: color || colors.primary, opacity: disabled || loading ? 0.55 : 1 }, style]}>
        {loading ? <ActivityIndicator color="#fff" /> : <Text style={[s.btnText, textStyle]}>{title}</Text>}
      </View>
    </ScalePressable>
  );
};

export const Field = ({ label, error, ...props }) => {
  const { colors } = useTheme();
  return (
    <View style={{ marginBottom: 12 }}>
      <Text style={[s.label, { color: colors.muted }]}>{label}</Text>
      <TextInput
        style={[
          s.input,
          { borderColor: error ? colors.accent : colors.border, backgroundColor: colors.input, color: colors.text },
        ]}
        placeholderTextColor={colors.muted}
        {...props}
      />
      {!!error && <Text style={[s.error, { color: colors.accent }]}>{error}</Text>}
    </View>
  );
};

export const Segment = ({ label, options, value, onChange }) => {
  const { colors } = useTheme();
  return (
    <View style={{ marginBottom: 12 }}>
      {!!label && <Text style={[s.label, { color: colors.muted }]}>{label}</Text>}
      <View style={{ flexDirection: 'row', gap: 8, flexWrap: 'wrap' }}>
        {options.map((o) => {
          const active = value === o.value;
          return (
            <TouchableOpacity
              key={o.value}
              onPress={() => onChange(o.value)}
              style={[
                s.seg,
                {
                  backgroundColor: active ? colors.primary : colors.chip,
                  borderColor: active ? colors.primary : colors.border,
                },
              ]}
            >
              <Text style={{ color: active ? '#fff' : colors.text, fontWeight: active ? '700' : '500', fontSize: 13 }}>
                {o.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
};

export const Badge = ({ label, tone = 'info' }) => {
  const { colors, isDark } = useTheme();
  const palette = {
    success: { bg: isDark ? '#14532D' : '#DCFCE7', fg: isDark ? '#86EFAC' : '#166534' },
    warning: { bg: isDark ? '#78350F' : '#FEF3C7', fg: isDark ? '#FDE68A' : '#92400E' },
    danger:  { bg: isDark ? '#7F1D1D' : '#FEE2E2', fg: isDark ? '#FCA5A5' : '#991B1B' },
    info:    { bg: colors.chip, fg: colors.primary },
  }[tone] || { bg: colors.chip, fg: colors.text };

  return (
    <View style={[s.badge, { backgroundColor: palette.bg }]}>
      <Text style={{ color: palette.fg, fontSize: 11, fontWeight: '700' }}>{label}</Text>
    </View>
  );
};

export const KpiTile = ({ label, value, color }) => {
  const { colors } = useTheme();
  return (
    <View style={[s.kpi, { backgroundColor: colors.card, borderColor: colors.border }]}>
      <Text style={{ fontSize: 11, color: colors.muted, fontWeight: '600' }}>{label}</Text>
      <Text style={{ fontSize: 18, fontWeight: '800', color: color || colors.text, marginTop: 4 }}>{value}</Text>
    </View>
  );
};

const s = StyleSheet.create({
  bannerWrap: { borderRadius: 14, borderWidth: 1, alignItems: 'center', justifyContent: 'center', paddingVertical: 8, paddingHorizontal: 10 },
  card: { borderRadius: 14, padding: 15, marginBottom: 12, borderWidth: 1, elevation: 2, shadowColor: '#000', shadowOpacity: 0.06, shadowRadius: 8, shadowOffset: { width: 0, height: 2 } },
  btn: { paddingVertical: 14, paddingHorizontal: 16, borderRadius: 11, alignItems: 'center', marginVertical: 5 },
  btnText: { color: '#fff', fontWeight: '700', fontSize: 15 },
  label: { marginBottom: 5, fontSize: 13, fontWeight: '600' },
  input: { borderWidth: 1, borderRadius: 10, padding: 11, fontSize: 15 },
  error: { fontSize: 12, marginTop: 3 },
  seg: { paddingVertical: 9, paddingHorizontal: 13, borderRadius: 9, borderWidth: 1 },
  badge: { paddingVertical: 3, paddingHorizontal: 9, borderRadius: 999, alignSelf: 'flex-start' },
  kpi: { flex: 1, borderRadius: 12, padding: 12, borderWidth: 1 },
});
