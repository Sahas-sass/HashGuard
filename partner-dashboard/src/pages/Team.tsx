// Team Members (Figma 12:6703).
import { useMemo, useState } from 'react';

import { Badge, Button, Card, DataTable, FilterButton, PageIntro, PrivacyStrip, SearchField, StatCard } from '../components/ui';
import { teamMembers, type TeamMember } from '../data/sample';

export function Team() {
  const [query, setQuery] = useState('');
  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    return q ? teamMembers.filter((m) => `${m.name} ${m.role}`.toLowerCase().includes(q)) : teamMembers;
  }, [query]);

  return (
    <>
      <PageIntro
        eyebrow="Role-based access"
        title="Team Members"
        description="Manage authorized access according to each person’s responsibilities."
        actions={
          <>
            <Button variant="outline" icon="key">
              Roles &amp; permissions
            </Button>
            <Button icon="plus">Invite member</Button>
          </>
        }
      />

      <div className="grid grid--stats">
        <StatCard icon="users" value={teamMembers.length} label="Team members" />
        <StatCard icon="check-circle" value={teamMembers.filter((m) => m.status === 'Active').length} label="Active accounts" />
        <StatCard icon="mail" value={teamMembers.filter((m) => m.status === 'Invited').length} label="Pending invite" />
        <StatCard icon="key-alt" value={4} label="Defined roles" />
      </div>

      <Card>
        <div className="toolbar">
          <SearchField placeholder="Search team members" value={query} onChange={setQuery} />
          <FilterButton />
        </div>
        <DataTable<TeamMember>
          caption="Team members"
          rows={rows}
          rowKey={(r) => r.name}
          chevron
          columns={[
            { header: 'Member', cell: (r) => r.name, strong: true },
            { header: 'Organization role', cell: (r) => r.role },
            { header: 'Assigned permissions', cell: (r) => r.permissions },
            {
              header: 'Status',
              cell: (r) => <Badge tone={r.status === 'Active' ? 'success' : 'warning'}>{r.status}</Badge>,
            },
            { header: 'Last active', cell: (r) => r.lastActive },
          ]}
        />
      </Card>

      <PrivacyStrip>
        All access changes are logged. Team members only see information and actions permitted by their assigned role.
      </PrivacyStrip>
    </>
  );
}
