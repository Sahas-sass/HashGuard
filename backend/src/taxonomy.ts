// The fixed vocabularies reports, campaigns and resources use. A report is
// only ever one of these categories, platform types and provinces, so it
// cannot carry identifying text.
import { provinces } from './util.ts';

export const categories = [
  'Image-based abuse',
  'AI-manipulated content',
  'Online threats & blackmail',
  'Unauthorized sharing',
  'Suspicious interactions',
  'Other concerns',
] as const;

export const platforms = [
  'Messaging platforms',
  'Social media platforms',
  'Online communities',
  'Other digital channels',
] as const;

export const channels = ['Mobile app', 'Partner referral'] as const;

export const statuses = {
  awaiting_review: 'Awaiting review',
  in_progress: 'In progress',
  submitted: 'Submitted to authority',
  awaiting_response: 'Awaiting external response',
  resolved: 'Resolved',
} as const;
export type Status = keyof typeof statuses;

/** Who a case can be handed to. */
export const authorities = [
  'Sri Lanka CERT',
  'National Child Protection Authority',
  'Sri Lanka Police Cyber Crimes Division',
  'Women & Children Bureau',
] as const;

/** Notes a responder can attach to a status change. Fixed phrases only. */
export const statusNotes = [
  'Reviewed by response team',
  'Guidance shared through the app',
  'Platform takedown requested',
  'Referred to authority',
  'Receipt confirmed by authority',
  'Authority response received',
  'No further action needed',
] as const;

export const teams = ['Response Unit A', 'Response Unit B', 'Digital Safety Team', 'External liaison'] as const;

export const campaignCategories = [
  'Digital privacy',
  'Reporting options',
  'Digital evidence',
  'Healthy relationships online',
] as const;
export const audiences = ['Students', 'Parents', 'Educators'] as const;
export const languages = ['English', 'Sinhala', 'Tamil'] as const;
export const institutionTypes = ['School', 'University', 'Tuition class', 'Community group'] as const;

export { provinces };
