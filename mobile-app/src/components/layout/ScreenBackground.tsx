// Full-screen backdrop with the soft radial glows used in the Figma file.
// Glow positions are given as fractions of the 402 × 874 design frame.
import { StyleSheet, View } from 'react-native';
import Svg, { Defs, RadialGradient, Rect, Stop } from 'react-native-svg';

const FRAME_W = 402;
const FRAME_H = 874;

type Glow = {
  /** Centre, as a fraction of the frame width / height. */
  x: number;
  y: number;
  /** Radius in design pixels where the glow fades to nothing. */
  radius: number;
  color: string;
  opacity: number;
};

type Preset = { base: string; glows: Glow[] };

const presets = {
  /** Splash: pink glow upper-right, lavender glow lower-left. */
  splash: {
    base: '#FFFAFF',
    glows: [
      { x: 0.76, y: 0.42, radius: 195, color: '#FADBEE', opacity: 0.7 },
      { x: 0.28, y: 0.65, radius: 230, color: '#E8DCFF', opacity: 0.72 },
    ],
  },
  /** PIN / lock: faint pink glow in the top-right corner. */
  lock: {
    base: '#FFFCFF',
    glows: [{ x: 0.85, y: 0.14, radius: 250, color: '#FBE6F2', opacity: 0.55 }],
  },
  /** Plain app screens. */
  plain: { base: '#FFFCFF', glows: [] },
} satisfies Record<string, Preset>;

export type ScreenBackgroundVariant = keyof typeof presets;

export function ScreenBackground({ variant = 'plain' }: { variant?: ScreenBackgroundVariant }) {
  const { base, glows } = presets[variant] as Preset;

  return (
    <View style={[StyleSheet.absoluteFill, { backgroundColor: base }]} pointerEvents="none">
      {glows.length > 0 && (
        <Svg
          width="100%"
          height="100%"
          viewBox={`0 0 ${FRAME_W} ${FRAME_H}`}
          preserveAspectRatio="xMidYMid slice"
        >
          <Defs>
            {glows.map((g, i) => (
              <RadialGradient
                key={i}
                id={`glow${i}`}
                cx={g.x * FRAME_W}
                cy={g.y * FRAME_H}
                r={g.radius}
                gradientUnits="userSpaceOnUse"
              >
                <Stop offset="0" stopColor={g.color} stopOpacity={g.opacity} />
                <Stop offset="1" stopColor={g.color} stopOpacity={0} />
              </RadialGradient>
            ))}
          </Defs>
          {glows.map((_, i) => (
            <Rect key={i} x="0" y="0" width={FRAME_W} height={FRAME_H} fill={`url(#glow${i})`} />
          ))}
        </Svg>
      )}
    </View>
  );
}
