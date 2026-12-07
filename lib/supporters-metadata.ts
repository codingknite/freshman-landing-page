import type { Metadata } from 'next';

/** Open to anyone with the link, but never in search results, the sitemap or the site's nav. */
export function unlistedMetadata(title: string, description: string): Metadata {
  return {
    title: { absolute: title },
    description,
    robots: { index: false, follow: false, nocache: true, googleBot: { index: false, follow: false, noimageindex: true } },
    openGraph: { title, description },
    twitter: { card: 'summary', title, description },
    alternates: { canonical: null },
  };
}
