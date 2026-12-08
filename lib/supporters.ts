/**
 * Shared copy and settings for the two supporter pages:
 *
 *   /back-freshman        — contributions. The form sends a pledge to the team
 *                           by email; no payment happens on the page.
 *   /founding-supporters  — Founding Supporter passes, sold through Stripe
 *                           Checkout (a purchase with perks, not a donation).
 *
 * Copy comes from "Supporters Page Copy" drafts v1 (Africa angle) and v2
 * (Founding Supporter pass). Every value marked CONFIRM was a [bracketed]
 * figure in those drafts and still needs checking against the deck.
 */

/** Where pledges and pass purchases are emailed. */
export const TEAM_INBOX = 'joel@joinfreshman.com';
/** Shown to visitors for questions and refunds. */
export const QUESTIONS_TO = 'team@joinfreshman.com';
export const COMPANY = 'People Who Code LLC';

/** CONFIRM: proof strip, matched with the deck. */
export const PROOF = [
  { strong: '1,000+', rest: 'students signed up for our first version' },
  { strong: '41', rest: 'paid for it, with no advertising' },
  { strong: '3 continents', rest: 'where students use it today' },
] as const;

/** CONFIRM: AI and hosting cost per month, in dollars. */
export const MONTHLY_COST = 300;

/** CONFIRM: each person's city and line. */
export const TEAM = [
  {
    name: 'Joel',
    role: 'CEO and founder',
    photo: '/team/joel.png',
    location: 'Kampala',
    line: 'Computer science student who has spent 7 years building consumer apps. Builds Freshman day to day.',
  },
  {
    name: 'Serge',
    role: 'Founding advisor',
    photo: '/team/serge.png',
    location: 'Nairobi',
    line: 'Senegalese operator with 15+ years in telecoms and tech across Africa.',
  },
  {
    name: 'Christina',
    role: 'CFO',
    photo: '/team/christina.png',
    location: 'Copenhagen',
    line: 'MSc in International Economic Consulting. Financial consultant on large-scale infrastructure projects. Leads financial strategy and business operations.',
  },
  {
    name: 'Edwina',
    role: 'Head of growth',
    photo: '/team/edi.png',
    location: 'Nairobi',
    line: 'Background in psychology, and the voice of Freshman on social media.',
  },
] as const;

// --- /back-freshman ----------------------------------------------------------

/** CONFIRM: the smallest contribution, in dollars. */
export const MIN_CONTRIBUTION = 10;
export const MAX_CONTRIBUTION = 100_000;

/** Suggested amounts, each tied to something concrete. ($25 row left out until the cost-per-student figure exists.) */
export const SUGGESTED_AMOUNTS = [
  { dollars: 100, text: 'Funds 5 student interviews that shape what we build next' },
  { dollars: MONTHLY_COST, text: 'Keeps Freshman running for a whole month' },
] as const;

// --- /founding-supporters ----------------------------------------------------

export type PassId = 'supporter' | 'insider' | 'founding_member' | 'patron';

/** CONFIRM: months of Freshman Pro in the Founding Member pass. */
export const FOUNDING_MEMBER_PRO_MONTHS = 3;
/** CONFIRM: refund window, in days. */
export const REFUND_DAYS = 14;

export type Pass = {
  id: PassId;
  name: string;
  /** Whole dollars. */
  price: number;
  /** What this tier adds on top of the one before it. */
  adds: string[];
  /** "Everything in Supporter" etc. Null for the first tier. */
  includes: string | null;
  /** Shorter name for the card button ("Get the Member pass"), when `name` is too long. */
  buttonName?: string;
};

export const PASSES: readonly Pass[] = [
  {
    id: 'supporter',
    name: 'Supporter',
    price: 50,
    includes: null,
    adds: ['Founding Supporter badge in the app', 'Your name on the supporters wall', 'The monthly update'],
  },
  {
    id: 'insider',
    name: 'Insider',
    price: 100,
    includes: 'Everything in Supporter',
    adds: ['Early access to new features'],
  },
  {
    id: 'founding_member',
    name: 'Founding Member',
    buttonName: 'Member',
    price: 200,
    includes: 'Everything in Insider',
    adds: [`${FOUNDING_MEMBER_PRO_MONTHS} months of Freshman Pro`],
  },
  {
    id: 'patron',
    name: 'Patron',
    price: 500,
    includes: 'Everything in Founding Member',
    adds: ['A call with the team about what we build next'],
  },
];

export const passById = (id: unknown): Pass | null => PASSES.find((pass) => pass.id === id) ?? null;

/** Every perk of a pass, the lower tiers' included, for Stripe's product description and the team email. */
export function allPerks(pass: Pass): string[] {
  const upTo = PASSES.slice(0, PASSES.indexOf(pass) + 1);
  return upTo.flatMap((tier) => tier.adds);
}

/** Marks our Checkout Sessions, so this site's webhook ignores every other payment on the account. */
export const PASS_CHECKOUT_KIND = 'founding_supporter_pass';

// --- Shared helpers ----------------------------------------------------------

export const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function formatDollars(dollars: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: Number.isInteger(dollars) ? 0 : 2,
  }).format(dollars);
}

export function countryName(code: string): string {
  try {
    return new Intl.DisplayNames(['en'], { type: 'region' }).of(code) ?? code;
  } catch {
    return code;
  }
}
