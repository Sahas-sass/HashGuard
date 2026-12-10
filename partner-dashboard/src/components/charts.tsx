// Data-driven SVG charts for the partner portal.
// Series colours were checked with the dataviz palette validator (light
// surface): line series and the donut palette both pass all checks.
import { useEffect, useId, useMemo, useRef, useState, type PointerEvent } from 'react';

import './charts.css';

/** Line series: purple, blue, green (validated; Figma blue/green were too close). */
export const lineColors = ['#7054C8', '#2B8DC4', '#3E9A5F'] as const;
/** Category slices in fixed order; the last slot is the neutral "Other". */
export const categoryColors = ['#7054C8', '#B8731C', '#2B8DC4', '#D2558F', '#9F7FE0', '#A7A3B5'] as const;

/* ---------- helpers ---------- */

type Pt = [number, number];

/** Smooth path through points (Catmull–Rom converted to cubic Béziers). */
function smoothPath(pts: Pt[]): string {
  if (pts.length < 2) return '';
  let d = `M${pts[0][0]},${pts[0][1]}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i - 1] ?? pts[i];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const p3 = pts[i + 2] ?? p2;
    const c1: Pt = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2: Pt = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += ` C${c1[0]},${c1[1]} ${c2[0]},${c2[1]} ${p2[0]},${p2[1]}`;
  }
  return d;
}

/** Shown in place of a count that is hidden for privacy. */
export const HIDDEN = '<5';
const HIDDEN_LONG = 'fewer than 5 (hidden)';

/** Splits points at hidden values, so a line has a gap instead of a false dip. */
function segments(values: (number | null)[], at: (v: number, i: number) => Pt): Pt[][] {
  const out: Pt[][] = [];
  let run: Pt[] = [];
  values.forEach((v, i) => {
    if (v === null) {
      if (run.length) out.push(run);
      run = [];
    } else run.push(at(v, i));
  });
  if (run.length) out.push(run);
  return out;
}

/** A path for a run; a single point becomes a short dash so it stays visible. */
function runPath(run: Pt[]): string {
  if (run.length === 1) return `M${run[0][0] - 3},${run[0][1]} L${run[0][0] + 3},${run[0][1]}`;
  return smoothPath(run);
}

/* ---------- Legend ---------- */

export function Legend({ items }: { items: { label: string; color: string }[] }) {
  return (
    <ul className="legend">
      {items.map((i) => (
        <li key={i.label}>
          <span className="legend__swatch" style={{ background: i.color }} />
          {i.label}
        </li>
      ))}
    </ul>
  );
}

/* ---------- Line chart ---------- */

/** `null` values are hidden for privacy and drawn as gaps. */
export type Series = { name: string; values: (number | null)[] };

type LineChartProps = {
  labels: string[];
  series: Series[];
  /** Axis tick labels shown along the bottom (a subset of labels). */
  ticks?: string[];
  max?: number;
  height?: number;
  unit?: string;
  /** Soft area fill under the first series. */
  area?: boolean;
  /** Series colours; defaults to the validated line palette. */
  colors?: readonly string[];
  ariaLabel: string;
};

const PAD = { top: 12, right: 16, bottom: 28, left: 32 };

/** Width of an element, kept in sync with resizes (so SVG text stays 1:1). */
function useWidth<T extends HTMLElement>(fallback: number) {
  const ref = useRef<T>(null);
  const [width, setWidth] = useState(fallback);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) => setWidth(Math.max(240, Math.round(entry.contentRect.width))));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return [ref, width] as const;
}

export function LineChart({ labels, series, ticks, max, height = 240, unit = 'reports', area, colors = lineColors, ariaLabel }: LineChartProps) {
  const gradId = `area${useId().replace(/[^a-z0-9]/gi, '')}`;
  const svgRef = useRef<SVGSVGElement>(null);
  const [wrapRef, W] = useWidth<HTMLDivElement>(600);
  const [hover, setHover] = useState<number | null>(null);

  const visible = series.flatMap((s) => s.values).filter((v): v is number => v !== null);
  // Round the top up to a multiple of 20, so quarter gridlines land on whole numbers.
  const top = max ?? Math.max(20, Math.ceil(Math.max(0, ...visible) / 20) * 20);
  const innerW = W - PAD.left - PAD.right;
  const innerH = height - PAD.top - PAD.bottom;
  const x = (i: number) => PAD.left + (labels.length === 1 ? 0 : (i / (labels.length - 1)) * innerW);
  const y = (v: number) => PAD.top + innerH - (v / top) * innerH;
  const gridValues = [0, 0.25, 0.5, 0.75, 1].map((f) => Math.round(top * f));

  const runs = useMemo(
    () => series.map((s) => segments(s.values, (v, i) => [x(i), y(v)])),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [series, labels.length, top, height, W],
  );

  const onMove = (e: PointerEvent<SVGSVGElement>) => {
    const box = svgRef.current?.getBoundingClientRect();
    if (!box) return;
    const px = ((e.clientX - box.left) / box.width) * W;
    const i = Math.round(((px - PAD.left) / innerW) * (labels.length - 1));
    setHover(Math.max(0, Math.min(labels.length - 1, i)));
  };

  const tickIdx = (ticks ?? []).map((t) => labels.indexOf(t)).filter((i) => i >= 0);

  return (
    <div className="chart" ref={wrapRef}>
      <svg
        ref={svgRef}
        viewBox={`0 0 ${W} ${height}`}
        className="chart__svg"
        role="img"
        aria-label={ariaLabel}
        onPointerMove={onMove}
        onPointerLeave={() => setHover(null)}
      >
        <defs>
          <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={colors[0]} stopOpacity="0.16" />
            <stop offset="1" stopColor={colors[0]} stopOpacity="0" />
          </linearGradient>
        </defs>

        {gridValues.map((v) => (
          <g key={v}>
            <line x1={PAD.left} x2={W - PAD.right} y1={y(v)} y2={y(v)} className="chart__grid" />
            <text x={PAD.left - 8} y={y(v)} className="chart__axis" textAnchor="end" dominantBaseline="middle">
              {v}
            </text>
          </g>
        ))}
        {tickIdx.map((i, n) => (
          <text
            key={i}
            x={x(i)}
            y={height - 8}
            className="chart__axis"
            textAnchor={n === 0 && i === 0 ? 'start' : i === labels.length - 1 ? 'end' : 'middle'}
          >
            {labels[i]}
          </text>
        ))}

        {area
          ? (runs[0] ?? []).filter((run) => run.length > 1).map((run) => (
              <path
                key={run[0][0]}
                d={`${smoothPath(run)} L${run[run.length - 1][0]},${y(0)} L${run[0][0]},${y(0)} Z`}
                fill={`url(#${gradId})`}
              />
            ))
          : null}
        {runs.map((list, si) =>
          list.map((run) => (
            <path key={`${series[si].name}-${run[0][0]}`} d={runPath(run)} fill="none" stroke={colors[si]} strokeWidth="2" strokeLinecap="round" />
          )),
        )}

        {hover !== null ? (
          <g>
            <line x1={x(hover)} x2={x(hover)} y1={PAD.top} y2={PAD.top + innerH} className="chart__crosshair" />
            {series.map((s, si) => {
              const v = s.values[hover];
              return v === null ? null : (
              <circle
                key={s.name}
                cx={x(hover)}
                cy={y(v)}
                r="5"
                fill={colors[si]}
                stroke="#fff"
                strokeWidth="2"
              />
              );
            })}
          </g>
        ) : null}
        {/* invisible hit area so the crosshair tracks across the whole plot */}
        <rect x={PAD.left} y={PAD.top} width={innerW} height={innerH} fill="transparent" />
      </svg>

      {hover !== null ? (
        <div
          className="chart__tooltip"
          style={{ left: `${(x(hover) / W) * 100}%`, transform: `translateX(${hover > labels.length / 2 ? '-105%' : '5%'})` }}
          role="status"
        >
          <p className="chart__tooltip-title">{labels[hover]}</p>
          {series.map((s, si) => (
            <p key={s.name} className="chart__tooltip-row">
              <span className="legend__swatch" style={{ background: colors[si] }} />
              {s.name}
              <strong>{s.values[hover] === null ? HIDDEN_LONG : `${s.values[hover]} ${unit}`.trim()}</strong>
            </p>
          ))}
        </div>
      ) : null}

      <table className="visually-hidden">
        <caption>{ariaLabel}</caption>
        <thead>
          <tr>
            <th scope="col">Period</th>
            {series.map((s) => (
              <th key={s.name} scope="col">
                {s.name}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {labels.map((l, i) => (
            <tr key={l}>
              <th scope="row">{l}</th>
              {series.map((s) => (
                <td key={s.name}>{s.values[i] ?? HIDDEN_LONG}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/* ---------- Donut ---------- */

type Slice = { label: string; value: number | null };

/** Hidden slices get no arc and show "<5" in the legend; `total` is the full count when known. */
export function DonutChart({ slices, total: knownTotal, totalLabel = 'Total reports' }: { slices: Slice[]; total?: number | null; totalLabel?: string }) {
  const [active, setActive] = useState<number | null>(null);
  const drawn = slices.reduce((a, s) => a + (s.value ?? 0), 0);
  const total = knownTotal ?? drawn;
  const R = 70;
  const r = 44;
  const C = 2 * Math.PI * ((R + r) / 2);
  const stroke = R - r;
  const gap = 2; // surface gap between segments, in px of arc length

  let offset = 0;
  const arcs = slices.map((s, i) => {
    const len = drawn ? ((s.value ?? 0) / drawn) * C : 0;
    const arc = { i, len: Math.max(len - gap, 0.5), offset };
    offset += len;
    return arc;
  });

  const shown = active !== null ? slices[active] : null;

  return (
    <div className="donut">
      <div className="donut__figure">
        <svg viewBox="0 0 160 160" className="donut__svg" role="img" aria-label={`${totalLabel}: ${total}`}>
          <g transform="rotate(-90 80 80)">
            {arcs.filter((a) => a.len > 0).map((a) => (
              <circle
                key={a.i}
                cx="80"
                cy="80"
                r={(R + r) / 2}
                fill="none"
                stroke={categoryColors[a.i]}
                strokeWidth={active === a.i ? stroke + 4 : stroke}
                strokeDasharray={`${a.len} ${C - a.len}`}
                strokeDashoffset={-a.offset}
                onPointerEnter={() => setActive(a.i)}
                onPointerLeave={() => setActive(null)}
                className="donut__arc"
              />
            ))}
          </g>
        </svg>
        <div className="donut__center" aria-hidden="true">
          <strong>{shown ? (shown.value ?? HIDDEN) : total}</strong>
          <span>{shown ? shown.label : totalLabel}</span>
        </div>
      </div>

      <ul className="donut__legend">
        {slices.map((s, i) => (
          <li
            key={s.label}
            className={active === i ? 'is-active' : undefined}
            onPointerEnter={() => setActive(i)}
            onPointerLeave={() => setActive(null)}
          >
            <span className="legend__swatch" style={{ background: categoryColors[i] }} />
            <span className="donut__name">{s.label}</span>
            <strong>{s.value ?? HIDDEN}</strong>
            <span className="donut__pct">{s.value === null || !total ? '' : `${Math.round((s.value / total) * 100)}%`}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

/* ---------- Horizontal bars ---------- */

export function BarList({ rows, max }: { rows: { label: string; value: number | null; pct?: number | null }[]; max?: number }) {
  const top = max ?? Math.max(1, ...rows.map((r) => r.value ?? 0));
  return (
    <ul className="barlist">
      {rows.map((r) => (
        <li key={r.label} title={`${r.label}: ${r.value ?? HIDDEN_LONG}`}>
          <span className="barlist__label">{r.label}</span>
          <span className="barlist__track">
            <span className="barlist__fill" style={{ width: `${((r.value ?? 0) / top) * 100}%` }} />
          </span>
          <strong className="barlist__value">{r.value ?? HIDDEN}</strong>
          {r.pct !== undefined ? <span className="barlist__pct">{r.pct === null ? '' : `${r.pct}%`}</span> : null}
        </li>
      ))}
    </ul>
  );
}

/* ---------- Sparkline ---------- */

export function Sparkline({ values, color = lineColors[0] }: { values: number[]; color?: string }) {
  const w = 72;
  const h = 26;
  const min = Math.min(...values);
  const span = Math.max(...values) - min || 1;
  if (values.length < 2) return null;
  const pts = values.map((v, i) => [(i / (values.length - 1)) * w, h - 2 - ((v - min) / span) * (h - 4)] as Pt);
  return (
    <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} aria-hidden="true" className="sparkline">
      <path d={smoothPath(pts)} fill="none" stroke={color} strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}
