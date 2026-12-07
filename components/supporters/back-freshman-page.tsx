'use client';

import { useCallback, useEffect, useId, useRef, useState } from 'react';
import { CheckCircle2, Mail } from 'lucide-react';
import { Events, track } from '@/lib/analytics';
import {
  COMPANY,
  EMAIL_PATTERN,
  formatDollars,
  MAX_CONTRIBUTION,
  MIN_CONTRIBUTION,
  MONTHLY_COST,
  QUESTIONS_TO,
  SUGGESTED_AMOUNTS,
} from '@/lib/supporters';
import { cn } from '@/lib/utils';
import { CountryPicker } from './country-picker';
import {
  CheckRow,
  Faq,
  FORM_ID,
  FormBand,
  Hero,
  Honeypot,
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
 * joinfreshman.com/back-freshman: people back Freshman with a contribution.
 * The form at the end sends the pledge to the team by email; nothing is
 * charged on this page.
 */

const FAQ = [
  {
    q: 'What is Freshman, in one line?',
    a: 'An AI tutor that turns a student’s own course notes into a study plan, quizzes and explanations, right up to exam day.',
  },
  {
    q: 'What does my contribution pay for?',
    a: `Mostly the AI and hosting that keep Freshman running, about $${MONTHLY_COST} a month today. The rest goes to talking with students and reaching more of them. We send a monthly update showing how we spent it.`,
  },
  {
    q: 'Do I get anything back?',
    a: 'No financial return. You get our monthly updates, early access to new features, and our real gratitude.',
  },
  {
    q: 'Is this a charity donation?',
    a: 'No. Freshman is a company, so contributions aren’t tax-deductible. Think of it as backing a team you believe in, early.',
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
    q: 'What’s the smallest amount I can give?',
    a: `${formatDollars(MIN_CONTRIBUTION)}. Every contribution helps, and we thank every backer by name, unless you’d rather stay anonymous.`,
  },
  {
    q: 'I have another question.',
    a: (
      <>
        Email us at{' '}
        <a className='font-semibold underline underline-offset-4' href={`mailto:${QUESTIONS_TO}`}>
          {QUESTIONS_TO}
        </a>
        .
      </>
    ),
  },
];

function Amounts({ onPick }: { onPick: (dollars: number | null) => void }) {
  return (
    <section className='relative isolate overflow-hidden bg-[#140d0b] px-4 py-[72px] text-white sm:px-6 md:py-28'>
      <div className='pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_15%_20%,rgba(240,164,108,.18),transparent_55%)]' />
      <div className='mx-auto max-w-6xl'>
        <div className='max-w-2xl'>
          <h2 className='font-display text-[30px] font-semibold leading-[1.1] tracking-[-0.02em] sm:text-[40px]'>
            Pick what you’d like to cover
          </h2>
          <p className='mt-5 text-[16px] leading-[1.6] text-white/75 sm:text-[17px]'>
            Each amount is tied to something concrete. Any amount helps.
          </p>
        </div>
        <div className='mt-10 grid gap-4 md:grid-cols-3'>
          {SUGGESTED_AMOUNTS.map((option) => (
            <button
              key={option.dollars}
              type='button'
              onClick={() => onPick(option.dollars)}
              className='group flex flex-col rounded-[28px] border border-white/10 bg-white/[0.06] p-6 text-left transition-colors hover:bg-white/[0.1] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-peach-400 sm:p-7'
            >
              <span className='font-display text-[40px] font-semibold leading-none text-peach-400 sm:text-[48px]'>
                {formatDollars(option.dollars)}
              </span>
              <span className='mt-3 flex-1 text-[16px] font-medium leading-snug text-white/80'>{option.text}</span>
              <span className='mt-6 text-[15px] font-semibold text-white underline decoration-white/30 underline-offset-[6px] group-hover:decoration-white'>
                Back with {formatDollars(option.dollars)}
              </span>
            </button>
          ))}
          <button
            type='button'
            onClick={() => onPick(null)}
            className='group flex flex-col rounded-[28px] bg-white p-6 text-left text-swirl-950 transition-transform hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-peach-400 sm:p-7'
          >
            <span className='font-display text-[40px] font-semibold leading-none sm:text-[48px]'>Your amount</span>
            <span className='mt-3 flex-1 text-[16px] font-medium leading-snug text-swirl-800'>
              Any amount helps, from {formatDollars(MIN_CONTRIBUTION)}.
            </span>
            <span className='mt-6 text-[15px] font-semibold underline decoration-swirl-300 underline-offset-[6px] group-hover:decoration-swirl-950'>
              Choose an amount
            </span>
          </button>
        </div>
        <div className='mt-4 flex gap-4 rounded-[28px] bg-white/[0.06] p-6 sm:p-7'>
          <span className='flex size-10 shrink-0 items-center justify-center rounded-full bg-peach-500 text-[#1c110d]'>
            <Mail className='size-[18px]' />
          </span>
          <div>
            <h3 className='text-[18px] font-bold'>What backers get</h3>
            <p className='mt-1.5 text-[15px] leading-[1.55] text-white/75 sm:text-[16px]'>
              A short monthly email on what we learned and how we spent the money, your name on our supporters wall (if
              you’d like), and early access to new features.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

function PledgeForm({
  amount,
  onAmountChange,
  amountRef,
}: {
  amount: string;
  onAmountChange: (value: string) => void;
  amountRef: React.RefObject<HTMLInputElement | null>;
}) {
  const id = useId();
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [country, setCountry] = useState('');
  const [showOnWall, setShowOnWall] = useState(true);
  const [wantsUpdates, setWantsUpdates] = useState(true);
  const [acknowledged, setAcknowledged] = useState(false);
  const [website, setWebsite] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const markStarted = useStartedOnce(useCallback(() => track(Events.backPledgeStarted), []));

  const dollars = Number(amount);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setError(null);
    if (fullName.trim().length < 2) return setError('Please enter your full name.');
    if (!EMAIL_PATTERN.test(email.trim())) return setError('Please check your email address.');
    if (!country) return setError('Please choose the country you live in.');
    if (!amount || !Number.isInteger(dollars)) return setError('Please enter a whole number of dollars.');
    if (dollars < MIN_CONTRIBUTION) return setError(`The smallest amount is ${formatDollars(MIN_CONTRIBUTION)}.`);
    if (dollars > MAX_CONTRIBUTION) return setError(`Please enter at most ${formatDollars(MAX_CONTRIBUTION)}.`);
    if (!acknowledged) return setError('Please tick the last box to confirm you understand this is a contribution.');

    setBusy(true);
    try {
      const response = await fetch('/api/back-freshman', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fullName: fullName.trim(),
          email: email.trim(),
          country,
          amount: dollars,
          showOnWall,
          wantsUpdates,
          acknowledged: true,
          website,
        }),
      });
      if (!response.ok) {
        setError(
          response.status === 400
            ? 'Please check the form and try again.'
            : `Something went wrong on our side. Please try again, or email us at ${QUESTIONS_TO}.`,
        );
        return;
      }
      setDone(true);
      track(Events.backPledgeSubmitted, { amount_dollars: dollars, wants_updates: wantsUpdates, show_on_wall: showOnWall });
    } catch {
      setError(`Something went wrong on our side. Please try again, or email us at ${QUESTIONS_TO}.`);
    } finally {
      setBusy(false);
    }
  }

  if (done) {
    return (
      <div className='mx-auto mt-8 max-w-lg'>
        <p
          role='status'
          className='flex items-start gap-3 rounded-2xl border border-white/10 bg-white/[0.06] px-5 py-4 text-left text-[16px] font-medium leading-relaxed text-white/90'
        >
          <CheckCircle2 className='mt-1 size-5 shrink-0 text-peach-500' />
          Thank you. You’ve just made Freshman a little more possible. Your first update arrives next month.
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

  return (
    <form onSubmit={submit} onFocus={markStarted} noValidate className='relative mx-auto mt-8 max-w-lg'>
      <Honeypot value={website} onChange={setWebsite} />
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
        <div className='grid gap-3 sm:grid-cols-2'>
          <div>
            <span id={`${id}-country-label`} className={labelClass}>
              Country
            </span>
            <CountryPicker value={country} onChange={setCountry} labelId={`${id}-country-label`} />
          </div>
          <div>
            <label htmlFor={`${id}-amount`} className={labelClass}>
              Amount
            </label>
            <div className='relative'>
              <span className='pointer-events-none absolute left-5 top-1/2 -translate-y-1/2 text-[15px] font-semibold text-swirl-800'>
                $
              </span>
              <input
                ref={amountRef}
                id={`${id}-amount`}
                className={cn(inputClass, 'pl-9 tabular-nums')}
                inputMode='numeric'
                value={amount}
                onChange={(event) => onAmountChange(event.target.value.replace(/[^\d]/g, '').slice(0, 6))}
                placeholder={String(MIN_CONTRIBUTION)}
                required
              />
            </div>
          </div>
        </div>
        <div className='flex flex-wrap gap-2 px-2'>
          {[25, 50, 100, MONTHLY_COST].map((value) => (
            <button
              key={value}
              type='button'
              onClick={() => onAmountChange(String(value))}
              className={cn(
                'h-9 rounded-full px-4 text-[14px] font-semibold transition-colors',
                dollars === value ? 'bg-peach-500 text-[#1c110d]' : 'bg-white/10 text-white hover:bg-white/15',
              )}
            >
              {formatDollars(value)}
            </button>
          ))}
        </div>

        <div className='border-t border-white/10 pt-2'>
          <CheckRow checked={showOnWall} onChange={setShowOnWall}>
            Show my name on the supporters wall
          </CheckRow>
          <CheckRow checked={wantsUpdates} onChange={setWantsUpdates}>
            Send me the monthly update
          </CheckRow>
          <CheckRow checked={acknowledged} onChange={setAcknowledged}>
            <span className='font-semibold text-white'>
              I understand this is a contribution, with no shares or financial return
            </span>
          </CheckRow>
        </div>

        <SubmitButton busy={busy} label='Back Freshman' busyLabel='Sending…' />
      </div>
      {error ? (
        <p role='alert' className='mt-3 text-center text-sm font-medium text-[#f6b9a0]'>
          {error}
        </p>
      ) : null}
    </form>
  );
}

export function BackFreshmanPage() {
  const heroRef = useRef<HTMLElement>(null);
  const amountRef = useRef<HTMLInputElement>(null);
  const [amount, setAmount] = useState('');
  const barVisible = useStickyBar(heroRef);

  useEffect(() => {
    track(Events.backPageViewed);
  }, []);

  const goForm = useCallback(() => scrollToId(FORM_ID), []);
  const pickAmount = useCallback((dollars: number | null) => {
    setAmount(dollars ? String(dollars) : '');
    scrollToId(FORM_ID);
    if (!dollars) window.setTimeout(() => amountRef.current?.focus({ preventScroll: true }), 500);
  }, []);

  return (
    <>
      <main className='overflow-x-clip bg-white'>
        <Hero
          heroRef={heroRef}
          badge='Supporters'
          subhead='Freshman is an AI tutor that turns a student’s own course notes into a daily study plan, quizzes them and explains what they missed. We’re a small African-led team, and we’re asking the people who believe in us to help keep it running while we grow.'
          cta='Back Freshman'
          trust='No shares, no returns, no catch. Just your help getting a good idea off the ground.'
          onCta={goForm}
        />
        <Story />
        <WhatFreshmanDoes />
        <WhereMoneyGoes
          headline='Small team. Real costs. Every dollar shows up in the product.'
          intro='Freshman runs on AI, and every quiz, plan and explanation costs us a little in computing. Right now, our team pays those costs out of pocket so students can keep studying. Your contribution takes that weight off and buys us time to get Freshman right.'
          monthlyCost={MONTHLY_COST}
        />
        <Amounts onPick={pickAmount} />
        <Team />
        <Faq items={FAQ} />
        <FormBand
          title='Help us prove a great tutor can come from anywhere.'
          lead='Tell us who you are and how much you’d like to contribute. We’ll take it from there.'
          footer={
            <p>
              Freshman is built by {COMPANY}. Contributions support the company’s work and are not an investment, a donation
              to a charity or tax-deductible.
            </p>
          }
        >
          <PledgeForm amount={amount} onAmountChange={setAmount} amountRef={amountRef} />
        </FormBand>
      </main>
      <StickyBar visible={barVisible} text='Help keep Freshman running.' label='Back Freshman' onClick={goForm} />
    </>
  );
}
