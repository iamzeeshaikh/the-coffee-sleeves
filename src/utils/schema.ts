/**
 * JSON-LD builders.
 *
 * Every page used to inline its own graphs, which is how the site ended up
 * with Organization and WebSite on the homepage only and no FAQPage anywhere
 * despite rendering FAQs on both the /faq page and every product page.
 *
 * Ratings: the old WordPress site emitted a 5/5 aggregateRating (one review)
 * on its product pages. It is restored like-for-like from
 * src/data/legacy-ratings.json, only on the product URLs the old site had.
 * The old Review node is not reproduced because its text and date were never
 * recorded. Ratings stay (owner, 2026-11-02).
 */
import site from '../data/site.json';
import legacyRatings from '../data/legacy-ratings.json';

const LEGACY_RATINGS: Record<string, { ratingValue: string; reviewCount: number }> =
  legacyRatings.ratings;
import type { Faq } from './site';
import { PACK_PRICE, PACK_QTY, UNIT_LINE } from './order';

const abs = (path: string) => `${site.url}${path}`;

export interface Crumb {
  name: string;
  url?: string;
}

export function organization() {
  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    '@id': `${site.url}/#organization`,
    name: site.name,
    url: `${site.url}/`,
    logo: `${site.url}/favicon-192x192.png`,
    email: site.email,
    telephone: '+1-503-461-4788',
    contactPoint: {
      '@type': 'ContactPoint',
      telephone: '+1-503-461-4788',
      email: site.email,
      contactType: 'customer service',
      areaServed: 'US',
      availableLanguage: 'en',
    },
    address: {
      '@type': 'PostalAddress',
      streetAddress: site.address.street,
      addressLocality: site.address.city,
      addressRegion: site.address.region,
      postalCode: site.address.zip,
      addressCountry: 'US',
    },
  };
}

export function website() {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    '@id': `${site.url}/#website`,
    name: site.name,
    url: `${site.url}/`,
    publisher: { '@id': `${site.url}/#organization` },
  };
}

export function breadcrumbs(crumbs: Crumb[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: crumbs.map((c, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: c.name,
      ...(c.url ? { item: abs(c.url) } : {}),
    })),
  };
}

/** Only ever called with FAQs the same page renders. */
export function faqPage(faqs: Faq[]) {
  if (!faqs?.length) return null;
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map((f) => ({
      '@type': 'Question',
      name: f.q,
      acceptedAnswer: { '@type': 'Answer', text: f.a },
    })),
  };
}

/**
 * Shipping and returns as published on the shipping-policy and
 * refund_returns pages. Shipping is free on every US order (confirmed by the
 * owner, 2 October 2026), which the zero `shippingRate` states.
 */
const SHIPPING_DETAILS = {
  '@type': 'OfferShippingDetails',
  shippingRate: { '@type': 'MonetaryAmount', value: '0', currency: 'USD' },
  shippingDestination: { '@type': 'DefinedRegion', addressCountry: 'US' },
  deliveryTime: {
    '@type': 'ShippingDeliveryTime',
    // Every sleeve is printed to order: 7-10 business days after proof approval,
    // then 3-7 business days in transit (shipping policy, feed, product pages).
    handlingTime: {
      '@type': 'QuantitativeValue',
      minValue: 7,
      maxValue: 10,
      unitCode: 'DAY',
    },
    transitTime: {
      '@type': 'QuantitativeValue',
      minValue: 3,
      maxValue: 7,
      unitCode: 'DAY',
    },
  },
};

/**
 * Printed to order: no change-of-mind returns. Defective, damaged or misprinted
 * sleeves reported within 14 days of delivery are replaced or refunded (see
 * /refund_returns/), which schema.org has no category for beyond "not permitted".
 */
const RETURN_POLICY = {
  '@type': 'MerchantReturnPolicy',
  applicableCountry: 'US',
  returnPolicyCategory: 'https://schema.org/MerchantReturnNotPermitted',
  merchantReturnLink: `${site.url}/refund_returns/`,
};

/**
 * The offer was an AggregateOffer over a $0.12-$0.90 range. A price range
 * leaves the product ineligible for a merchant listing, so it now carries the
 * single site-wide $0.30 per-sleeve entry price, which is also the figure the
 * product pages and the homepage product cards display.
 */
export const UNIT_PRICE = (PACK_PRICE / PACK_QTY).toFixed(2);
/**
 * Owner 2026-11-09: every price Google sees is the per-sleeve starting price
 * ($0.30), never the pack total. The Offer and the Merchant feed both carry
 * UNIT_PRICE with MOQ 100 as the minimum eligible quantity; pages show
 * "Starting from $0.30 per sleeve".
 */

/**
 * The same figure formatted for the page. Anything that shows a price to a
 * visitor must render this, never a typed-out "$0.30": a listing that quotes a
 * price and lands on a page showing none (or a different one) is what Merchant
 * Center treats as misrepresentation, so the visible figure and the figure in
 * the Offer are physically the same string.
 */
export const UNIT_PRICE_DISPLAY = UNIT_LINE;
export const UNIT_PRICE_FROM = UNIT_LINE;

/**
 * Google drops an offer whose `priceValidUntil` is in the past, so it is
 * computed from the build date rather than hard-coded to a date that goes
 * stale between rebuilds.
 */
const priceValidUntil = (() => {
  const d = new Date();
  d.setFullYear(d.getFullYear() + 1);
  return d.toISOString().slice(0, 10);
})();

export function product(input: {
  name: string;
  url: string;
  sku: string;
  description: string;
  images: string[];
}) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Product',
    '@id': `${abs(input.url)}#product`,
    name: input.name,
    url: abs(input.url),
    sku: input.sku,
    description: input.description,
    brand: { '@type': 'Brand', name: site.name },
    ...(input.images.length ? { image: input.images } : {}),
    // Rating carried over from the WordPress site (see the note at the top).
    ...(LEGACY_RATINGS[input.url]
      ? {
          aggregateRating: {
            '@type': 'AggregateRating',
            ratingValue: LEGACY_RATINGS[input.url].ratingValue,
            reviewCount: LEGACY_RATINGS[input.url].reviewCount,
          },
        }
      : {}),
    offers: {
      '@type': 'Offer',
      url: abs(input.url),
      price: UNIT_PRICE,
      priceCurrency: 'USD',
      eligibleQuantity: { '@type': 'QuantitativeValue', minValue: PACK_QTY, unitCode: 'C62', unitText: 'sleeve' },
      availability: 'https://schema.org/InStock',
      itemCondition: 'https://schema.org/NewCondition',
      priceValidUntil,
      seller: { '@id': `${site.url}/#organization` },
      shippingDetails: SHIPPING_DETAILS,
      hasMerchantReturnPolicy: RETURN_POLICY,
    },
  };
}

/**
 * Generic page node. Content pages carried only a BreadcrumbList, so nothing
 * tied the URL to the site or the business. `type` narrows it where schema.org
 * has a better fit than plain WebPage.
 */
export function webPage(input: {
  path: string;
  name: string;
  description: string;
  type?: 'WebPage' | 'AboutPage' | 'ContactPage';
}) {
  return {
    '@context': 'https://schema.org',
    '@type': input.type ?? 'WebPage',
    '@id': `${abs(input.path)}#webpage`,
    url: abs(input.path),
    name: input.name,
    description: input.description,
    isPartOf: { '@id': `${site.url}/#website` },
    about: { '@id': `${site.url}/#organization` },
    inLanguage: 'en-US',
  };
}

/** Listing pages: the CollectionPage owns the ItemList of what it shows. */
export function collectionPage(input: {
  path: string;
  name: string;
  description: string;
  items: { name: string; url: string }[];
}) {
  return {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    '@id': `${abs(input.path)}#collectionpage`,
    url: abs(input.path),
    name: input.name,
    description: input.description,
    isPartOf: { '@id': `${site.url}/#website` },
    mainEntity: {
      '@type': 'ItemList',
      name: input.name,
      numberOfItems: input.items.length,
      itemListElement: input.items.map((it, i) => ({
        '@type': 'ListItem',
        position: i + 1,
        name: it.name,
        url: abs(it.url),
      })),
    },
  };
}

/**
 * Article schema for the blog. Posts carry no byline, so the organisation is
 * author as well as publisher.
 */
export function blogPosting(post: {
  title: string;
  metaDescription: string;
  url: string;
  image: string;
  date: string;
}) {
  const published = `${post.date}T12:00:00Z`;
  return {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    '@id': `${abs(post.url)}#article`,
    headline: post.title,
    description: post.metaDescription,
    url: abs(post.url),
    image: abs(post.image),
    datePublished: published,
    dateModified: published,
    inLanguage: 'en-US',
    author: { '@id': `${site.url}/#organization` },
    publisher: { '@id': `${site.url}/#organization` },
    isPartOf: { '@id': `${site.url}/#website` },
    mainEntityOfPage: { '@type': 'WebPage', '@id': abs(post.url) },
  };
}
