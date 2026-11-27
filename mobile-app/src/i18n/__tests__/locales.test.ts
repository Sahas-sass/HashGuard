/// <reference types="jest" />
// Every English text must exist in Sinhala and Tamil, with the same
// {{placeholders}}, so no screen falls back to English by accident.
import en from '../locales/en.json';
import si from '../locales/si.json';
import ta from '../locales/ta.json';

type Tree = { [k: string]: string | Tree };

function flatten(tree: Tree, prefix = ''): Record<string, string> {
  return Object.entries(tree).reduce<Record<string, string>>((acc, [k, v]) => {
    const key = prefix ? `${prefix}.${k}` : k;
    if (typeof v === 'string') acc[key] = v;
    else Object.assign(acc, flatten(v, key));
    return acc;
  }, {});
}

const placeholders = (s: string) => (s.match(/\{\{\w+\}\}/g) ?? []).sort();
const english = flatten(en as Tree);

describe.each([
  ['Sinhala', si],
  ['Tamil', ta],
])('%s translations', (_name, locale) => {
  const other = flatten(locale as Tree);

  it('has every English key', () => {
    expect(Object.keys(english).filter((k) => !(k in other))).toEqual([]);
  });

  it('has no extra keys', () => {
    expect(Object.keys(other).filter((k) => !(k in english))).toEqual([]);
  });

  it('keeps the same placeholders', () => {
    const mismatched = Object.keys(english).filter(
      (k) => k in other && placeholders(english[k]).join() !== placeholders(other[k]).join(),
    );
    expect(mismatched).toEqual([]);
  });

  it('is actually translated (not left in English)', () => {
    const same = Object.keys(english).filter((k) => other[k] === english[k] && !/^events\./.test(k));
    // Brand names, "English" itself and number/unit-only texts may stay the same.
    const allowed = ['common.quickExit', 'report.photoSize', 'helplines.whatsapp'];
    expect(same.filter((k) => !allowed.includes(k) && english[k] !== 'English')).toEqual([]);
  });
});
