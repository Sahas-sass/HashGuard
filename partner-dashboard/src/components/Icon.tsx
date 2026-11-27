// Icon: draws a Figma-exported SVG as a CSS mask, so one file can be shown
// in any colour (e.g. grey in the sidebar, purple when active).
import type { CSSProperties } from 'react';

const files = import.meta.glob('../assets/icons/*.svg', { eager: true, query: '?url', import: 'default' });

const urls: Record<string, string> = {};
for (const [path, url] of Object.entries(files)) {
  const name = path.split('/').pop()!.replace('.svg', '');
  urls[name] = url as string;
}

export type IconName = string;

type IconProps = {
  name: IconName;
  size?: number;
  color?: string;
  className?: string;
  /** Accessible label; omit for decorative icons. */
  label?: string;
};

export function Icon({ name, size = 18, color = 'currentColor', className, label }: IconProps) {
  const url = urls[name];
  if (!url && import.meta.env.DEV) console.warn(`Unknown icon: ${name}`);
  const style: CSSProperties = {
    display: 'inline-block',
    flex: 'none',
    width: size,
    height: size,
    backgroundColor: color,
    mask: `url("${url}") center / contain no-repeat`,
    WebkitMask: `url("${url}") center / contain no-repeat`,
  };
  return label ? (
    <span role="img" aria-label={label} className={className} style={style} />
  ) : (
    <span aria-hidden="true" className={className} style={style} />
  );
}
