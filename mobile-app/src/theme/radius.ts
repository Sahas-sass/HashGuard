// Corner radii from the Figma file.

export const radius = {
  none: 0,
  xs: 8,
  tile: 10, // icon tiles, small badges, tab icon
  sm: 11, // list-row icon tiles
  md: 12, // white icon tile on call-outs
  group: 15, // grouped settings rows
  input: 16,
  card: 17, // action cards
  list: 18, // list cards, call-out cards
  nav: 21, // floating bottom nav
  hero: 22, // hero card
  sheet: 24, // PIN card / large panels
  pill: 999, // buttons, toggles, chips
} as const;

export type RadiusName = keyof typeof radius;
