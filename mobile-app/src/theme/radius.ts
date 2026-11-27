// Corner radii: large cards, medium inputs, pill buttons.

export const radius = {
  none: 0,
  sm: 8,
  md: 12,
  input: 16,
  card: 22,
  hero: 28,
  pill: 999,
} as const;

export type RadiusName = keyof typeof radius;
