import React from 'react';
import { useWindowDimensions, View, ScrollView, StyleSheet } from 'react-native';
import { useTheme } from './theme';

export function useResponsive() {
  const { width, height } = useWindowDimensions();
  const isDesktop = width >= 960;
  const isTablet = width >= 640 && width < 960;
  const isMobile = width < 640;

  return {
    width,
    height,
    isDesktop,
    isTablet,
    isMobile,
    isWide: width >= 768,
    gridCols: isDesktop ? 3 : isTablet ? 2 : 1,
    twoCols: width >= 768 ? 2 : 1,
    pad: isDesktop ? 28 : isTablet ? 22 : 16,
  };
}

/**
 * Centers page content with a responsive maxWidth on desktop/tablet
 * while staying full-width on mobile.
 */
export function PageScroll({ children, maxWidth = 1120, contentStyle, ...props }) {
  const { colors } = useTheme();
  const { pad } = useResponsive();
  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: colors.bg }}
      contentContainerStyle={[{ alignItems: 'center', padding: pad }, contentStyle]}
      {...props}
    >
      <View style={[s.inner, { maxWidth }]}>{children}</View>
    </ScrollView>
  );
}

/**
 * Responsive 2-column row that stacks vertically on mobile and sits side-by-side on desktop/tablet.
 */
export function ResponsiveRow({ children, breakpoint = 768, gap = 14, style }) {
  const { width } = useResponsive();
  const horizontal = width >= breakpoint;
  return (
    <View style={[{ flexDirection: horizontal ? 'row' : 'column', gap, alignItems: horizontal ? 'flex-start' : 'stretch' }, style]}>
      {children}
    </View>
  );
}

const s = StyleSheet.create({
  inner: {
    width: '100%',
    alignSelf: 'center',
  },
});
