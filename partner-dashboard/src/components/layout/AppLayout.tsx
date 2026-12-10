// AppLayout: fixed sidebar + sticky top bar around every signed-in page.
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';

import { initials, useAuth, useUser } from '../../auth';
import { navGroups } from '../../nav';
import { PeriodProvider, PERIODS, periodLabel, usePeriod } from '../../period';
import { UnreadProvider, useUnread } from '../../unread';
import { Icon } from '../Icon';
import './layout.css';

const titles: Record<string, string> = Object.fromEntries(
  navGroups.flatMap((g) => g.items.map((i) => [i.path, i.label])),
);
Object.assign(titles, {
  '/campaigns/new': 'Create Campaign',
  '/settings': 'Organization Settings',
  '/profile': 'User Profile',
});

export function AppLayout() {
  return (
    <PeriodProvider>
      <UnreadProvider>
        <Shell />
      </UnreadProvider>
    </PeriodProvider>
  );
}

/** Reporting period for analytics pages; other pages ignore it. */
function PeriodPicker() {
  const { days, setDays } = usePeriod();
  return (
    <label className="topbar__btn topbar__period">
      <Icon name="calendar" color="var(--text-body)" />
      <span className="visually-hidden">Reporting period</span>
      <select value={days} onChange={(e) => setDays(Number(e.target.value))}>
        {PERIODS.map((p) => (
          <option key={p} value={p}>
            {periodLabel(p)}
          </option>
        ))}
      </select>
    </label>
  );
}

function Shell() {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const user = useUser();
  const { signOut, can } = useAuth();
  const title = titles[pathname] ?? 'Dashboard';
  const { unread } = useUnread();

  return (
    <div className="app">
      <aside className="sidebar" aria-label="Main navigation">
        <Link to="/dashboard" className="sidebar__brand">
          <span className="logo-mark">
            <Icon name="logo-shield" size={21} color="#fff" />
          </span>
          <span>
            <span className="sidebar__name">HashGuard</span>
            <span className="sidebar__tag">Partner Portal</span>
          </span>
        </Link>

        <nav className="sidebar__nav">
          {navGroups.map((group) => (
            <details key={group.label} open className="nav-group">
              <summary className="nav-group__label">
                {group.label}
                <Icon name="chevron-section" size={12} color="var(--text-section)" className="nav-group__chevron" />
              </summary>
              <ul>
                {group.items.filter((item) => !item.permission || can(item.permission)).map((item) => (
                  <li key={item.path}>
                    <NavLink to={item.path} className={({ isActive }) => `nav-link${isActive ? ' is-active' : ''}`}>
                      {({ isActive }) => (
                        <>
                          <Icon name={item.icon} color={isActive ? 'var(--primary-strong)' : 'var(--text-nav)'} />
                          <span>{item.label}</span>
                          {item.path === '/notifications' && unread ? (
                            <span className="nav-link__badge" aria-label={`${unread} unread`}>
                              {unread}
                            </span>
                          ) : null}
                        </>
                      )}
                    </NavLink>
                  </li>
                ))}
              </ul>
            </details>
          ))}
        </nav>

        <div className="sidebar__footer">
          <Link to="/profile" className="user-chip">
            <span className="user-chip__avatar">{initials(user.name)}</span>
            <span className="user-chip__text">
              <span className="user-chip__name">{user.name}</span>
              <span className="user-chip__role">{user.roleLabel}</span>
            </span>
            <Icon name="chevron-right" color="var(--text-subtle)" />
          </Link>
          <p className="sidebar__org">{user.organization.name}</p>
          <button
            type="button"
            className="sidebar__signout"
            onClick={async () => {
              await signOut();
              navigate('/login');
            }}
          >
            <Icon name="sign-out" color="var(--text-subtle)" />
            Sign out
          </button>
        </div>
      </aside>

      <div className="main">
        <header className="topbar">
          <div>
            <p className="topbar__crumb">Partner Portal / {title}</p>
            <p className="topbar__title">{title}</p>
          </div>
          <div className="topbar__actions">
            <label className="topbar__search">
              <Icon name="search" color="var(--text-subtle)" />
              <span className="visually-hidden">Search portal</span>
              <input type="search" placeholder="Search portal" />
              <kbd>⌘ K</kbd>
            </label>
            <PeriodPicker />
            <span className="topbar__privacy">
              <Icon name="privacy-shield" color="var(--safe-ink)" />
              Privacy Protected
            </span>
            <Link to="/notifications" className="topbar__icon" aria-label={unread ? `Notifications, ${unread} unread` : 'Notifications'}>
              <Icon name="bell" color="var(--text-body)" />
              {unread ? <span className="topbar__dot" /> : null}
            </Link>
            <Link to="/profile" className="topbar__avatar" aria-label="Open profile">
              {initials(user.name)}
            </Link>
          </div>
        </header>

        <main className="content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
