// Demo sign-in for the frontend prototype. There is no real account
// system yet: any email and password signs in, and the session lives in
// sessionStorage until the tab is closed or the person signs out.

const KEY = 'hg-partner-session';

export const demoUser = {
  name: 'Dinithi N.',
  initials: 'DN',
  role: 'Program Coordinator',
  organization: 'SafeNet Lanka Foundation',
  email: 'partner@demo.org',
};

export function isSignedIn(): boolean {
  // Development only: `?demo` in the URL signs in, for previews/screenshots.
  if (import.meta.env.DEV && new URLSearchParams(location.search).has('demo')) signIn();
  return sessionStorage.getItem(KEY) === '1';
}

export function signIn(): void {
  sessionStorage.setItem(KEY, '1');
}

export function signOut(): void {
  sessionStorage.removeItem(KEY);
}
