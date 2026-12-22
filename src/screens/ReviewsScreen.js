import React, { useEffect, useState } from 'react';
import { FlatList, Text, View } from 'react-native';
import { Card } from '../components';
import { StaggerCard, FadeInView } from '../animations';
import { useResponsive } from '../responsive';
import { useTheme, BRAND } from '../theme';
import { getReviews } from '../api';

// Anonymous Google reviews (filtered to more than 7 words)
const DEFAULT_REVIEWS = {
  rating: 5.0,
  total: 20,
  reviews: [
    { rating: 5, text: 'It is the best hospital in Sll parameter. I firmly recommend.', when: 'a year ago' },
    { rating: 5, text: 'It is the best hospital in. Akola in all respects.', when: '2 years ago' },
    { rating: 5, text: 'यह अस्पताल अच्छा है डॉक्टर स्टाफ भी अच्छे है | साफ सफाई का विशेष ध्यान रखते है, मरीज की अच्छी देखभाल करते है हमें यहां अच्छा लगा धन्यवाद', when: '2 years ago' },
    { rating: 5, text: 'It is the best hospital in Akola in all respects.', when: '2 years ago' },
    { rating: 5, text: 'It is the best hospital in akola in all respects', when: '3 years ago' },
    { rating: 5, text: 'It is the best hospital in akola which provides medical sevices at affordable rates by expert doctors and other staffs.', when: '3 years ago' },
    { rating: 5, text: 'Best Hospital in Akola having excellent doctor sevices in affordable rate within the reach of common man.', when: '3 years ago' },
    { rating: 5, text: 'It is the best hospital in Akola by all parameters.', when: '3 years ago' },
    { rating: 5, text: 'Best hospital,best staff. Experienced highly qualified doctor,affordable and within the reach of common man', when: '3 years ago' },
    { rating: 5, text: 'Best hI doospital in akola in all respect I do recommend to all of you.', when: '3 years ago' },
    { rating: 5, text: 'Best hospital in Akola with all facilities at affordable rates.with excellent doctors', when: '3 years ago' },
    { rating: 5, text: 'It is the best hospital in all parameters in Akola.', when: '3 years ago' },
    { rating: 5, text: 'Itis the best and excellent hospital in all in all parameters.', when: '3 years ago' },
    { rating: 5, text: 'It is the best hospital in Akola in all respects.', when: '3 years ago' },
    { rating: 5, text: 'It is the best hospital in all respects in Akola.', when: '3 years ago' },
  ],
};

function filterReviews(list) {
  return (list || [])
    .filter((r) => {
      const words = String(r.text || '').trim().split(/\s+/).filter(Boolean);
      return words.length > 7;
    })
    .map(({ rating, text, when }) => ({ rating: rating || 5, text, when }));
}

export default function ReviewsScreen() {
  const { colors } = useTheme();
  const { twoCols, pad } = useResponsive();
  const [data, setData] = useState(DEFAULT_REVIEWS);

  useEffect(() => {
    getReviews()
      .then((res) => {
        const filtered = filterReviews(res?.reviews);
        if (filtered.length > 0) {
          setData({ rating: res.rating || 5.0, total: res.total || filtered.length, reviews: filtered });
        }
      })
      .catch(() => {});
  }, []);

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg, alignItems: 'center' }}>
      <FlatList
        key={`rev-${twoCols}`}
        numColumns={twoCols}
        style={{ width: '100%', maxWidth: 1040 }}
        contentContainerStyle={{ padding: pad }}
        columnWrapperStyle={twoCols > 1 ? { gap: 12 } : undefined}
        data={data.reviews}
        keyExtractor={(r, i) => String(i)}
        ListHeaderComponent={
          <FadeInView>
            <Card accentColor={BRAND.red} style={{ marginBottom: 14, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
              <View>
                <Text style={{ fontSize: 30, fontWeight: '900', color: colors.text }}>{Number(data.rating).toFixed(1)} ★</Text>
                <Text style={{ color: colors.muted }}>{data.total} Google reviews</Text>
              </View>
              <Text style={{ color: BRAND.red, fontWeight: '800' }}>Verified Patients</Text>
            </Card>
          </FadeInView>
        }
        renderItem={({ item, index }) => (
          <View style={{ flex: 1 }}>
            <StaggerCard index={index}>
              <Card>
                <Text style={{ fontWeight: '800', color: BRAND.red, fontSize: 15 }}>
                  {'★'.repeat(Math.round(item.rating || 5))}
                </Text>
                <Text style={{ color: colors.text, fontWeight: '600', fontSize: 15.5, marginTop: 6, lineHeight: 22 }}>
                  “{item.text}”
                </Text>
                <Text style={{ color: colors.muted, fontSize: 12, marginTop: 8 }}>{item.when}</Text>
              </Card>
            </StaggerCard>
          </View>
        )}
      />
    </View>
  );
}
