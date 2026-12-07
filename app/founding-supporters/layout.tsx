import { unlistedMetadata } from '@/lib/supporters-metadata';

export const metadata = unlistedMetadata(
  'Become a Founding Supporter of Freshman',
  'Get a Founding Supporter pass: early access, a badge and your name on our wall, and help keep Freshman running.',
);

/** joinfreshman.com/founding-supporters: outside the language routes, the site's nav and the sitemap. */
export default function FoundingSupportersLayout({ children }: { children: React.ReactNode }) {
  return <div className='min-h-svh bg-white text-swirl-950'>{children}</div>;
}
