// Top-bar search: jump to a page, a help article, or search cases by
// reference ID. Ctrl+K / ⌘K focuses it.
import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';

import { useAuth } from '../../auth';
import { topics } from '../../help';
import { navGroups } from '../../nav';
import { Icon } from '../Icon';

type Result = { key: string; icon: string; label: string; hint: string; go: () => void };

const extraPages = [
  { label: 'User Profile', path: '/profile', icon: 'user', words: 'password sessions account language' },
  { label: 'Organization Settings', path: '/settings', icon: 'nav-settings', words: 'preferences notifications policy period region' },
];

export function PortalSearch() {
  const navigate = useNavigate();
  const { can } = useAuth();
  const input = useRef<HTMLInputElement>(null);
  const [q, setQ] = useState('');
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        input.current?.focus();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const results = useMemo<Result[]>(() => {
    const text = q.trim().toLowerCase();
    if (!text) return [];
    const go = (path: string, state?: unknown) => () => navigate(path, state ? { state } : undefined);

    const pages = [
      ...navGroups.flatMap((g) => g.items.filter((i) => !i.permission || can(i.permission)).map((i) => ({ ...i, words: g.label }))),
      ...extraPages,
    ]
      .filter((p) => `${p.label} ${p.words}`.toLowerCase().includes(text))
      .slice(0, 5)
      .map((p) => ({ key: p.path, icon: p.icon, label: p.label, hint: 'Page', go: go(p.path) }));

    const articles = topics
      .flatMap((t) => t.articles.map((a) => ({ ...a, topic: t.title })))
      .filter((a) => `${a.title} ${a.body.join(' ')}`.toLowerCase().includes(text))
      .slice(0, 3)
      .map((a) => ({ key: `help-${a.title}`, icon: 'help-circle', label: a.title, hint: `Help · ${a.topic}`, go: go('/help', { q: q.trim() }) }));

    const cases = can('reports.view')
      ? [{ key: 'cases', icon: 'doc', label: `Search cases for “${q.trim()}”`, hint: 'Reports & Cases', go: go(`/reports?q=${encodeURIComponent(q.trim())}`) }]
      : [];

    return [...pages, ...articles, ...cases];
  }, [q, can, navigate]);

  const choose = (r: Result | undefined) => {
    if (!r) return;
    r.go();
    setQ('');
    setOpen(false);
    input.current?.blur();
  };

  return (
    <div className="portal-search">
      <label className="topbar__search">
        <Icon name="search" color="var(--text-subtle)" />
        <span className="visually-hidden">Search portal</span>
        <input
          ref={input}
          type="search"
          placeholder="Search portal"
          value={q}
          role="combobox"
          aria-expanded={open && results.length > 0}
          aria-controls="portal-search-results"
          aria-activedescendant={open && results[active] ? `ps-${active}` : undefined}
          onChange={(e) => {
            setQ(e.target.value);
            setActive(0);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          onBlur={() => setTimeout(() => setOpen(false), 150)}
          onKeyDown={(e) => {
            if (e.key === 'ArrowDown') {
              e.preventDefault();
              setActive((a) => Math.min(results.length - 1, a + 1));
            } else if (e.key === 'ArrowUp') {
              e.preventDefault();
              setActive((a) => Math.max(0, a - 1));
            } else if (e.key === 'Enter') {
              e.preventDefault();
              choose(results[active]);
            } else if (e.key === 'Escape') {
              setOpen(false);
              input.current?.blur();
            }
          }}
        />
        <kbd>Ctrl K</kbd>
      </label>
      {open && results.length ? (
        <ul id="portal-search-results" className="portal-search__list" role="listbox">
          {results.map((r, i) => (
            <li
              key={r.key}
              id={`ps-${i}`}
              role="option"
              aria-selected={i === active}
              className={i === active ? 'is-active' : undefined}
              onMouseDown={(e) => {
                e.preventDefault();
                choose(r);
              }}
              onMouseEnter={() => setActive(i)}
            >
              <Icon name={r.icon} color="var(--primary)" />
              <span>{r.label}</span>
              <span className="portal-search__hint">{r.hint}</span>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
