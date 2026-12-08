'use client';

import Link from 'next/link';
import { useCallback, useEffect, useId, useRef, useState } from 'react';
import { Check, CheckCircle2, Lock } from 'lucide-react';
import { Events, track } from '@/lib/analytics';
import {
  COMPANY,
  EMAIL_PATTERN,
  formatDollars,
  MONTHLY_COST,
  passById,
  PASSES,
  QUESTIONS_TO,
  REFUND_DAYS,
  type PassId,
} from '@/lib/supporters';
import { cn } from '@/lib/utils';
import { CountryPicker } from './country-picker';
import {
  body,
  CheckRow,
  Faq,
  FORM_ID,
  FormBand,
  h2,
  Hero,
  inputClass,
  labelClass,
  scrollToId,
  StickyBar,
  Story,
  SubmitButton,
  Team,
  useStartedOnce,
  useStickyBar,
  WhatFreshmanDoes,
  WhereMoneyGoes,
} from './ui';

/**
 * joinfreshman.com/founding-supporters: people buy a Founding Supporter pass
 * (a purchase with perks) through Stripe Checkout. The form at the end
 * creates the Checkout Session; Stripe sends them back here when done.
 */

export type CheckoutReturn =
  | { status: 'success'; firstName: string | null; passName: string | null }
  | { status: 'cancelled' }
  | null;

const cheapest = PASSES[0];

const FAQ = [
  {
    q: 'What is Freshman, in one line?',
    a: 'An AI tutor that turns a student’s own course notes into a study plan, quizzes and explanations, right up to exam day.',
  },
  {
    q: 'What is a Founding Supporter pass?',
    a: 'A one-time purchase that makes you one of Freshman’s first backers. You get a badge in the app, your name on our supporters wall, our monthly update, and more perks at higher tiers.',
  },
  {
    q: 'What does my pass pay for?',
    a: `Mostly the AI and hosting that keep Freshman running, about $${MONTHLY_COST} a month today. The rest goes to talking with students and reaching more of them. Our monthly update shows how we spent it.`,
  },
  {
    q: 'Do I get anything back?',
    a: 'Yes: your pass and its perks. What you don’t get is shares or any financial return. You’re backing the product, not investing in the company.',
  },
  {
    q: 'Is this a charity donation?',
    a: `No. It’s a purchase of a Founding Supporter pass from ${COMPANY}, so it isn’t tax-deductible.`,
  },
  {
    id: 'refunds',
    q: 'Can I get a refund?',
    a: (
      <>
        Yes. Full refund within {REFUND_DAYS} days of purchase, no questions asked. Email{' '}
        <a className='font-semibold underline underline-offset-4' href={`mailto:${QUESTIONS_TO}`}>
          {QUESTIONS_TO}
        </a>
        .
      </>
    ),
  },
  {
    q: 'Why don’t you apply for grants?',
    a: 'We’ve looked. Most grants for African startups require us to incorporate in a specific country or to focus on customers in one region. Our students are global, and we don’t want to bend the product to fit a grant while we’re still finding what works best. Support from people who know us lets us stay focused.',
  },
  {
    q: 'Why should an African startup build a study tool for students everywhere?',
    a: 'Because studying alone without help is a universal problem, and we know it closely. Great products can come from anywhere. We’d like Freshman to be one more proof of that.',
  },
  {
    q: 'What’s the cheapest pass?',
    a: `The ${cheapest.name} pass, at ${formatDollars(cheapest.price)}. We thank every Founding Supporter by name, unless you’d rather stay anonymous.`,
  },
  { q: 'How do I pay?', a: 'By card, through our secure checkout.' },
  { q: 'Can I get a pass from any country?', a: 'Yes, with any major card.' },
];

function PassCards({ onChoose }: { onChoose: (id: PassId) => void }) {
  return (
    <section className='relative isolate overflow-hidden bg-[#140d0b] px-4 py-[72px] text-white sm:px-6 md:py-28'>
      <div className='pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_15%_20%,rgba(240,164,108,.18),transparent_55%)]' />
      <div className='mx-auto max-w-6xl'>
        <div className='max-w-2xl'>
          <h2 className='font-display text-[30px] font-semibold leading-[1.1] tracking-[-0.02em] sm:text-[40px]'>
            Choose your pass
          </h2>
          <p className='mt-5 text-[16px] leading-[1.6] text-white/75 sm:text-[17px]'>
            Each tier includes everything in the one before it. One payment, no subscription.
          </p>
        </div>
        <div className='mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4'>
          {PASSES.map((pass, index) => {
            const top = index === PASSES.length - 1;
            return (
              <div
                key={pass.id}
                className={cn(
                  'flex flex-col rounded-[28px] p-6 sm:p-7',
                  top ? 'bg-white text-swirl-950' : 'border border-white/10 bg-white/[0.06]',
                )}
              >
                <p className={cn('text-[15px] font-bold uppercase tracking-[0.08em]', top ? 'text-swirl-700' : 'text-white/65')}>
                  {pass.name}
                </p>
                <p className={cn('mt-3 font-display text-[44px] font-semibold leading-none', top ? 'text-swirl-950' : 'text-peach-400')}>
                  {formatDollars(pass.price)}
                </p>
                <ul className={cn('mt-6 flex flex-1 flex-col gap-2.5 text-[15px] leading-snug', top ? 'text-swirl-800' : 'text-white/80')}>
                  {pass.includes ? (
                    <li className={cn('font-semibold', top ? 'text-swirl-950' : 'text-white')}>{pass.includes}, plus:</li>
                  ) : null}
                  {pass.adds.map((perk) => (
                    <li key={perk} className='flex gap-2.5'>
                      <Check className={cn('mt-0.5 size-4 shrink-0', top ? 'text-peach-600' : 'text-peach-400')} strokeWidth={2.5} />
                      {perk}
                    </li>
                  ))}
                </ul>
                <button
                  type='button'
                  onClick={() => onChoose(pass.id)}
                  className={cn(
                    'mt-7 inline-flex h-12 items-center justify-center rounded-full px-6 text-[15px] font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2',
                    top
                      ? 'bg-swirl-950 text-white hover:bg-swirl-800 focus-visible:outline-swirl-950'
                      : 'bg-peach-500 text-[#1c110d] hover:bg-peach-400 focus-visible:outline-white',
                  )}
                >
                  Get the {pass.buttonName ?? pass.name} pass
                </button>
              </div>
            );
          })}
        </div>
        <p className='mt-6 text-[15px] font-medium text-white/60'>
          {formatDollars(MONTHLY_COST)} keeps Freshman running for a whole month.
        </p>
      </div>
    </section>
  );
}

function InYourPass() {
  return (
    <section className='bg-white px-4 py-[72px] sm:px-6 md:py-28'>
      <div className='mx-auto max-w-3xl'>
        <h2 className={cn(h2, 'text-center')}>What’s in your pass</h2>
        <ul className='mt-10 grid gap-4 sm:grid-cols-2'>
          {[
            ['A Founding Supporter badge', 'On your Freshman profile, for as long as Freshman exists.'],
            ['Your name on our supporters wall', 'If you’d like. You choose at checkout.'],
            ['A short monthly email', 'What we learned and how we spent the money. No jargon.'],
            ['Early access to new features', 'Insider and above. Try what we build before anyone else.'],
          ].map(([title, text]) => (
            <li key={title} className='flex gap-4 rounded-[28px] bg-swirl-50 p-6'>
              <span className='flex size-9 shrink-0 items-center justify-center rounded-full bg-swirl-950 text-white'>
                <Check className='size-4' strokeWidth={2.5} />
              </span>
              <div>
                <h3 className='text-[17px] font-bold text-swirl-950'>{title}</h3>
                <p className={cn('mt-1', body, 'text-[15px] sm:text-[16px]')}>{text}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

function PassForm({ pass, onPassChange }: { pass: PassId | null; onPassChange: (id: PassId) => void }) {
  const id = useId();
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [country, setCountry] = useState('');
  const [showOnWall, setShowOnWall] = useState(true);
  const [wantsUpdates, setWantsUpdates] = useState(true);
  const [acknowledged, setAcknowledged] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const markStarted = useStartedOnce(useCallback(() => track(Events.passCheckoutStarted, { stage: 'form_focused' }), []));
  const chosen = passById(pass);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setError(null);
    if (fullName.trim().length < 2) return setError('Please enter your full name.');
    if (!EMAIL_PATTERN.test(email.trim())) return setError('Please check your email address.');
    if (!country) return setError('Please choose the country you live in.');
    if (!chosen) return setError('Please choose a pass.');
    if (!acknowledged) return setError('Please tick the last box to confirm you understand what you’re buying.');

    setBusy(true);
    try {
      const response = await fetch('/api/founding-supporters/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fullName: fullName.trim(),
          email: email.trim(),
          country,
          pass: chosen.id,
          showOnWall,
          wantsUpdates,
          acknowledged: true,
        }),
      });
      const reply = (await response.json().catch(() => ({}))) as { url?: string };
      if (!response.ok || !reply.url) {
        setError(
          response.status === 400
            ? 'Please check the form and try again.'
            : `We couldn’t open the checkout. Please try again, or email us at ${QUESTIONS_TO}.`,
        );
        setBusy(false);
        return;
      }
      track(Events.passCheckoutStarted, { stage: 'redirected', pass: chosen.id, price_dollars: chosen.price });
      window.location.assign(reply.url);
    } catch {
      setError(`We couldn’t open the checkout. Please try again, or email us at ${QUESTIONS_TO}.`);
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} onFocus={markStarted} noValidate className='mx-auto mt-8 max-w-lg'>
      <div className='flex flex-col gap-3 rounded-[28px] border border-white/10 bg-white/[0.06] p-3 backdrop-blur-md'>
        <div>
          <label htmlFor={`${id}-name`} className={labelClass}>
            Full name
          </label>
          <input
            id={`${id}-name`}
            className={inputClass}
            value={fullName}
            onChange={(event) => setFullName(event.target.value)}
            placeholder='Your full name'
            autoComplete='name'
            maxLength={120}
            required
          />
        </div>
        <div className='grid gap-3 sm:grid-cols-2'>
          <div>
            <label htmlFor={`${id}-email`} className={labelClass}>
              Email
            </label>
            <input
              id={`${id}-email`}
              className={inputClass}
              type='email'
              inputMode='email'
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder='you@example.com'
              autoComplete='email'
              maxLength={320}
              required
            />
          </div>
          <div>
            <span id={`${id}-country-label`} className={labelClass}>
              Country
            </span>
            <CountryPicker value={country} onChange={setCountry} labelId={`${id}-country-label`} />
          </div>
        </div>
        <fieldset>
          <legend className={labelClass}>Pass</legend>
          <div className='grid grid-cols-2 gap-2'>
            {PASSES.map((option) => {
              const selected = option.id === pass;
              return (
                <label
                  key={option.id}
                  className={cn(
                    'flex cursor-pointer flex-col rounded-[20px] px-4 py-3 transition-colors has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-peach-500',
                    selected ? 'bg-peach-500 text-[#1c110d]' : 'bg-white/10 text-white hover:bg-white/15',
                  )}
                >
                  <input
                    type='radio'
                    name={`${id}-pass`}
                    value={option.id}
                    checked={selected}
                    onChange={() => onPassChange(option.id)}
                    className='sr-only'
                  />
                  <span className='text-[14px] font-semibold'>{option.name}</span>
                  <span className='font-display text-[22px] font-semibold leading-tight'>{formatDollars(option.price)}</span>
                </label>
              );
            })}
          </div>
        </fieldset>

        <div className='border-t border-white/10 pt-2'>
          <CheckRow checked={showOnWall} onChange={setShowOnWall}>
            Show my name on the supporters wall
          </CheckRow>
          <CheckRow checked={wantsUpdates} onChange={setWantsUpdates}>
            Send me the monthly update
          </CheckRow>
          <CheckRow checked={acknowledged} onChange={setAcknowledged}>
            <span className='font-semibold text-white'>
              I understand I’m buying a Founding Supporter pass, not shares, and it brings no financial return
            </span>
          </CheckRow>
        </div>

        <SubmitButton
          busy={busy}
          label={chosen ? `Get my pass · ${formatDollars(chosen.price)}` : 'Get my pass'}
          busyLabel='Opening secure checkout…'
        />
        <p className='flex items-center justify-center gap-1.5 pb-1 text-[13px] font-medium text-white/55'>
          <Lock className='size-3.5' /> Card payment through Stripe’s secure checkout
        </p>
      </div>
      {error ? (
        <p role='alert' className='mt-3 text-center text-sm font-medium text-[#f6b9a0]'>
          {error}
        </p>
      ) : null}
    </form>
  );
}

function Confirmation({ firstName, passName }: { firstName: string | null; passName: string | null }) {
  return (
    <div className='mx-auto mt-8 max-w-lg'>
      <p
        role='status'
        className='flex items-start gap-3 rounded-2xl border border-white/10 bg-white/[0.06] px-5 py-4 text-left text-[16px] font-medium leading-relaxed text-white/90'
      >
        <CheckCircle2 className='mt-1 size-5 shrink-0 text-peach-500' />
        <span>
          You’re officially a Founding Supporter{firstName ? `, ${firstName}` : ''}.
          {passName ? ` Your ${passName} pass is confirmed and your receipt is on its way.` : ''} We’ll add your badge to
          your Freshman account, and your first update arrives next month.
        </span>
      </p>
      <button
        type='button'
        onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
        className='mx-auto mt-6 flex h-12 items-center justify-center rounded-full bg-peach-500 px-7 text-[15px] font-semibold text-[#1c110d] transition-colors hover:bg-peach-400'
      >
        Back to the page
      </button>
    </div>
  );
}

export function FoundingSupportersPage({ checkout }: { checkout: CheckoutReturn }) {
  const heroRef = useRef<HTMLElement>(null);
  const [pass, setPass] = useState<PassId | null>(null);
  const barVisible = useStickyBar(heroRef);
  const purchased = checkout?.status === 'success';

  useEffect(() => {
    track(Events.passPageViewed);
    if (checkout?.status === 'success') {
      track(Events.passPurchased, { pass: checkout.passName });
      // Land on the thank-you, and drop the session id from the address bar.
      window.history.replaceState(null, '', window.location.pathname);
      window.setTimeout(() => scrollToId(FORM_ID), 50);
    }
  }, [checkout]);

  const goForm = useCallback(() => scrollToId(FORM_ID), []);
  const choose = useCallback((id: PassId) => {
    setPass(id);
    track(Events.passChosen, { pass: id });
    scrollToId(FORM_ID);
  }, []);

  return (
    <>
      <main className='overflow-x-clip bg-white'>
        <Hero
          heroRef={heroRef}
          badge='Founding Supporters'
          subhead='Freshman is an AI tutor that turns a student’s own course notes into a daily study plan, quizzes them and explains what they missed. We’re a small African-led team. Become a Founding Supporter: get early access, a badge and your name on our wall, and help keep Freshman running while we grow.'
          cta='Become a Founding Supporter'
          trust='A Founding Supporter pass, not a stake. No shares, no financial return. Just early access, your name on the wall, and a front-row seat as we build.'
          onCta={goForm}
        />
        <Story />
        <WhatFreshmanDoes />
        <WhereMoneyGoes
          headline='Your pass keeps Freshman running.'
          intro='Every Founding Supporter pass goes straight into the product. Freshman runs on AI, and every quiz, plan and explanation costs us a little in computing. Right now, our team pays those costs out of pocket so students can keep studying. Your pass takes that weight off and buys us time to get Freshman right.'
          monthlyCost={MONTHLY_COST}
        />
        <PassCards onChoose={choose} />
        <InYourPass />
        <Team />
        <Faq items={FAQ} />
        <FormBand
          title={purchased ? 'Thank you.' : 'Help us prove a great tutor can come from anywhere.'}
          lead={purchased ? 'Welcome to Freshman’s first Founding Supporters.' : 'Become one of Freshman’s first Founding Supporters.'}
          footer={
            <>
              <p>
                Founding Supporter passes are sold by {COMPANY}. A pass is a purchase of the perks described above. It is not
                an investment, a charitable donation or tax-deductible.
              </p>
              <p className='mt-2'>
                <a href='#refunds' className='underline underline-offset-4 hover:text-white/80'>
                  Refund policy
                </a>
                {' · '}
                <Link href='/terms' className='underline underline-offset-4 hover:text-white/80'>
                  Terms
                </Link>
              </p>
            </>
          }
        >
          {checkout?.status === 'cancelled' && !purchased ? (
            <p className='mx-auto mt-6 max-w-lg rounded-2xl bg-white/[0.06] px-5 py-3 text-center text-[15px] font-medium text-white/80'>
              Checkout was cancelled and nothing was charged. You can try again below whenever you’re ready.
            </p>
          ) : null}
          {purchased ? (
            <Confirmation firstName={checkout.firstName} passName={checkout.passName} />
          ) : (
            <PassForm pass={pass} onPassChange={setPass} />
          )}
        </FormBand>
      </main>
      {purchased ? null : (
        <StickyBar visible={barVisible} text={`Passes from ${formatDollars(cheapest.price)}.`} label='Get a pass' onClick={goForm} />
      )}
    </>
  );
}
