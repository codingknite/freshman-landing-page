import { FoundingSupportersPage, type CheckoutReturn } from '@/components/supporters/founding-supporters-page';
import { stripe } from '@/lib/stripe';
import { PASS_CHECKOUT_KIND, passById } from '@/lib/supporters';

export const dynamic = 'force-dynamic';

const first = (value: string | string[] | undefined) => (Array.isArray(value) ? value[0] : value) ?? '';

/** Stripe sends buyers back with ?checkout=success&session_id=…; the thank-you shows only for a paid session of ours. */
async function checkoutReturn(params: Record<string, string | string[] | undefined>): Promise<CheckoutReturn> {
  const status = first(params.checkout);
  if (status === 'cancelled') return { status: 'cancelled' };
  const sessionId = first(params.session_id);
  if (status !== 'success' || !/^cs_[A-Za-z0-9_]+$/.test(sessionId)) return null;
  const client = stripe();
  if (!client) return null;
  try {
    const session = await client.checkout.sessions.retrieve(sessionId);
    if (session.metadata?.kind !== PASS_CHECKOUT_KIND || session.payment_status !== 'paid') return null;
    return {
      status: 'success',
      firstName: session.metadata.full_name?.split(/\s+/)[0] ?? null,
      passName: passById(session.metadata.pass)?.name ?? null,
    };
  } catch (error) {
    console.error('founding-supporters: could not read the Checkout Session', error);
    return null;
  }
}

export default async function Page({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  return <FoundingSupportersPage checkout={await checkoutReturn(await searchParams)} />;
}
