import { NextResponse, type NextRequest } from 'next/server';
import type Stripe from 'stripe';
import { stripe } from '@/lib/stripe';
import { allPerks, countryName, formatDollars, PASS_CHECKOUT_KIND, passById, TEAM_INBOX } from '@/lib/supporters';
import { sendTeamEmail } from '@/lib/team-email';

/**
 * Stripe webhook for the Founding Supporter passes. Subscribe this endpoint
 * to `checkout.session.completed` and `checkout.session.async_payment_succeeded`
 * and put its signing secret in STRIPE_SUPPORTERS_WEBHOOK_SECRET.
 *
 * Only sessions this site created (metadata.kind) are handled; every other
 * payment on the account is acknowledged and ignored.
 */

export const runtime = 'nodejs';

export async function POST(request: NextRequest) {
  const client = stripe();
  const secret = process.env.STRIPE_SUPPORTERS_WEBHOOK_SECRET;
  if (!client || !secret) {
    console.error('founding-supporters webhook: STRIPE_SECRET_KEY or STRIPE_SUPPORTERS_WEBHOOK_SECRET is not set');
    return NextResponse.json({ error: 'unavailable' }, { status: 503 });
  }

  const signature = request.headers.get('stripe-signature');
  if (!signature) return NextResponse.json({ error: 'no signature' }, { status: 400 });

  let event: Stripe.Event;
  try {
    event = client.webhooks.constructEvent(await request.text(), signature, secret);
  } catch (error) {
    console.error('founding-supporters webhook: bad signature', error);
    return NextResponse.json({ error: 'bad signature' }, { status: 400 });
  }

  if (event.type !== 'checkout.session.completed' && event.type !== 'checkout.session.async_payment_succeeded') {
    return NextResponse.json({ received: true });
  }

  const session = event.data.object;
  if (session.metadata?.kind !== PASS_CHECKOUT_KIND || session.payment_status !== 'paid') {
    return NextResponse.json({ received: true });
  }

  const meta = session.metadata;
  const pass = passById(meta.pass);
  const email = session.customer_details?.email ?? session.customer_email ?? '';
  const amount = (session.amount_total ?? 0) / 100;
  const paymentIntent = typeof session.payment_intent === 'string' ? session.payment_intent : session.payment_intent?.id;

  const sent = await sendTeamEmail({
    to: TEAM_INBOX,
    subject: `New Founding Supporter: ${meta.full_name ?? email} (${pass?.name ?? meta.pass}, ${formatDollars(amount)})`,
    intro: `${meta.full_name ?? 'Someone'} just bought a Founding Supporter pass on joinfreshman.com/founding-supporters. Reply to this email to reach them.`,
    replyTo: email || undefined,
    rows: [
      ['Full name', meta.full_name ?? ''],
      ['Email', email],
      ['Country', meta.country ? `${countryName(meta.country)} (${meta.country})` : ''],
      ['Pass', pass?.name ?? meta.pass ?? ''],
      ['Paid', `${formatDollars(amount)} ${(session.currency ?? 'usd').toUpperCase()}`],
      ['Perks to deliver', pass ? allPerks(pass).join('; ') : ''],
      ['Show name on supporters wall', meta.show_on_wall === 'yes' ? 'Yes' : 'No'],
      ['Monthly update', meta.wants_updates === 'yes' ? 'Yes' : 'No'],
      ['Understands: not shares, no financial return', meta.acknowledged_no_shares === 'yes' ? 'Yes' : 'No'],
      ['Stripe Checkout Session', session.id],
      ['Stripe Payment', paymentIntent ?? ''],
      ['Mode', session.livemode ? 'Live' : 'Test'],
    ],
  });

  // A failed email makes Stripe retry the event later.
  if (!sent) return NextResponse.json({ error: 'email failed' }, { status: 500 });
  return NextResponse.json({ received: true });
}
