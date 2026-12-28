import type { Metadata } from "next";

export const SITE_URL = "https://www.atharvdange.com";
export const SITE_NAME = "Atharv Dange Portfolio";

export interface ShareImage {
  url: string;
  alt: string;
  width?: number;
  height?: number;
}

export const DEFAULT_SHARE_IMAGE: ShareImage = {
  url: "/og-image.png",
  width: 1200,
  height: 630,
  alt: "Atharv Dange, Full Stack Engineer and React Native developer",
};

/** Uses a page's own cover when it has one, and the site image otherwise. */
export function shareImage(cover: string | undefined, alt: string): ShareImage {
  return cover ? { url: cover, alt } : DEFAULT_SHARE_IMAGE;
}

interface PageSeo {
  title: string;
  description: string;
  path: string;
}

/** Metadata for an index page. Next.js replaces openGraph and twitter whole, so each page sets both. */
export function pageMetadata({ title, description, path }: PageSeo): Metadata {
  const shareTitle = `${title} | Atharv Dange`;
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: {
      type: "website",
      locale: "en_US",
      siteName: SITE_NAME,
      url: `${SITE_URL}${path}`,
      title: shareTitle,
      description,
      images: [DEFAULT_SHARE_IMAGE],
    },
    twitter: {
      card: "summary_large_image",
      title: shareTitle,
      description,
      images: [DEFAULT_SHARE_IMAGE],
    },
  };
}
