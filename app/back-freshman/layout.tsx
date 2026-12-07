import { unlistedMetadata } from '@/lib/supporters-metadata';

export const metadata = unlistedMetadata(
  'Back Freshman',
  'Freshman is an African-led AI tutor for every student who studies alone. Help keep it running while we grow.',
);

/** joinfreshman.com/back-freshman: outside the language routes, the site's nav and the sitemap. */
export default function BackFreshmanLayout({ children }: { children: React.ReactNode }) {
  return <div className='min-h-svh bg-white text-swirl-950'>{children}</div>;
}
