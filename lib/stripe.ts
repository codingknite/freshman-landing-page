import Stripe from 'stripe';

/**
 * Stripe for the Founding Supporter passes. Same Stripe account as the app's
 * subscriptions; these are one-time `payment` Checkout Sessions, which the
 * Freshman API's webhook ignores (it only handles `subscription` mode).
 */

let client: Stripe | null = null;

export function stripe(): Stripe | null {
  const key = process.env.STRIPE_SECRET_KEY;
  if (!key) return null;
  client ??= new Stripe(key, { apiVersion: '2025-08-27.basil', appInfo: { name: 'freshman-landing' } });
  return client;
}
