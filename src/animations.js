import React, { useEffect, useRef } from 'react';
import { Animated, Easing, Pressable, Platform, View, Text, Modal, StyleSheet, useWindowDimensions } from 'react-native';
import { BRAND } from './theme';

const USE_NATIVE = Platform.OS !== 'web';
const EASE_OUT_EXPO = Easing.bezier(0.22, 0.8, 0.3, 1);

// 1) Scroll/Mount Reveal (.rv -> .rv.in, cubic-bezier(.22,.8,.3,1))
export function FadeInView({ children, delay = 0, duration = 620, offset = 24, style }) {
  const opacity = useRef(new Animated.Value(0)).current;
  const translateY = useRef(new Animated.Value(offset)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(opacity, { toValue: 1, duration, delay, easing: EASE_OUT_EXPO, useNativeDriver: USE_NATIVE }),
      Animated.timing(translateY, { toValue: 0, duration, delay, easing: EASE_OUT_EXPO, useNativeDriver: USE_NATIVE }),
    ]).start();
  }, []);

  return <Animated.View style={[{ opacity, transform: [{ translateY }] }, style]}>{children}</Animated.View>;
}

// 2) Staggered Card Reveal (70ms step matching HTML --d: 0.07s)
export function StaggerCard({ index = 0, children, style }) {
  const cappedDelay = Math.min(index, 7) * 70;
  return (
    <FadeInView delay={cappedDelay} duration={560} offset={22} style={style}>
      {children}
    </FadeInView>
  );
}

// 3) Gentle Lift + Spring Pressable
export function ScalePressable({ children, onPress, disabled, style }) {
  const scale = useRef(new Animated.Value(1)).current;

  const pressIn = () => {
    if (disabled) return;
    Animated.spring(scale, { toValue: 0.97, speed: 34, bounciness: 4, useNativeDriver: USE_NATIVE }).start();
  };
  const pressOut = () => {
    Animated.spring(scale, { toValue: 1, speed: 24, bounciness: 6, useNativeDriver: USE_NATIVE }).start();
  };

  return (
    <Pressable onPress={onPress} onPressIn={pressIn} onPressOut={pressOut} disabled={disabled}>
      <Animated.View style={[{ transform: [{ scale }] }, style]}>{children}</Animated.View>
    </Pressable>
  );
}

// 4) Lub-dub Heartbeat (.brand img animation: lubdub 1.6s infinite)
export function HeartbeatView({ children, style }) {
  const scale = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(scale, { toValue: 1.11, duration: 160, easing: Easing.out(Easing.ease), useNativeDriver: USE_NATIVE }),
        Animated.timing(scale, { toValue: 1.0, duration: 150, easing: Easing.in(Easing.ease), useNativeDriver: USE_NATIVE }),
        Animated.timing(scale, { toValue: 1.08, duration: 140, easing: Easing.out(Easing.ease), useNativeDriver: USE_NATIVE }),
        Animated.timing(scale, { toValue: 1.0, duration: 160, easing: Easing.in(Easing.ease), useNativeDriver: USE_NATIVE }),
        Animated.delay(990),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, []);

  return <Animated.View style={[{ transform: [{ scale }] }, style]}>{children}</Animated.View>;
}

// 5) Floating Price / Highlight Card (@keyframes floaty 7s infinite)
export function FloatyView({ children, distance = 7, style }) {
  const ty = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(ty, { toValue: -distance, duration: 3200, easing: Easing.inOut(Easing.ease), useNativeDriver: USE_NATIVE }),
        Animated.timing(ty, { toValue: 0, duration: 3200, easing: Easing.inOut(Easing.ease), useNativeDriver: USE_NATIVE }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, []);

  return <Animated.View style={[{ transform: [{ translateY: ty }] }, style]}>{children}</Animated.View>;
}

// 6) Pulsing CTA (.btn-red / .btn-gold pulse)
export function PulseView({ children, style }) {
  const pulse = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, { toValue: 1.022, duration: 1300, easing: Easing.inOut(Easing.ease), useNativeDriver: USE_NATIVE }),
        Animated.timing(pulse, { toValue: 1, duration: 1300, easing: Easing.inOut(Easing.ease), useNativeDriver: USE_NATIVE }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, []);

  return <Animated.View style={[{ transform: [{ scale: pulse }] }, style]}>{children}</Animated.View>;
}

// 7) Live Red Emergency Dot (.topbar live dot)
export function LiveDot({ color = '#ff4d4f', size = 8 }) {
  const ringScale = useRef(new Animated.Value(1)).current;
  const ringOpacity = useRef(new Animated.Value(0.85)).current;

  useEffect(() => {
    const loop = Animated.loop(
      Animated.parallel([
        Animated.timing(ringScale, { toValue: 2.5, duration: 1400, easing: Easing.out(Easing.ease), useNativeDriver: USE_NATIVE }),
        Animated.timing(ringOpacity, { toValue: 0, duration: 1400, easing: Easing.out(Easing.ease), useNativeDriver: USE_NATIVE }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, []);

  return (
    <View style={{ width: size * 2, height: size * 2, alignItems: 'center', justifyContent: 'center' }}>
      <Animated.View
        style={{
          position: 'absolute',
          width: size,
          height: size,
          borderRadius: size,
          backgroundColor: color,
          opacity: ringOpacity,
          transform: [{ scale: ringScale }],
        }}
      />
      <View style={{ width: size, height: size, borderRadius: size, backgroundColor: color }} />
    </View>
  );
}

// 8) Animated Facility Icon Motion (bob, sway, alarm, tilt, scan, wob)
export function FacilityIconMotion({ icon, motion = 'bob' }) {
  const anim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const dur = motion === 'alarm' ? 700 : 1500;
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(anim, { toValue: 1, duration: dur, easing: Easing.inOut(Easing.ease), useNativeDriver: USE_NATIVE }),
        Animated.timing(anim, { toValue: 0, duration: dur, easing: Easing.inOut(Easing.ease), useNativeDriver: USE_NATIVE }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [motion]);

  let transform = [];
  if (motion === 'bob') {
    transform = [{ translateY: anim.interpolate({ inputRange: [0, 1], outputRange: [0, -6] }) }];
  } else if (motion === 'sway' || motion === 'wob') {
    transform = [{ rotate: anim.interpolate({ inputRange: [0, 1], outputRange: ['-7deg', '7deg'] }) }];
  } else if (motion === 'tilt') {
    transform = [{ rotate: anim.interpolate({ inputRange: [0, 1], outputRange: ['-10deg', '8deg'] }) }];
  } else if (motion === 'alarm') {
    transform = [{ scale: anim.interpolate({ inputRange: [0, 0.5, 1], outputRange: [1, 1.18, 1] }) }];
  } else if (motion === 'scan') {
    transform = [{ scale: anim.interpolate({ inputRange: [0, 1], outputRange: [1, 1.09] }) }];
  }

  return (
    <Animated.Text style={{ fontSize: 30, transform, textAlign: 'center' }}>
      {icon || '🏥'}
    </Animated.Text>
  );
}

// 9) Animated Driving Ambulance Strip for Hero Banner (mirrors .amb + .road)
export function AmbulanceStrip() {
  const { width } = useWindowDimensions();
  const trackWidth = Math.min(width, 1120);
  const tx = useRef(new Animated.Value(-90)).current;
  const flash = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const drive = Animated.loop(
      Animated.timing(tx, {
        toValue: trackWidth + 40,
        duration: 14000,
        easing: Easing.linear,
        useNativeDriver: USE_NATIVE,
      })
    );
    const siren = Animated.loop(
      Animated.sequence([
        Animated.timing(flash, { toValue: 1, duration: 350, useNativeDriver: USE_NATIVE }),
        Animated.timing(flash, { toValue: 0, duration: 350, useNativeDriver: USE_NATIVE }),
      ])
    );
    drive.start();
    siren.start();
    return () => { drive.stop(); siren.stop(); };
  }, [trackWidth]);

  return (
    <View style={{ height: 34, overflow: 'hidden', justifyContent: 'flex-end', marginTop: 10 }}>
      <Animated.View style={{ position: 'absolute', bottom: 4, transform: [{ translateX: tx }], flexDirection: 'row', alignItems: 'center' }}>
        <Animated.View
          style={{
            width: 7,
            height: 7,
            borderRadius: 4,
            backgroundColor: '#ff4d4f',
            marginRight: -6,
            marginBottom: 14,
            opacity: flash,
          }}
        />
        <Text style={{ fontSize: 22, transform: [{ scaleX: -1 }] }}>🚑</Text>
      </Animated.View>
      <View style={{ height: 2, backgroundColor: 'rgba(255,255,255,0.28)', borderStyle: 'dashed', borderWidth: 1, borderColor: 'rgba(255,255,255,0.35)' }} />
    </View>
  );
}

// 10) Animated ECG Accent Strip under Section Headers
export function EcgAccentBar({ color = BRAND.red }) {
  const shimmer = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const loop = Animated.loop(
      Animated.timing(shimmer, { toValue: 1, duration: 2800, easing: Easing.linear, useNativeDriver: USE_NATIVE })
    );
    loop.start();
    return () => loop.stop();
  }, []);

  const translateX = shimmer.interpolate({ inputRange: [0, 1], outputRange: [-120, 180] });

  return (
    <View style={{ height: 3, width: 140, borderRadius: 2, backgroundColor: 'rgba(14,106,140,0.18)', overflow: 'hidden', marginTop: 8 }}>
      <Animated.View style={{ width: 64, height: 3, borderRadius: 2, backgroundColor: color, transform: [{ translateX }] }} />
    </View>
  );
}

// 11) Spring Card Reveal for Digital e-ID Card
export function CardRevealView({ children, style }) {
  const opacity = useRef(new Animated.Value(0)).current;
  const scale = useRef(new Animated.Value(0.92)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(opacity, { toValue: 1, duration: 480, easing: EASE_OUT_EXPO, useNativeDriver: USE_NATIVE }),
      Animated.spring(scale, { toValue: 1, friction: 7, tension: 65, useNativeDriver: USE_NATIVE }),
    ]).start();
  }, []);

  return <Animated.View style={[{ opacity, transform: [{ scale }] }, style]}>{children}</Animated.View>;
}

// 12) Congratulations / Thanks Popup Modal (mirrors #thanks popup with confetti + progress bar)
export function ThanksPopupModal({ visible, title = 'Congratulations! 🎉', message, onClose, durationMs = 4500 }) {
  const pop = useRef(new Animated.Value(0.75)).current;
  const opacity = useRef(new Animated.Value(0)).current;
  const bar = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    if (!visible) return;
    pop.setValue(0.75);
    opacity.setValue(0);
    bar.setValue(1);

    Animated.parallel([
      Animated.timing(opacity, { toValue: 1, duration: 280, useNativeDriver: USE_NATIVE }),
      Animated.spring(pop, { toValue: 1, friction: 6, tension: 70, useNativeDriver: USE_NATIVE }),
      Animated.timing(bar, { toValue: 0, duration: durationMs, easing: Easing.linear, useNativeDriver: false }),
    ]).start();

    const t = setTimeout(() => { if (onClose) onClose(); }, durationMs);
    return () => clearTimeout(t);
  }, [visible]);

  return (
    <Modal visible={visible} transparent animationType="none" onRequestClose={onClose}>
      <Pressable onPress={onClose} style={s.modalBg}>
        <Animated.View style={[s.tbox, { opacity, transform: [{ scale: pop }] }]}>
          <HeartbeatView>
            <Text style={{ fontSize: 44, marginBottom: 8 }}>❤️</Text>
          </HeartbeatView>
          <Text style={s.tTitle}>{title}</Text>
          <Text style={s.tMsg}>
            {message || 'You have preserved your health with Lifeline Hospital, Akola.'}
          </Text>
          <Text style={s.tHint}>Tap anywhere to continue</Text>
          <View style={s.tBarTrack}>
            <Animated.View
              style={[
                s.tBarFill,
                {
                  width: bar.interpolate({ inputRange: [0, 1], outputRange: ['0%', '100%'] }),
                },
              ]}
            />
          </View>
        </Animated.View>
      </Pressable>
    </Modal>
  );
}

const s = StyleSheet.create({
  modalBg: {
    flex: 1,
    backgroundColor: 'rgba(11, 61, 87, 0.68)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
  },
  tbox: {
    width: '100%',
    maxWidth: 440,
    backgroundColor: '#ffffff',
    borderRadius: 22,
    padding: 28,
    alignItems: 'center',
    overflow: 'hidden',
    elevation: 10,
    shadowColor: '#000',
    shadowOpacity: 0.35,
    shadowRadius: 24,
  },
  tTitle: { fontSize: 24, fontWeight: '900', color: BRAND.navy, marginBottom: 8, textAlign: 'center' },
  tMsg: { fontSize: 15, color: '#14303f', textAlign: 'center', lineHeight: 22 },
  tHint: { fontSize: 12, color: '#5a7382', marginTop: 14 },
  tBarTrack: { position: 'absolute', left: 0, right: 0, bottom: 0, height: 5, backgroundColor: '#e8f4fa' },
  tBarFill: { height: 5, backgroundColor: BRAND.red },
});
