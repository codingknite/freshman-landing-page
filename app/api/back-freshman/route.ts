import { NextResponse, type NextRequest } from 'next/server';
import {
  countryName,
  EMAIL_PATTERN,
  formatDollars,
  MAX_CONTRIBUTION,
  MIN_CONTRIBUTION,
  TEAM_INBOX,
} from '@/lib/supporters';
import { sendTeamEmail } from '@/lib/team-email';

/**
 * The /back-freshman form posts here. Nothing is charged: the pledge is
 * emailed to the team, who follow up with the person directly.
 */

const text = (value: unknown, max: number) => (typeof value === 'string' ? value.trim().slice(0, max) : '');

export async function POST(request: NextRequest) {
  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  if (!body || typeof body !== 'object') return NextResponse.json({ error: 'invalid' }, { status: 400 });

  // Honeypot: a hidden field people never fill. Pretend it worked.
  if (text(body.website, 200)) return NextResponse.json({ ok: true });

  const fullName = text(body.fullName, 120);
  const email = text(body.email, 320);
  const country = text(body.country, 2).toUpperCase();
  const amount = typeof body.amount === 'number' ? body.amount : Number(body.amount);

  if (
    fullName.length < 2 ||
    !EMAIL_PATTERN.test(email) ||
    !/^[A-Z]{2}$/.test(country) ||
    !Number.isInteger(amount) ||
    amount < MIN_CONTRIBUTION ||
    amount > MAX_CONTRIBUTION ||
    body.acknowledged !== true
  ) {
    return NextResponse.json({ error: 'invalid' }, { status: 400 });
  }

  const showOnWall = body.showOnWall === true;
  const wantsUpdates = body.wantsUpdates === true;

  const sent = await sendTeamEmail({
    to: TEAM_INBOX,
    subject: `New pledge: ${formatDollars(amount)} from ${fullName}`,
    intro: `${fullName} just pledged to back Freshman on joinfreshman.com/back-freshman. Reply to this email to reach them.`,
    replyTo: email,
    rows: [
      ['Full name', fullName],
      ['Email', email],
      ['Country', `${countryName(country)} (${country})`],
      ['Amount', formatDollars(amount)],
      ['Show name on supporters wall', showOnWall ? 'Yes' : 'No'],
      ['Monthly update', wantsUpdates ? 'Yes' : 'No'],
      ['Understands: no shares or financial return', 'Yes'],
      ['Submitted', new Date().toISOString()],
    ],
  });

  if (!sent) return NextResponse.json({ error: 'unavailable' }, { status: 502 });
  return NextResponse.json({ ok: true, firstName: fullName.split(/\s+/)[0] });
}
