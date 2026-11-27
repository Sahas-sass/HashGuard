// BrandMark: the round gradient "H" logo with the HashGuard wordmark,
// used in screen headers.
import { StyleSheet, Text, View } from 'react-native';

import { colors, fontFamilyFor, gradients, logoFontFamily } from '@/theme';
import { GradientView } from './GradientView';

type BrandMarkProps = {
  /** Diameter of the round logo. */
  size?: number;
  showWordmark?: boolean;
};

export function BrandMark({ size = 36, showWordmark = true }: BrandMarkProps) {
  return (
    <View style={styles.row} accessible accessibilityLabel="HashGuard">
      <GradientView
        colors={gradients.logo.colors}
        angle={gradients.logo.angle}
        style={[styles.logo, { width: size, height: size, borderRadius: size / 2 }]}
      >
        <Text style={[styles.letter, { fontSize: size * 0.6 }]}>H</Text>
      </GradientView>
      {showWordmark && <Text style={styles.wordmark}>HashGuard</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  logo: { alignItems: 'center', justifyContent: 'center' },
  letter: {
    fontFamily: logoFontFamily,
    fontStyle: 'italic',
    color: colors.logoLetter,
  },
  wordmark: {
    fontFamily: fontFamilyFor('en', 'extrabold'),
    fontSize: 18,
    lineHeight: 24,
    color: colors.textHeading,
  },
});
