// Shared UI pieces used across the partner portal pages.
import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { Link } from 'react-router-dom';

import { Icon } from './Icon';
import './ui.css';

/* ---------- Page intro ---------- */

type PageIntroProps = {
  eyebrow: string;
  title: string;
  description: string;
  actions?: ReactNode;
};

export function PageIntro({ eyebrow, title, description, actions }: PageIntroProps) {
  return (
    <div className="page-intro">
      <div>
        <p className="eyebrow">{eyebrow}</p>
        <h1 className="page-title">{title}</h1>
        <p className="page-desc">{description}</p>
      </div>
      {actions ? <div className="page-intro__actions">{actions}</div> : null}
    </div>
  );
}

/* ---------- Card ---------- */

export function Card({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <section className={`card ${className}`}>{children}</section>;
}

export function CardHeader({ title, subtitle, actions }: { title: string; subtitle?: string; actions?: ReactNode }) {
  return (
    <div className="card-header">
      <div>
        <h2 className="card-title">{title}</h2>
        {subtitle ? <p className="card-subtitle">{subtitle}</p> : null}
      </div>
      {actions ? <div className="card-header__actions">{actions}</div> : null}
    </div>
  );
}

/* ---------- Badge ---------- */

export type BadgeTone = 'success' | 'danger' | 'warning' | 'info' | 'brand' | 'neutral';

export function Badge({ tone = 'brand', children, icon }: { tone?: BadgeTone; children: ReactNode; icon?: string }) {
  return (
    <span className={`badge badge--${tone}`}>
      {icon ? <Icon name={icon} size={13} /> : null}
      {children}
    </span>
  );
}

/* ---------- Buttons ---------- */

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: 'primary' | 'outline' | 'ghost';
  icon?: string;
  iconRight?: string;
};

export function Button({ variant = 'primary', icon, iconRight, children, className = '', ...rest }: ButtonProps) {
  return (
    <button type="button" {...rest} className={`btn btn--${variant} ${className}`}>
      {icon ? <Icon name={icon} /> : null}
      {children}
      {iconRight ? <Icon name={iconRight} /> : null}
    </button>
  );
}

export function TextLink({ to, children }: { to: string; children: ReactNode }) {
  return (
    <Link to={to} className="text-link">
      {children}
      <Icon name="arrow-right" size={16} />
    </Link>
  );
}

/* ---------- Stats ---------- */

export function StatCard({ icon, value, label }: { icon: string; value: ReactNode; label: string }) {
  return (
    <div className="stat card">
      <span className="icon-tile">
        <Icon name={icon} color="var(--primary)" />
      </span>
      <div>
        <p className="stat__value">{value}</p>
        <p className="stat__label">{label}</p>
      </div>
    </div>
  );
}

/* ---------- Toolbar controls ---------- */

export function SearchField({ placeholder, value, onChange }: { placeholder: string; value?: string; onChange?: (v: string) => void }) {
  return (
    <label className="search-field">
      <Icon name="search" color="var(--text-subtle)" />
      <span className="visually-hidden">{placeholder}</span>
      <input type="search" placeholder={placeholder} value={value} onChange={(e) => onChange?.(e.target.value)} />
    </label>
  );
}

export function FilterButton({ label = 'Filter' }: { label?: string }) {
  return (
    <button type="button" className="filter-btn">
      <Icon name="filter" color="var(--text-body)" />
      {label}
      <Icon name="chevron-right-sm" size={13} color="var(--text-subtle)" />
    </button>
  );
}

/* ---------- Table ---------- */

export type Column<T> = {
  header: string;
  cell: (row: T) => ReactNode;
  strong?: boolean;
};

type DataTableProps<T> = {
  columns: Column<T>[];
  rows: T[];
  rowKey: (row: T) => string;
  caption: string;
  /** Adds a trailing chevron column. */
  chevron?: boolean;
};

export function DataTable<T>({ columns, rows, rowKey, caption, chevron }: DataTableProps<T>) {
  return (
    <div className="table-wrap">
      <table className="table">
        <caption className="visually-hidden">{caption}</caption>
        <thead>
          <tr>
            {columns.map((c) => (
              <th key={c.header} scope="col">
                {c.header}
              </th>
            ))}
            {chevron ? (
              <th scope="col">
                <span className="visually-hidden">Open</span>
              </th>
            ) : null}
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={rowKey(r)}>
              {columns.map((c) => (
                <td key={c.header} className={c.strong ? 'is-strong' : undefined}>
                  {c.cell(r)}
                </td>
              ))}
              {chevron ? (
                <td className="table__chevron">
                  <Icon name="chevron-right" color="var(--text-subtle)" />
                </td>
              ) : null}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/* ---------- Privacy strip ---------- */

export function PrivacyStrip({ children }: { children: ReactNode }) {
  return (
    <p className="privacy-strip">
      <Icon name="strip-shield" color="var(--privacy-ink)" />
      <span>
        <strong>Privacy protected.</strong> {children}
      </span>
    </p>
  );
}
