// Schematic tile map of Sri Lanka's nine provinces, shaded by aggregate
// report level. Province-level only: no districts, pins or places.
import './province-map.css';

export type Level = 'Higher' | 'Moderate' | 'Lower' | 'Hidden';

/** Grid area and short label for each province, laid out roughly as on a map. */
const layout: Record<string, { area: string; short: string }> = {
  'Northern Province': { area: 'n', short: 'Northern' },
  'North Western Province': { area: 'nw', short: 'North Western' },
  'North Central Province': { area: 'nc', short: 'North Central' },
  'Eastern Province': { area: 'e', short: 'Eastern' },
  'Western Province': { area: 'w', short: 'Western' },
  'Central Province': { area: 'c', short: 'Central' },
  'Sabaragamuwa Province': { area: 'sb', short: 'Sabara­gamuwa' },
  'Uva Province': { area: 'u', short: 'Uva' },
  'Southern Province': { area: 's', short: 'Southern' },
};

export const levelLegend = [
  { label: 'Lower', color: '#dcd1f5' },
  { label: 'Moderate', color: '#ad98de' },
  { label: 'Higher', color: '#7054c8' },
  { label: 'Hidden (fewer than 5)', color: '#eceaf0' },
];

type Props = {
  regions: { name: string; level: Level | string }[];
  selected?: string;
  onSelect?: (name: string) => void;
  compact?: boolean;
};

export function ProvinceMap({ regions, selected, onSelect, compact }: Props) {
  return (
    <div className={`pmap${compact ? ' pmap--compact' : ''}`} role={onSelect ? 'group' : 'img'} aria-label="Provinces of Sri Lanka shaded by aggregate report level">
      {regions.map((r) => {
        const place = layout[r.name];
        if (!place) return null;
        const className = `pmap__tile pmap__tile--${r.level.toLowerCase()}${selected === r.name ? ' is-selected' : ''}`;
        const label = `${r.name}: ${r.level === 'Hidden' ? 'hidden, fewer than 5 reports' : `${r.level.toLowerCase()} activity`}`;
        return onSelect ? (
          <button
            key={r.name}
            type="button"
            className={className}
            style={{ gridArea: place.area }}
            aria-pressed={selected === r.name}
            aria-label={label}
            title={label}
            onClick={() => onSelect(r.name)}
          >
            {compact ? null : place.short}
          </button>
        ) : (
          <span key={r.name} className={className} style={{ gridArea: place.area }} title={label}>
            {compact ? null : place.short}
          </span>
        );
      })}
    </div>
  );
}
