// Notification Center (Figma 12:8077).
import { useState } from 'react';

import { Icon } from '../components/Icon';
import { Card, PageIntro } from '../components/ui';
import { notifications as initial } from '../data/sample';
import './pages.css';

export function Notifications() {
  const [items, setItems] = useState(initial);

  return (
    <>
      <PageIntro
        eyebrow="Safe updates"
        title="Notification Center"
        description="Discreet organization updates without personal or sensitive case information."
        actions={
          <button
            type="button"
            className="text-link"
            onClick={() => setItems((list) => list.map((n) => ({ ...n, unread: false })))}
          >
            Mark all as read
            <Icon name="check-circle" />
          </button>
        }
      />

      <Card className="card--list">
        <ul className="notice-list">
          {items.map((n) => (
            <li key={n.title}>
              <button
                type="button"
                className={`list-row notice${n.unread ? ' is-unread' : ''}`}
                onClick={() => setItems((list) => list.map((x) => (x.title === n.title ? { ...x, unread: false } : x)))}
              >
                <span className="icon-tile">
                  <Icon name={n.icon} color="var(--primary)" />
                </span>
                <span className="list-row__body">
                  <span className="list-row__title">{n.title}</span>
                  <span className="list-row__meta">{n.body}</span>
                  <span className="notice__time">{n.time}</span>
                </span>
                {n.unread ? <span className="notice__dot" aria-label="Unread" /> : null}
                <Icon name="chevron-right" color="var(--text-subtle)" />
              </button>
            </li>
          ))}
        </ul>
      </Card>
    </>
  );
}
