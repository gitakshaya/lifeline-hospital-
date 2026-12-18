import React from 'react';
import { View, Text, TouchableOpacity, TextInput, StyleSheet, ActivityIndicator, Image, Linking } from 'react-native';
import { BANNER, BANNER_RATIO, HOSPITAL } from './config';
import { useTheme, BRAND } from './theme';
import { ScalePressable, LiveDot, HeartbeatView } from './animations';

// Sticky-style top info bar matching HTML .topbar
export const TopEmergencyBar = () => {
  return (
    <View style={s.topbar}>
      <View style={s.topbarInner}>
        <Text style={s.topbarText}>📍 {HOSPITAL.address}</Text>
        <TouchableOpacity
          style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}
          onPress={() => Linking.openURL(`tel:${HOSPITAL.emergencyNumber}`)}
        >
          <LiveDot color="#ff4d4f" size={7} />
          <Text style={s.topbarText}>
            24×7 Emergency Care  |  Call: <Text style={{ color: '#ffffff', fontWeight: '800' }}>{HOSPITAL.emergencyDisplay}</Text>
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

export const Banner = ({ height = 105, style }) => {
  const { colors } = useTheme();
  return (
    <View style={[s.bannerWrap, { backgroundColor: colors.logoBg, borderColor: colors.border }, style]}>
      <HeartbeatView>
        <Image source={BANNER} resizeMode="contain" style={{ height, width: height * BANNER_RATIO, maxWidth: '100%' }} />
      </HeartbeatView>
    </View>
  );
};

// Card with subtle top accent border matching HTML .card (inset 0 3px 0 --teal)
export const Card = ({ children, accentColor, style }) => {
  const { colors } = useTheme();
  return (
    <View
      style={[
        s.card,
        {
          backgroundColor: colors.card,
          borderColor: colors.border,
          borderTopWidth: accentColor ? 4 : 1,
          borderTopColor: accentColor || colors.border,
        },
        style,
      ]}
    >
      {children}
    </View>
  );
};

// Pill button matching HTML .btn (border-radius: 999px)
export const Button = ({ title, onPress, color, variant = 'primary', disabled, loading, style, textStyle }) => {
  const { colors } = useTheme();
  const bg =
    color ||
    (variant === 'red'
      ? BRAND.red
      : variant === 'gold'
      ? BRAND.gold
      : variant === 'teal'
      ? BRAND.teal
      : variant === 'outline'
      ? 'transparent'
      : colors.primary);
  const fg = variant === 'gold' ? BRAND.navy : variant === 'outline' ? '#ffffff' : '#ffffff';

  return (
    <ScalePressable onPress={onPress} disabled={disabled || loading}>
      <View
        style={[
          s.btn,
          {
            backgroundColor: bg,
            borderWidth: variant === 'outline' ? 2 : 0,
            borderColor: variant === 'outline' ? 'rgba(255,255,255,0.55)' : 'transparent',
            opacity: disabled || loading ? 0.55 : 1,
          },
          style,
        ]}
      >
        {loading ? <ActivityIndicator color={fg} /> : <Text style={[s.btnText, { color: fg }, textStyle]}>{title}</Text>}
      </View>
    </ScalePressable>
  );
};

// Dashed gold coupon banner matching HTML .coupon
export const CouponBanner = ({ text = 'Subscribe now and get ', highlight = 'Rs. 200 DISCOUNT', style }) => (
  <View style={[s.coupon, style]}>
    <Text style={{ fontSize: 24 }}>🎟️</Text>
    <Text style={s.couponText}>
      {text}
      <Text style={{ color: BRAND.red, fontWeight: '900' }}>{highlight}</Text>
    </Text>
  </View>
);

// Warm notice box matching HTML .notice
export const NoticeBox = ({ title = 'Please note: ', text, style }) => (
  <View style={[s.notice, style]}>
    <Text style={s.noticeText}>
      <Text style={{ fontWeight: '800' }}>{title}</Text>
      {text}
    </Text>
  </View>
);

export const Field = ({ label, error, ...props }) => {
  const { colors } = useTheme();
  return (
    <View style={{ marginBottom: 14 }}>
      <Text style={[s.label, { color: colors.text }]}>{label}</Text>
      <TextInput
        style={[
          s.input,
          {
            borderColor: error ? BRAND.red : colors.inputBorder || colors.border,
            backgroundColor: colors.input,
            color: colors.text,
          },
        ]}
        placeholderTextColor={colors.muted}
        {...props}
      />
      {!!error && <Text style={[s.error, { color: BRAND.red }]}>{error}</Text>}
    </View>
  );
};

export const Segment = ({ label, options, value, onChange }) => {
  const { colors } = useTheme();
  return (
    <View style={{ marginBottom: 14 }}>
      {!!label && <Text style={[s.label, { color: colors.text }]}>{label}</Text>}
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
                  backgroundColor: active ? BRAND.teal : colors.chip,
                  borderColor: active ? BRAND.teal : colors.border,
                },
              ]}
            >
              <Text style={{ color: active ? '#fff' : colors.text, fontWeight: active ? '700' : '600', fontSize: 13 }}>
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
    success: { bg: isDark ? '#14532d' : BRAND.successBg, fg: isDark ? '#86efac' : BRAND.successInk },
    warning: { bg: isDark ? '#78350f' : BRAND.goldLight, fg: isDark ? '#fde68a' : BRAND.goldInk },
    danger:  { bg: isDark ? '#7f1d1d' : '#fdeaea', fg: isDark ? '#fca5a5' : BRAND.red },
    info:    { bg: colors.chip, fg: isDark ? colors.primary : BRAND.teal },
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
    <View style={[s.kpi, { backgroundColor: colors.card, borderColor: colors.border, borderTopColor: color || BRAND.teal }]}>
      <Text style={{ fontSize: 11, color: colors.muted, fontWeight: '700', textTransform: 'uppercase' }}>{label}</Text>
      <Text style={{ fontSize: 19, fontWeight: '900', color: color || colors.text, marginTop: 4 }}>{value}</Text>
    </View>
  );
};

const s = StyleSheet.create({
  topbar: { backgroundColor: BRAND.navy, paddingVertical: 8, paddingHorizontal: 14 },
  topbarInner: { maxWidth: 1140, width: '100%', alignSelf: 'center', flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 },
  topbarText: { color: '#d6ecf6', fontSize: 12.5, fontWeight: '500' },
  bannerWrap: { borderRadius: 16, borderWidth: 1, alignItems: 'center', justifyContent: 'center', paddingVertical: 8, paddingHorizontal: 10 },
  card: { borderRadius: 16, padding: 18, marginBottom: 14, borderWidth: 1, elevation: 2, shadowColor: '#0b3d57', shadowOpacity: 0.08, shadowRadius: 12, shadowOffset: { width: 0, height: 4 } },
  btn: { paddingVertical: 13, paddingHorizontal: 22, borderRadius: 999, alignItems: 'center', marginVertical: 5 },
  btnText: { fontWeight: '800', fontSize: 15 },
  coupon: { flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: BRAND.goldLight, borderWidth: 2, borderStyle: 'dashed', borderColor: BRAND.gold, borderRadius: 14, padding: 12, marginBottom: 14 },
  couponText: { flex: 1, fontSize: 15, fontWeight: '700', color: BRAND.navy },
  notice: { backgroundColor: BRAND.goldLight, borderWidth: 1, borderColor: BRAND.goldBorder, borderRadius: 14, padding: 14, marginTop: 12 },
  noticeText: { color: BRAND.goldInk, fontSize: 13.5, lineHeight: 20 },
  label: { marginBottom: 5, fontSize: 13.5, fontWeight: '700' },
  input: { borderWidth: 1.5, borderRadius: 12, padding: 12, fontSize: 15 },
  error: { fontSize: 12.5, marginTop: 4, fontWeight: '600' },
  seg: { paddingVertical: 9, paddingHorizontal: 14, borderRadius: 999, borderWidth: 1 },
  badge: { paddingVertical: 4, paddingHorizontal: 10, borderRadius: 999, alignSelf: 'flex-start' },
  kpi: { flex: 1, borderRadius: 14, padding: 13, borderWidth: 1, borderTopWidth: 3 },
});
