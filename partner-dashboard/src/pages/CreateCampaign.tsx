// Create Awareness Campaign (Figma 12:4738). Saves a draft through the API.
// Opened with `state.edit` it edits that draft; from Threat Intelligence it
// arrives with `state.topic` to start a campaign about a rising pattern.
import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';

import { api } from '../api';
import { useUser } from '../auth';
import { Icon } from '../components/Icon';
import { Alert, Button, Card, CardHeader, LoadState, PageIntro } from '../components/ui';
import { errorMessage, fieldErrors, useApi } from '../useApi';
import './pages.css';

const steps = ['Campaign details', 'Audience & resources', 'Preview & save'];

type Options = {
  categories: string[];
  audiences: string[];
  languages: string[];
  resources: { id: string; title: string }[];
};

type Draft = {
  id: string;
  title: string;
  category: string;
  startsOn: string | null;
  endsOn: string | null;
  audiences: string[];
  languages: string[];
  resources: { id: string }[];
};

type Form = {
  title: string;
  category: string;
  startsOn: string;
  endsOn: string;
  audiences: string[];
  languages: string[];
  resourceIds: string[];
};

function toggle(list: string[], value: string) {
  return list.includes(value) ? list.filter((v) => v !== value) : [...list, value];
}

// Which step each field is on, so an error can send the user back to it.
const fieldStep: Record<string, number> = { title: 0, category: 0, startsOn: 0, endsOn: 0, audiences: 1, languages: 1 };

export function CreateCampaign() {
  const options = useApi<Options>('/campaigns/options');
  const state = (useLocation().state ?? {}) as { edit?: Draft; topic?: string; category?: string };

  return (
    <>
      <Link to="/programs" className="back-link">
        <Icon name="arrow-right" size={16} className="back-link__icon" />
        Back to Safety Programs
      </Link>

      <PageIntro
        eyebrow="Campaign builder"
        title={state.edit ? 'Edit Campaign Draft' : 'Create Awareness Campaign'}
        description="Build an inclusive prevention initiative using reviewed HashGuard resources."
      />

      {options.data ? (
        <Builder options={options.data} edit={state.edit} topic={state.topic} category={state.category} />
      ) : (
        <LoadState loading={options.loading} error={options.error && errorMessage(options.error)} onRetry={options.reload} />
      )}
    </>
  );
}

function Builder({ options, edit, topic, category }: { options: Options; edit?: Draft; topic?: string; category?: string }) {
  const user = useUser();
  const navigate = useNavigate();
  const [step, setStep] = useState(0);
  const [saved, setSaved] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [form, setForm] = useState<Form>(
    edit
      ? {
          title: edit.title,
          category: edit.category,
          startsOn: edit.startsOn ?? '',
          endsOn: edit.endsOn ?? '',
          audiences: edit.audiences,
          languages: edit.languages,
          resourceIds: edit.resources.map((r) => r.id),
        }
      : {
          title: topic ? `Awareness: ${topic}` : '',
          category: category && options.categories.includes(category) ? category : options.categories[0]!,
          startsOn: '',
          endsOn: '',
          audiences: ['Students'],
          languages: ['English'],
          resourceIds: [],
        },
  );
  const set = <K extends keyof Form>(k: K, v: Form[K]) => setForm((f) => ({ ...f, [k]: v }));
  const canContinue = step !== 0 || form.title.trim().length >= 3;

  const save = async () => {
    setBusy(true);
    setError('');
    setErrors({});
    const body = { ...form, startsOn: form.startsOn || null, endsOn: form.endsOn || null };
    try {
      const result = await api<{ title: string }>(edit ? `/campaigns/${edit.id}` : '/campaigns', {
        method: edit ? 'PATCH' : 'POST',
        body,
      });
      setSaved(result.title);
    } catch (err) {
      const fields = fieldErrors(err);
      if (Object.keys(fields).length) {
        setErrors(fields);
        setStep(Math.min(...Object.keys(fields).map((k) => fieldStep[k] ?? 2)));
      } else setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  const err = (k: string) => (errors[k] ? <span className="field__error">{errors[k]}</span> : null);
  const resourceTitle = (id: string) => options.resources.find((r) => r.id === id)?.title ?? id;

  return (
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
            <h2 className="card-title">{edit ? 'Draft updated' : 'Campaign saved as a draft'}</h2>
            <p className="card-subtitle">
              “{saved}” is ready to review with your team. Publish it from Safety Programs when it is ready.
            </p>
            <Button onClick={() => navigate('/programs')}>Go to Safety Programs</Button>
          </div>
        ) : (
          <>
            {error ? <Alert>{error}</Alert> : null}
            {topic && !edit && step === 0 ? (
              <Alert tone="info">Started from a rising pattern in Threat Intelligence: {topic}.</Alert>
            ) : null}

            {step === 0 && (
              <>
                <CardHeader title="Campaign details" subtitle="Use a clear title that avoids fear-based language." />
                <div className="form-grid">
                  <label className="field field--wide">
                    <span className="field__label">Campaign title</span>
                    <input
                      className="input input--solid"
                      placeholder="e.g. Safer Digital Spaces"
                      maxLength={80}
                      value={form.title}
                      onChange={(e) => set('title', e.target.value)}
                    />
                    {err('title')}
                  </label>
                  <label className="field">
                    <span className="field__label">Organization</span>
                    <input className="input input--solid" value={user.organization.name} readOnly />
                  </label>
                  <label className="field">
                    <span className="field__label">Campaign category</span>
                    <select className="input input--solid" value={form.category} onChange={(e) => set('category', e.target.value)}>
                      {options.categories.map((c) => (
                        <option key={c}>{c}</option>
                      ))}
                    </select>
                    {err('category')}
                  </label>
                  <label className="field">
                    <span className="field__label">Start date</span>
                    <input className="input input--solid" type="date" value={form.startsOn} onChange={(e) => set('startsOn', e.target.value)} />
                  </label>
                  <label className="field">
                    <span className="field__label">End date</span>
                    <input
                      className="input input--solid"
                      type="date"
                      min={form.startsOn || undefined}
                      value={form.endsOn}
                      onChange={(e) => set('endsOn', e.target.value)}
                    />
                    {err('endsOn')}
                  </label>
                </div>
              </>
            )}

            {step === 1 && (
              <>
                <CardHeader title="Audience & resources" subtitle="Choose who this is for and which reviewed materials to use." />
                <fieldset className="choice-group">
                  <legend className="field__label">Audience</legend>
                  {options.audiences.map((a) => (
                    <label key={a} className={`choice${form.audiences.includes(a) ? ' is-on' : ''}`}>
                      <input type="checkbox" checked={form.audiences.includes(a)} onChange={() => set('audiences', toggle(form.audiences, a))} />
                      {a}
                    </label>
                  ))}
                  {err('audiences')}
                </fieldset>
                <fieldset className="choice-group">
                  <legend className="field__label">Languages</legend>
                  {options.languages.map((l) => (
                    <label key={l} className={`choice${form.languages.includes(l) ? ' is-on' : ''}`}>
                      <input type="checkbox" checked={form.languages.includes(l)} onChange={() => set('languages', toggle(form.languages, l))} />
                      {l}
                    </label>
                  ))}
                  {err('languages')}
                </fieldset>
                <fieldset className="choice-group choice-group--list">
                  <legend className="field__label">Resources</legend>
                  {options.resources.map((r) => (
                    <label key={r.id} className="check-row">
                      <input
                        type="checkbox"
                        checked={form.resourceIds.includes(r.id)}
                        onChange={() => set('resourceIds', toggle(form.resourceIds, r.id))}
                      />
                      {r.title}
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
                    <dd>{form.startsOn && form.endsOn ? `${form.startsOn} → ${form.endsOn}` : 'Not set (needed before publishing)'}</dd>
                  </div>
                  <div>
                    <dt>Audience</dt>
                    <dd>{form.audiences.join(', ') || 'None'}</dd>
                  </div>
                  <div>
                    <dt>Languages</dt>
                    <dd>{form.languages.join(', ') || 'None'}</dd>
                  </div>
                  <div>
                    <dt>Resources</dt>
                    <dd>{form.resourceIds.length ? form.resourceIds.map(resourceTitle).join(', ') : 'None'}</dd>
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
                disabled={!canContinue || busy}
                onClick={() => (step < steps.length - 1 ? setStep(step + 1) : save())}
              >
                {step < steps.length - 1 ? 'Continue' : busy ? 'Saving…' : edit ? 'Save changes' : 'Save draft'}
              </Button>
            </div>
          </>
        )}
      </Card>
    </div>
  );
}
