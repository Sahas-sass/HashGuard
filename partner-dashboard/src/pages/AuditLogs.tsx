// Activity & Audit Logs (Figma 12:7429).
import { Icon } from '../components/Icon';
import { Badge, Button, Card, DataTable, FilterButton, PageIntro, PrivacyStrip, SearchField } from '../components/ui';
import { auditEvents, type AuditEvent } from '../data/sample';

export function AuditLogs() {
  return (
    <>
      <PageIntro
        eyebrow="Organization admin"
        title="Activity & Audit Logs"
        description="A tamper-aware record of access, settings, status changes, and aggregate exports."
        actions={
          <Button variant="outline" icon="download">
            Export audit log
          </Button>
        }
      />

      <Card>
        <div className="toolbar">
          <SearchField placeholder="Search audit events" />
          <FilterButton />
          <button type="button" className="filter-btn">
            <Icon name="calendar" color="var(--text-body)" />
            01–30 Nov
          </button>
        </div>
        <DataTable<AuditEvent>
          caption="Audit events"
          rows={auditEvents}
          rowKey={(r) => r.event + r.timestamp}
          columns={[
            { header: 'Event', cell: (r) => r.event, strong: true },
            { header: 'User role', cell: (r) => r.role },
            { header: 'Timestamp', cell: (r) => r.timestamp },
            { header: 'Action category', cell: (r) => r.category },
            {
              header: 'Result',
              cell: (r) => <Badge tone={r.result === 'Success' ? 'success' : 'danger'}>{r.result}</Badge>,
            },
          ]}
        />
      </Card>

      <PrivacyStrip>
        Audit logs never expose passwords, authentication tokens, private evidence, or unnecessary personal information.
      </PrivacyStrip>
    </>
  );
}
