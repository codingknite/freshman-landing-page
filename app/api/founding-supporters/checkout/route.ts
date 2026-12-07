import { NextResponse, type NextRequest } from 'next/server';
import { stripe } from '@/lib/stripe';
import { allPerks, COMPANY, EMAIL_PATTERN, PASS_CHECKOUT_KIND, passById } from '@/lib/supporters';

/**
 * The /founding-supporters form posts here. Creates a one-time Stripe
 * Checkout Session for the chosen pass and answers with its URL; the page
 * sends the browser there. Stripe takes the card; the webhook next door
 * emails the team once the payment has gone through.
 */

const text = (value: unknown, max: number) => (typeof value === 'string' ? value.trim().slice(0, max) : '');

export async function POST(request: NextRequest) {
  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  if (!body || typeof body !== 'object') return NextResponse.json({ error: 'invalid' }, { status: 400 });

  const fullName = text(body.fullName, 120);
  const email = text(body.email, 320);
  const country = text(body.country, 2).toUpperCase();
  const pass = passById(body.pass);

  if (fullName.length < 2 || !EMAIL_PATTERN.test(email) || !/^[A-Z]{2}$/.test(country) || !pass || body.acknowledged !== true) {
    return NextResponse.json({ error: 'invalid' }, { status: 400 });
  }

  const client = stripe();
  if (!client) {
    console.error('founding-supporters: STRIPE_SECRET_KEY is not set');
    return NextResponse.json({ error: 'unavailable' }, { status: 503 });
  }

  const origin = process.env.SITE_URL?.replace(/\/+$/, '') || request.nextUrl.origin;
  const metadata = {
    kind: PASS_CHECKOUT_KIND,
    pass: pass.id,
    full_name: fullName,
    country,
    show_on_wall: body.showOnWall === true ? 'yes' : 'no',
    wants_updates: body.wantsUpdates === true ? 'yes' : 'no',
    acknowledged_no_shares: 'yes',
  };

  try {
    const session = await client.checkout.sessions.create({
      mode: 'payment',
      submit_type: 'pay',
      customer_email: email,
      customer_creation: 'always',
      line_items: [
        {
          quantity: 1,
          price_data: {
            currency: 'usd',
            unit_amount: pass.price * 100,
            product_data: {
              name: `Founding Supporter pass: ${pass.name}`,
              description: `${allPerks(pass).join(' · ')}. A one-time purchase from ${COMPANY}. Not shares or an investment.`,
              metadata: { kind: PASS_CHECKOUT_KIND, pass: pass.id },
            },
          },
        },
      ],
      metadata,
      payment_intent_data: {
        description: `Founding Supporter pass: ${pass.name}`,
        receipt_email: email,
        metadata,
      },
      success_url: `${origin}/founding-supporters?checkout=success&session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${origin}/founding-supporters?checkout=cancelled#get-your-pass`,
    });
    if (!session.url) throw new Error('Checkout Session has no URL');
    return NextResponse.json({ url: session.url });
  } catch (error) {
    console.error('founding-supporters: could not create a Checkout Session', error);
    return NextResponse.json({ error: 'unavailable' }, { status: 502 });
  }
}
