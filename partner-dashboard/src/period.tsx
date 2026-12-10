// The reporting period chosen in the top bar, shared by every analytics page.
// It starts at the organization's default from Settings.
import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';

import { api } from './api';

export const PERIODS = [7, 30, 90, 365] as const;

export const periodLabel = (days: number) => (days === 365 ? 'Last 12 months' : `Last ${days} days`);

type PeriodState = { days: number; setDays: (days: number) => void; ready: boolean };

const PeriodContext = createContext<PeriodState | null>(null);

export function PeriodProvider({ children }: { children: ReactNode }) {
  const [chosen, setChosen] = useState<number | null>(null);
  const [fallback, setFallback] = useState<number | null>(null);

  useEffect(() => {
    api<{ organization: { defaultPeriodDays: number } }>('/settings')
      .then((s) => setFallback(s.organization.defaultPeriodDays))
      .catch(() => setFallback(30));
  }, []);

  const value = useMemo<PeriodState>(
    () => ({ days: chosen ?? fallback ?? 30, setDays: setChosen, ready: chosen !== null || fallback !== null }),
    [chosen, fallback],
  );
  return <PeriodContext.Provider value={value}>{children}</PeriodContext.Provider>;
}

export function usePeriod(): PeriodState {
  const ctx = useContext(PeriodContext);
  if (!ctx) throw new Error('usePeriod must be used inside <PeriodProvider>');
  return ctx;
}
