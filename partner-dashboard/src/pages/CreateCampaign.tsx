// Create Awareness Campaign (Figma 12:4738). Step 1 follows Figma; steps 2
// and 3 reuse the same card and form styling. Saving is a demo only.
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';

import { useUser } from '../auth';
import { Icon } from '../components/Icon';
import { Button, Card, CardHeader, PageIntro } from '../components/ui';
import './pages.css';

const steps = ['Campaign details', 'Audience & resources', 'Preview & save'];
const categories = ['Digital privacy', 'Reporting options', 'Digital evidence', 'Healthy relationships online'];
const audiences = ['Students', 'Parents', 'Educators'];
const languages = ['English', 'Sinhala', 'Tamil'];
const resources = [
  'Recognizing Online Threats',
  'Understanding Image-Based Abuse',
  'Protecting Digital Privacy',
  'Safe Social Media Practices',
  'Understanding Reporting Options',
];

type Form = {
  title: string;
  category: string;
  start: string;
  end: string;
  audience: string[];
  language: string[];
  resources: string[];
};

function toggle(list: string[], value: string) {
  return list.includes(value) ? list.filter((v) => v !== value) : [...list, value];
}

export function CreateCampaign() {
  const user = useUser();
  const navigate = useNavigate();
  const [step, setStep] = useState(0);
  const [saved, setSaved] = useState(false);
  const [form, setForm] = useState<Form>({
    title: '',
    category: categories[0],
    start: '',
    end: '',
    audience: ['Students'],
    language: ['English'],
    resources: [],
  });
  const set = <K extends keyof Form>(k: K, v: Form[K]) => setForm((f) => ({ ...f, [k]: v }));
  const canContinue = step !== 0 || form.title.trim().length > 0;

  return (
    <>
      <Link to="/programs" className="back-link">
        <Icon name="arrow-right" size={16} className="back-link__icon" />
        Back to Safety Programs
      </Link>

      <PageIntro
        eyebrow="Campaign builder"
        title="Create Awareness Campaign"
        description="Build an inclusive prevention initiative using reviewed HashGuard resources."
      />

      <div className="builder">
        <Card className="builder__steps">
          <ol>
            {steps.map((s, i) => (
              <li key={s} className={i === step ? 'is-current' : i < step ? 'is-done' : undefined}>
                <span className="builder__num">{i + 1}</span>
                {s}
              </li>
            ))}
          </ol>
        </Card>

        <Card className="builder__panel">
          {saved ? (
            <div className="builder__saved" role="status">
              <span className="icon-tile">
                <Icon name="check-circle" color="var(--success-ink)" />
              </span>
              <h2 className="card-title">Campaign saved as a draft</h2>
              <p className="card-subtitle">“{form.title}” is ready to review with your team. Nothing has been published.</p>
              <Button onClick={() => navigate('/programs')}>Back to Safety Programs</Button>
            </div>
          ) : (
            <>
              {step === 0 && (
                <>
                  <CardHeader title="Campaign details" subtitle="Use a clear title that avoids fear-based language." />
                  <div className="form-grid">
                    <label className="field field--wide">
                      <span className="field__label">Campaign title</span>
                      <input
                        className="input input--solid"
                        placeholder="e.g. Safer Digital Spaces"
                        value={form.title}
                        onChange={(e) => set('title', e.target.value)}
                      />
                    </label>
                    <label className="field">
                      <span className="field__label">Organization</span>
                      <select className="input input--solid" defaultValue={user.organization.name}>
                        <option>{user.organization.name}</option>
                      </select>
                    </label>
                    <label className="field">
                      <span className="field__label">Campaign category</span>
                      <select className="input input--solid" value={form.category} onChange={(e) => set('category', e.target.value)}>
                        {categories.map((c) => (
                          <option key={c}>{c}</option>
                        ))}
                      </select>
                    </label>
                    <label className="field">
                      <span className="field__label">Start date</span>
                      <input className="input input--solid" type="date" value={form.start} onChange={(e) => set('start', e.target.value)} />
                    </label>
                    <label className="field">
                      <span className="field__label">End date</span>
                      <input
                        className="input input--solid"
                        type="date"
                        min={form.start || undefined}
                        value={form.end}
                        onChange={(e) => set('end', e.target.value)}
                      />
                    </label>
                  </div>
                </>
              )}

              {step === 1 && (
                <>
                  <CardHeader title="Audience & resources" subtitle="Choose who this is for and which reviewed materials to use." />
                  <fieldset className="choice-group">
                    <legend className="field__label">Audience</legend>
                    {audiences.map((a) => (
                      <label key={a} className={`choice${form.audience.includes(a) ? ' is-on' : ''}`}>
                        <input type="checkbox" checked={form.audience.includes(a)} onChange={() => set('audience', toggle(form.audience, a))} />
                        {a}
                      </label>
                    ))}
                  </fieldset>
                  <fieldset className="choice-group">
                    <legend className="field__label">Languages</legend>
                    {languages.map((l) => (
                      <label key={l} className={`choice${form.language.includes(l) ? ' is-on' : ''}`}>
                        <input type="checkbox" checked={form.language.includes(l)} onChange={() => set('language', toggle(form.language, l))} />
                        {l}
                      </label>
                    ))}
                  </fieldset>
                  <fieldset className="choice-group choice-group--list">
                    <legend className="field__label">Resources</legend>
                    {resources.map((r) => (
                      <label key={r} className="check-row">
                        <input type="checkbox" checked={form.resources.includes(r)} onChange={() => set('resources', toggle(form.resources, r))} />
                        {r}
                      </label>
                    ))}
                  </fieldset>
                </>
              )}

              {step === 2 && (
                <>
                  <CardHeader title="Preview & save" subtitle="Check the details before saving a draft." />
                  <dl className="detail-grid">
                    <div>
                      <dt>Title</dt>
                      <dd>{form.title}</dd>
                    </div>
                    <div>
                      <dt>Category</dt>
                      <dd>{form.category}</dd>
                    </div>
                    <div>
                      <dt>Dates</dt>
                      <dd>{form.start && form.end ? `${form.start} → ${form.end}` : 'Not set'}</dd>
                    </div>
                    <div>
                      <dt>Audience</dt>
                      <dd>{form.audience.join(', ') || 'None'}</dd>
                    </div>
                    <div>
                      <dt>Languages</dt>
                      <dd>{form.language.join(', ') || 'None'}</dd>
                    </div>
                    <div>
                      <dt>Resources</dt>
                      <dd>{form.resources.length ? `${form.resources.length} selected` : 'None'}</dd>
                    </div>
                  </dl>
                </>
              )}

              <div className="builder__actions">
                <Button variant="ghost" onClick={() => (step === 0 ? navigate('/programs') : setStep(step - 1))}>
                  {step === 0 ? 'Cancel' : 'Back'}
                </Button>
                <Button
                  iconRight="arrow-right"
                  disabled={!canContinue}
                  onClick={() => (step < steps.length - 1 ? setStep(step + 1) : setSaved(true))}
                >
                  {step < steps.length - 1 ? 'Continue' : 'Save draft'}
                </Button>
              </div>
            </>
          )}
        </Card>
      </div>
    </>
  );
}
