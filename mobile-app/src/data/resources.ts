// Short guides shown on the Resources screen. General guidance only.
// Text lives in the locale files under `resources.<id>`.
import i18n from '@/i18n';

export type Resource = { id: string; readonly title: string; readonly body: string };

const guide = (id: string): Resource => ({
  id,
  get title() {
    return i18n.t(`resources.${id}.title`);
  },
  get body() {
    return i18n.t(`resources.${id}.body`);
  },
});

export const resources: Resource[] = ['threats', 'trusted-adult', 'reporting', 'personal-info', 'responding'].map(guide);
