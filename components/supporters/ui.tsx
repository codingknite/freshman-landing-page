'use client';

import Image from 'next/image';
import { useCallback, useEffect, useRef, useState } from 'react';
import * as Accordion from '@radix-ui/react-accordion';
import { ArrowRight, Minus, Plus } from 'lucide-react';
import { PROOF, TEAM } from '@/lib/supporters';
import { cn } from '@/lib/utils';

/**
 * Shared pieces of the two supporter pages (/back-freshman and
 * /founding-supporters): white surfaces, warm brown bands, and the deep brown
 * for the two places that matter most (the offer, and the form at the end).
 */

export const FORM_ID = 'get-your-pass';
export const HOW_ID = 'how-it-works';

export const body = 'text-[16px] leading-[1.6] text-swirl-800 sm:text-[17px]';
export const h2 = 'font-display text-[30px] font-semibold leading-[1.1] tracking-[-0.02em] text-swirl-950 sm:text-[40px]';
/** White, no border, soft lift: the bento look. */
export const card = 'rounded-[28px] bg-white shadow-[0_1px_2px_rgba(45,32,29,.06),0_22px_44px_-20px_rgba(45,32,29,.3)]';

export const inputClass =
  'h-12 w-full rounded-full bg-white px-5 text-[15px] font-medium text-swirl-950 placeholder:text-swirl-500 focus:outline-none focus-visible:ring-2 focus-visible:ring-peach-500';
export const labelClass = 'mb-1.5 block pl-5 text-[13px] font-semibold text-white/75';

export function scrollToId(id: string) {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.getElementById(id)?.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
}

// --- Small pieces ------------------------------------------------------------

export function CtaButton({
  label,
  onClick,
  tone = 'dark',
  className,
}: {
  label: string;
  onClick: () => void;
  tone?: 'dark' | 'peach';
  className?: string;
}) {
  return (
    <button
      type='button'
      onClick={onClick}
      className={cn(
        'group inline-flex h-[52px] items-center justify-center gap-2 rounded-full px-7 text-[16px] font-bold transition-[background-color,transform] active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2',
        tone === 'dark'
          ? 'bg-swirl-950 text-white hover:bg-swirl-800 focus-visible:outline-swirl-950'
          : 'bg-peach-500 text-[#1c110d] hover:bg-peach-400 focus-visible:outline-white',
        className,
      )}
    >
      {label}
      <ArrowRight className='size-4 transition-transform group-hover:translate-x-0.5' />
    </button>
  );
}

export function CheckRow({
  checked,
  onChange,
  children,
}: {
  checked: boolean;
  onChange: (value: boolean) => void;
  children: React.ReactNode;
}) {
  return (
    <label className='flex cursor-pointer items-start gap-3 px-2 py-1.5 text-[14px] leading-snug text-white/80'>
      <input
        type='checkbox'
        checked={checked}
        onChange={(event) => onChange(event.target.checked)}
        className='mt-px size-[18px] shrink-0 cursor-pointer accent-peach-500'
      />
      <span>{children}</span>
    </label>
  );
}

export function SubmitButton({ busy, label, busyLabel }: { busy: boolean; label: string; busyLabel: string }) {
  return (
    <button
      type='submit'
      disabled={busy}
      className='mt-1 inline-flex h-12 w-full items-center justify-center gap-2 rounded-full bg-peach-500 px-6 text-[15px] font-semibold text-[#1c110d] transition-colors hover:bg-peach-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white disabled:opacity-70'
    >
      {busy ? busyLabel : label}
      {busy ? null : <ArrowRight className='size-4' />}
    </button>
  );
}

/** A field people never see; bots fill it in. */
export function Honeypot({ value, onChange }: { value: string; onChange: (value: string) => void }) {
  return (
    <div aria-hidden className='absolute -left-[9999px] h-0 w-0 overflow-hidden'>
      <label>
        Website
        <input tabIndex={-1} autoComplete='off' value={value} onChange={(event) => onChange(event.target.value)} />
      </label>
    </div>
  );
}

// --- Sections ----------------------------------------------------------------

export function Hero({
  heroRef,
  badge,
  subhead,
  cta,
  trust,
  onCta,
}: {
  heroRef: React.RefObject<HTMLElement | null>;
  badge: string;
  subhead: string;
  cta: string;
  trust: string;
  onCta: () => void;
}) {
  return (
    <section ref={heroRef} className='relative isolate overflow-hidden bg-white'>
      <div className='pointer-events-none absolute inset-x-0 top-0 -z-10 h-[520px] bg-[radial-gradient(ellipse_at_80%_0%,rgba(240,164,108,.28),transparent_60%)]' />
      <header className='mx-auto flex h-[72px] w-full max-w-6xl items-center justify-between px-4 sm:px-6'>
        <Image src='/freshman-text.png' alt='Freshman' width={1226} height={123} className='h-[12px] w-auto' priority />
        <span className='rounded-full bg-swirl-950 px-3.5 py-1.5 text-[12px] font-semibold uppercase tracking-[0.12em] text-white'>
          {badge}
        </span>
      </header>
      <div className='mx-auto grid max-w-6xl items-center gap-8 px-4 pb-16 pt-4 sm:px-6 md:pb-24 md:pt-10 lg:grid-cols-[1.05fr_1fr] lg:gap-14'>
        <div className='order-2 lg:order-1'>
          <h1 className='text-balance font-display text-[40px] font-semibold leading-[1.04] tracking-[-0.02em] text-swirl-950 sm:text-[56px]'>
            Built in Africa. For every student who studies alone.
          </h1>
          <p className={cn('mt-5 max-w-xl', body)}>{subhead}</p>
          <div className='mt-7 flex flex-col items-stretch gap-x-6 gap-y-2 sm:flex-row sm:items-center'>
            <CtaButton label={cta} onClick={onCta} />
            <a
              href={`#${HOW_ID}`}
              className='flex min-h-11 items-center justify-center text-[15px] font-semibold text-swirl-900 underline decoration-swirl-300 underline-offset-[6px] hover:text-swirl-950 sm:justify-start'
            >
              See how it works
            </a>
          </div>
          <p className='mt-5 max-w-xl rounded-2xl bg-swirl-50 px-5 py-4 text-[14px] font-medium leading-relaxed text-swirl-800 sm:text-[15px]'>
            {trust}
          </p>
        </div>
        <div className='order-1 lg:order-2'>
          <Image
            src='/fundraiser/ILL-1.png'
            alt='A family looks at a laptop together while Freshy waves.'
            width={1536}
            height={1024}
            sizes='(min-width: 1024px) 560px, 100vw'
            priority
            className='h-auto w-full rounded-[32px] shadow-[0_30px_60px_-30px_rgba(45,32,29,.45)]'
          />
        </div>
      </div>
    </section>
  );
}

export function Story() {
  return (
    <section className='bg-swirl-100 px-4 py-[72px] sm:px-6 md:py-28'>
      <div className='mx-auto grid max-w-6xl items-center gap-8 lg:grid-cols-2 lg:gap-14'>
        <div>
          <h2 className={h2}>Talent is everywhere. Good tutoring isn’t.</h2>
          <div className={cn('mt-5 space-y-4', body)}>
            <p>
              Across Africa, millions of students are bright, ambitious and studying on their own. No private tutor, no
              study group, no one to tell them what will be on the exam. Many of us on the team were those students.
            </p>
            <p>
              So we learned what works the hard way: a clear plan, testing yourself instead of rereading, and coming back
              to a topic just before you forget it. Learning science has known this for decades. Most students have simply
              never had it handed to them.
            </p>
            <p>
              Freshman puts that method in every student’s pocket. A student adds their own course notes, and Freshman
              builds the plan, asks the questions and explains the gaps, like the tutor most students never get.
            </p>
            <p>
              We built it in Africa, and we built it for everyone. Today, students in the US, Canada, Europe and Asia use
              it. We think the next great study tool can come from the continent with the youngest population on earth,
              and we intend to prove it.
            </p>
          </div>
        </div>
        <Image
          src='/fundraiser/ILL-8.png'
          alt='A student walks to school with Freshy peeking out of her backpack.'
          width={1374}
          height={1145}
          sizes='(min-width: 1024px) 560px, 100vw'
          className='h-auto w-full'
        />
      </div>
    </section>
  );
}

export function WhatFreshmanDoes() {
  return (
    <section id={HOW_ID} className='scroll-mt-0 bg-white px-4 py-[72px] sm:px-6 md:py-28'>
      <div className='mx-auto grid max-w-6xl items-center gap-8 lg:grid-cols-2 lg:gap-14'>
        <Image
          src='/fundraiser/ILL-2.png'
          alt='Freshy turns a tired student’s messy pile of notes into a neat study plan.'
          width={1536}
          height={1024}
          sizes='(min-width: 1024px) 560px, 100vw'
          className='h-auto w-full rounded-[32px] shadow-[0_30px_60px_-30px_rgba(45,32,29,.45)]'
        />
        <div>
          <h2 className={h2}>Your notes in. A study plan out.</h2>
          <ol className='mt-6 flex flex-col gap-4'>
            {[
              ['Add your class notes.', 'Slides, PDFs, a syllabus, whatever the course gives you.'],
              ['Get a plan to exam day.', 'Freshman tells you what to study each day, right up to the exam.'],
              [
                'Get tested, not just told.',
                'Quizzes and flashcards check what you remember, and the tutor explains what you missed.',
              ],
            ].map(([title, text], index) => (
              <li key={title} className='flex gap-4'>
                <span className='flex size-9 shrink-0 items-center justify-center rounded-full bg-swirl-950 text-[15px] font-bold text-white'>
                  {index + 1}
                </span>
                <p className={cn('pt-1', body)}>
                  <strong className='text-swirl-950'>{title}</strong> {text}
                </p>
              </li>
            ))}
          </ol>
          <p className='mt-6 text-[15px] font-medium text-swirl-700'>
            It works on phone and computer: Mac, Windows, iPhone and Android.
          </p>
        </div>
      </div>
      <div className='mx-auto mt-10 grid max-w-6xl gap-4 md:mt-14 md:grid-cols-3'>
        {PROOF.map((fact) => (
          <div key={fact.rest} className={cn(card, 'p-6 sm:p-7')}>
            <p className='font-display text-[26px] font-semibold leading-[1.15] tracking-[-0.01em] text-swirl-950 sm:text-[30px]'>
              {fact.strong}
            </p>
            <p className='mt-2 text-[15px] font-medium leading-snug text-swirl-700 sm:text-[16px]'>{fact.rest}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

export function WhereMoneyGoes({ headline, intro, monthlyCost }: { headline: string; intro: string; monthlyCost: number }) {
  const items = [
    {
      src: '/fundraiser/ILL-6.png',
      alt: 'Freshy holds a small umbrella over a little seedling.',
      width: 1254,
      height: 1254,
      title: 'Keeping the tutor running',
      text: `AI and hosting costs, about $${monthlyCost} a month today.`,
    },
    {
      src: '/fundraiser/ILL-3a.png',
      alt: 'Freshy, wearing headphones, listens to a student on a video call and takes notes.',
      width: 1536,
      height: 1024,
      title: 'Listening to students',
      text: 'Short calls and surveys, with a small thank-you gift card for each student.',
    },
    {
      src: '/fundraiser/ILL-3b.png',
      alt: 'A student films themselves with a phone while Freshy gives a thumbs up.',
      width: 1374,
      height: 1145,
      title: 'Reaching more students',
      text: 'Working with student creators who share Freshman on TikTok and Instagram.',
    },
  ];
  return (
    <section className='bg-swirl-100 px-4 py-[72px] sm:px-6 md:py-28'>
      <div className='mx-auto max-w-2xl text-center'>
        <h2 className={h2}>{headline}</h2>
        <p className={cn('mt-5', body)}>{intro}</p>
      </div>
      <div className='mx-auto mt-10 grid max-w-6xl gap-5 md:mt-14 md:grid-cols-3'>
        {items.map((item) => (
          <div key={item.title} className={cn(card, 'flex flex-col overflow-hidden')}>
            <div className='bg-peach-50'>
              <Image
                src={item.src}
                alt={item.alt}
                width={item.width}
                height={item.height}
                sizes='(min-width: 768px) 360px, 100vw'
                className='aspect-[4/3] w-full object-contain p-4'
              />
            </div>
            <div className='flex flex-1 flex-col p-6'>
              <h3 className='text-[18px] font-bold text-swirl-950'>{item.title}</h3>
              <p className='mt-2 flex-1 text-[15px] leading-[1.55] text-swirl-800 sm:text-[16px]'>{item.text}</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

const TEAM_TILT = ['md:-rotate-[4deg] md:translate-y-4', 'md:rotate-[3deg] md:-translate-y-2', 'md:-rotate-[2deg] md:translate-y-3', 'md:rotate-[4deg] md:-translate-y-1'];
const TEAM_DISC = ['bg-peach-100', 'bg-peach-300', 'bg-[#e9c3ae]', 'bg-[#dcae97]'];

export function Team() {
  return (
    <section className='relative isolate overflow-hidden bg-swirl-50 px-4 py-[72px] sm:px-6 md:py-28'>
      <div className='pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_50%_60%,rgba(240,164,108,.22),transparent_60%)]' />
      <div className='mx-auto max-w-2xl text-center'>
        <h2 className={h2}>An African-led team, working across three countries.</h2>
        <p className={cn('mt-5', body)}>
          We’re a small team that met through a shared belief: every student deserves a great tutor. Freshman is built
          mostly in East Africa, with team members in Kampala, Nairobi and Copenhagen.
        </p>
      </div>
      <ul className='mx-auto mt-10 grid max-w-md gap-5 sm:max-w-3xl sm:grid-cols-2 md:mt-16 lg:max-w-6xl lg:grid-cols-4'>
        {TEAM.map((person, index) => (
          <li
            key={person.name}
            className={cn(
              card,
              'flex flex-col items-center rounded-[32px] px-6 pb-7 pt-6 text-center transition-transform duration-300 md:hover:-translate-y-2 md:hover:rotate-0',
              TEAM_TILT[index % 4],
            )}
          >
            <span className={cn('block aspect-square w-full max-w-[150px] overflow-hidden rounded-full', TEAM_DISC[index % 4])}>
              <Image
                src={person.photo}
                alt={`${person.name}, ${person.role} at Freshman`}
                width={1254}
                height={1254}
                sizes='150px'
                className='size-full object-cover'
              />
            </span>
            <p className='mt-4 text-[20px] font-bold text-swirl-950 md:text-[22px]'>{person.name}</p>
            <p className='mt-2 rounded-full bg-swirl-50 px-3 py-1 text-[13px] font-semibold text-swirl-800'>{person.role}</p>
            <p className='mt-3 text-[14px] font-semibold text-swirl-900'>📍 {person.location}</p>
            <p className='mt-2 text-[15px] leading-[1.5] text-swirl-800'>{person.line}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}

export type FaqItem = { q: string; a: React.ReactNode; id?: string };

export function Faq({ items }: { items: FaqItem[] }) {
  return (
    <section className='bg-white px-4 py-[72px] sm:px-6 md:py-28'>
      <div className='mx-auto max-w-2xl'>
        <h2 className={cn(h2, 'text-center')}>Questions people ask</h2>
        <Accordion.Root type='multiple' className='mt-8 flex flex-col gap-2.5'>
          {items.map((item) => (
            <Accordion.Item
              key={item.q}
              id={item.id}
              value={item.q}
              className='group scroll-mt-6 rounded-[20px] bg-swirl-50 px-5 data-[state=open]:bg-swirl-100 sm:px-6'
            >
              <Accordion.Header>
                <Accordion.Trigger className='flex min-h-14 w-full items-center justify-between gap-6 py-4 text-left text-[16px] font-bold text-swirl-950 sm:text-[17px]'>
                  {item.q}
                  <Plus className='size-5 shrink-0 text-swirl-800 group-data-[state=open]:hidden' strokeWidth={2} />
                  <Minus className='hidden size-5 shrink-0 text-swirl-800 group-data-[state=open]:block' strokeWidth={2} />
                </Accordion.Trigger>
              </Accordion.Header>
              <Accordion.Content className='pb-5 text-[15px] leading-[1.6] text-swirl-800 sm:text-[16px]'>
                {item.a}
              </Accordion.Content>
            </Accordion.Item>
          ))}
        </Accordion.Root>
      </div>
    </section>
  );
}

/** The deep-brown closing band that holds the form. */
export function FormBand({
  title,
  lead,
  children,
  footer,
}: {
  title: string;
  lead: string;
  children: React.ReactNode;
  footer: React.ReactNode;
}) {
  return (
    <section id={FORM_ID} className='relative isolate scroll-mt-0 overflow-hidden bg-[#140d0b] px-4 py-[72px] text-white sm:px-6 md:py-28'>
      <div className='pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_50%_45%,rgba(240,164,108,.2),transparent_65%)]' />
      <div className='mx-auto max-w-lg text-center'>
        <h2 className='text-balance font-display text-[32px] font-semibold leading-[1.08] tracking-[-0.02em] sm:text-5xl'>{title}</h2>
        <p className='mt-4 text-pretty text-[16px] font-medium leading-[1.55] text-white/70 sm:text-[17px]'>{lead}</p>
      </div>
      {children}
      <div className='mx-auto mt-10 max-w-lg text-center text-[13px] leading-relaxed text-white/50'>{footer}</div>
    </section>
  );
}

// --- Page behaviour ----------------------------------------------------------

/** The phone's sticky bar shows after the hero has gone, until the form is on screen. */
export function useStickyBar(heroRef: React.RefObject<HTMLElement | null>) {
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const hero = heroRef.current;
    const form = document.getElementById(FORM_ID);
    if (!hero || !form) return;
    const state = { hero: true, form: false };
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (entry.target === hero) state.hero = entry.isIntersecting;
        else state.form = entry.isIntersecting;
      }
      setVisible(!state.hero && !state.form);
    });
    observer.observe(hero);
    observer.observe(form);
    return () => observer.disconnect();
  }, [heroRef]);
  return visible;
}

export function StickyBar({ visible, text, label, onClick }: { visible: boolean; text: string; label: string; onClick: () => void }) {
  return (
    <div
      className={cn(
        'fixed inset-x-0 bottom-0 z-30 bg-[#1c1311] px-4 pb-[calc(env(safe-area-inset-bottom)+0.75rem)] pt-3 text-white shadow-[0_-12px_30px_-12px_rgba(28,19,17,.5)] transition-transform duration-300 md:hidden',
        visible ? 'translate-y-0' : 'translate-y-full',
      )}
      aria-hidden={!visible}
    >
      <div className='flex items-center gap-4'>
        <p className='min-w-0 flex-1 text-[14px] font-medium leading-snug text-white/75'>{text}</p>
        <CtaButton tone='peach' className='h-11 shrink-0 px-5 text-[15px]' label={label} onClick={onClick} />
      </div>
    </div>
  );
}

/** Tracks once, the first time any field in a form gets focus. */
export function useStartedOnce(onStart: () => void) {
  const started = useRef(false);
  return useCallback(() => {
    if (started.current) return;
    started.current = true;
    onStart();
  }, [onStart]);
}
