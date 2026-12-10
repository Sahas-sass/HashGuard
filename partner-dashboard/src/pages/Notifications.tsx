// Notification Center (Figma 12:8077): your own notifications from the API.
// Discreet by design: no names or case details, just what changed and where.
import { useNavigate } from 'react-router-dom';

import { api } from '../api';
import { Icon } from '../components/Icon';
import { Card, LoadState, PageIntro } from '../components/ui';
import { timeAgo } from '../format';
import { useUnread } from '../unread';
import { errorMessage, useApi } from '../useApi';
import './pages.css';

type Notice = { id: string; kind: string; title: string; body: string; link: string | null; createdAt: string; read: boolean };
type NoticeList = { notifications: Notice[]; unread: number };

const icons: Record<string, string> = {
  threatAlerts: 'pulse',
  caseUpdates: 'doc',
  campaignUpdates: 'megaphone',
  teamChanges: 'user',
  weeklySummary: 'chart',
};

export function Notifications() {
  const navigate = useNavigate();
  const list = useApi<NoticeList>('/notifications');
  const { refresh } = useUnread();
  const data = list.data;

  const markRead = (ids: string[]) => {
    if (!data) return;
    list.setData({
      notifications: data.notifications.map((n) => (ids.includes(n.id) ? { ...n, read: true } : n)),
      unread: data.notifications.filter((n) => !n.read && !ids.includes(n.id)).length,
    });
  };

  const open = async (n: Notice) => {
    if (!n.read) {
      markRead([n.id]);
      await api(`/notifications/${n.id}/read`, { method: 'POST' }).catch(() => {});
      refresh();
    }
    if (n.link) navigate(n.link);
  };

  const readAll = async () => {
    if (!data) return;
    markRead(data.notifications.map((n) => n.id));
    await api('/notifications/read-all', { method: 'POST' }).catch(() => {});
    refresh();
  };

  return (
    <>
      <PageIntro
        eyebrow="Safe updates"
        title="Notification Center"
        description="Discreet organization updates without personal or sensitive case information."
        actions={
          data?.unread ? (
            <button type="button" className="text-link" onClick={readAll}>
              Mark all as read
              <Icon name="check-circle" />
            </button>
          ) : undefined
        }
      />

      {!data ? (
        <LoadState loading={list.loading} error={list.error && errorMessage(list.error)} onRetry={list.reload} />
      ) : (
        <Card className="card--list">
          {data.notifications.length === 0 ? <p className="empty">You have no notifications yet.</p> : null}
          <ul className="notice-list">
            {data.notifications.map((n) => (
              <li key={n.id}>
                <button type="button" className={`list-row notice${n.read ? '' : ' is-unread'}`} onClick={() => open(n)}>
                  <span className="icon-tile">
                    <Icon name={icons[n.kind] ?? 'bell'} color="var(--primary)" />
                  </span>
                  <span className="list-row__body">
                    <span className="list-row__title">{n.title}</span>
                    <span className="list-row__meta">{n.body}</span>
                    <span className="notice__time">{timeAgo(n.createdAt)}</span>
                  </span>
                  {n.read ? null : <span className="notice__dot" aria-label="Unread" />}
                  <Icon name="chevron-right" color="var(--text-subtle)" />
                </button>
              </li>
            ))}
          </ul>
        </Card>
      )}
      <p className="list-row__meta mt">Choose which alerts you get in Settings → Notification preferences.</p>
    </>
  );
}
