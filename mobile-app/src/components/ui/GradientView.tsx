// GradientView: a View with a linear-gradient background. Angles use the
// CSS convention (0deg = to top, 90deg = to right), matching the Figma file.
import { useId, type ReactNode } from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';

type GradientViewProps = {
  colors: readonly string[];
  angle?: number;
  style?: StyleProp<ViewStyle>;
  children?: ReactNode;
};

export function GradientView({ colors, angle = 180, style, children }: GradientViewProps) {
  const id = `g${useId().replace(/[^a-zA-Z0-9]/g, '')}`;
  const rad = (angle * Math.PI) / 180;
  const dx = Math.sin(rad) / 2;
  const dy = Math.cos(rad) / 2;

  return (
    <View style={[styles.clip, style]}>
      <Svg style={styles.fill} width="100%" height="100%" pointerEvents="none">
        <Defs>
          <LinearGradient id={id} x1={0.5 - dx} y1={0.5 + dy} x2={0.5 + dx} y2={0.5 - dy}>
            {colors.map((c, i) => (
              <Stop key={i} offset={colors.length === 1 ? 0 : i / (colors.length - 1)} stopColor={c} />
            ))}
          </LinearGradient>
        </Defs>
        <Rect x="0" y="0" width="100%" height="100%" fill={`url(#${id})`} />
      </Svg>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  // zIndex 0 makes this a stacking context so the gradient (zIndex -1)
  // stays behind every child, including bare SVG icons on web.
  clip: { overflow: 'hidden', zIndex: 0 },
  fill: { position: 'absolute', top: 0, right: 0, bottom: 0, left: 0, zIndex: -1 },
});
