/**
 * JSON-LD builders (docs/cms-plan/06-public-site.md). Besides search engines, these are what AI
 * assistants (ChatGPT, Perplexity, Gemini, Claude) read to answer "who does X near Y and what does
 * it cost": every fact here comes from published CMS content, nothing is invented.
 */
import { UNIT_LABELS, type CalculatorSettings, type PriceItem, type PriceUnit } from './pricing';
import type { Faq, Post, Project, Review, Service, SiteSettings } from './types';

type Json = Record<string, unknown>;

/** Where TNL works: Berendrecht and the surrounding municipalities of the Antwerp region. */
export const AREA_SERVED = ['Berendrecht', 'Zandvliet', 'Lillo', 'Stabroek', 'Kapellen', 'Ekeren', 'Antwerpen'];

/** UN/CEFACT unit codes for UnitPriceSpecification. */
const UNIT_CODES: Record<PriceUnit, string | null> = { m2: 'MTK', m: 'MTR', stuk: 'C62', uur: 'HUR', forfait: null };

const euro = (cents: number) => (cents / 100).toFixed(2);

export interface BusinessExtras {
	description?: string;
	image?: string;
	reviews?: Review[];
	priceItems?: PriceItem[];
}

export function business(settings: SiteSettings, siteUrl: string, extras: BusinessExtras = {}): Json {
	const c = settings.company;
	const sameAs = [settings.socials.facebook, settings.socials.instagram].filter(Boolean);
	const rated = (extras.reviews ?? []).filter((r) => r.rating);
	const prices = (extras.priceItems ?? []).map((p) => p.unitPriceCents).filter((p) => p > 0);
	return {
		'@context': 'https://schema.org',
		'@type': 'HomeAndConstructionBusiness',
		'@id': `${siteUrl}/#business`,
		name: c.name,
		url: siteUrl + '/',
		...(extras.description ? { description: extras.description } : {}),
		...(extras.image ? { image: siteUrl + extras.image } : {}),
		email: c.email,
		telephone: c.phone.replace(/\(0\)\s*/, '').replace(/\s+/g, ' '),
		logo: `${siteUrl}/favicon.svg`,
		address: {
			'@type': 'PostalAddress',
			streetAddress: c.street,
			postalCode: c.postcode,
			addressLocality: c.city,
			addressCountry: 'BE'
		},
		areaServed: AREA_SERVED.map((name) => ({ '@type': 'City', name })),
		knowsLanguage: 'nl',
		currenciesAccepted: 'EUR',
		...(prices.length ? { priceRange: `€${Math.floor(Math.min(...prices) / 100)}–€${Math.ceil(Math.max(...prices) / 100)} per eenheid, excl. btw` } : {}),
		...(rated.length
			? {
					aggregateRating: {
						'@type': 'AggregateRating',
						ratingValue: (rated.reduce((s, r) => s + (r.rating ?? 0), 0) / rated.length).toFixed(1),
						reviewCount: rated.length,
						bestRating: 5,
						worstRating: 1
					},
					review: rated.slice(0, 10).map((r) => review(r))
				}
			: {}),
		...(c.companyNumber ? { vatID: c.companyNumber } : {}),
		...(sameAs.length ? { sameAs } : {})
	};
}

/** Only reviews with the customer's consent reach the content (content-map.ts). */
function review(r: Review): Json {
	return {
		'@type': 'Review',
		reviewBody: r.quote,
		author: { '@type': 'Person', name: r.authorName },
		...(r.rating ? { reviewRating: { '@type': 'Rating', ratingValue: r.rating, bestRating: 5, worstRating: 1 } } : {}),
		...(r.source === 'google' ? { publisher: { '@type': 'Organization', name: 'Google' } } : {})
	};
}

export function website(settings: SiteSettings, siteUrl: string): Json {
	return {
		'@context': 'https://schema.org',
		'@type': 'WebSite',
		'@id': `${siteUrl}/#website`,
		name: settings.company.name,
		url: siteUrl + '/',
		inLanguage: 'nl-BE',
		publisher: { '@id': `${siteUrl}/#business` }
	};
}

function priceOffer(p: PriceItem, vatRate: number, siteUrl: string): Json {
	const code = UNIT_CODES[p.unit];
	return {
		'@type': 'Offer',
		name: p.label,
		...(p.description ? { description: p.description } : {}),
		url: `${siteUrl}/prijs-berekenen`,
		priceCurrency: 'EUR',
		priceSpecification: {
			'@type': 'UnitPriceSpecification',
			price: euro(p.unitPriceCents),
			priceCurrency: 'EUR',
			valueAddedTaxIncluded: false,
			...(code ? { unitCode: code, unitText: UNIT_LABELS[p.unit].per } : { unitText: 'vaste prijs' }),
			description: `Richtprijs, excl. ${vatRate}% btw`
		},
		itemOffered: { '@type': 'Service', name: p.label },
		seller: { '@id': `${siteUrl}/#business` }
	};
}

export function service(s: Service, siteUrl: string, prices: PriceItem[] = [], calc?: CalculatorSettings): Json {
	const own = prices.filter((p) => p.serviceId === s.id);
	return {
		'@context': 'https://schema.org',
		'@type': 'Service',
		name: s.title,
		description: s.summary,
		serviceType: s.title,
		url: `${siteUrl}/diensten/${s.slug}`,
		...(s.hero ? { image: siteUrl + s.hero.src } : {}),
		provider: { '@id': `${siteUrl}/#business` },
		areaServed: AREA_SERVED.map((name) => ({ '@type': 'City', name })),
		...(own.length && calc
			? { offers: own.map((p) => priceOffer(p, calc.vatRate, siteUrl)) }
			: {}),
		...(s.items.length
			? {
					hasOfferCatalog: {
						'@type': 'OfferCatalog',
						name: s.title,
						itemListElement: s.items.map((i) => ({
							'@type': 'Offer',
							itemOffered: { '@type': 'Service', name: i.name, ...(i.detail ? { description: i.detail } : {}) }
						}))
					}
				}
			: {})
	};
}

/** The calculator page: every published price line, grouped per service. */
export function priceCatalog(items: PriceItem[], services: Service[], calc: CalculatorSettings, siteUrl: string): Json | null {
	if (!items.length) return null;
	const groups = [...services.map((s) => ({ name: s.title, items: items.filter((i) => i.serviceId === s.id) })), { name: 'Andere werken', items: items.filter((i) => !i.serviceId) }].filter((g) => g.items.length);
	return {
		'@context': 'https://schema.org',
		'@type': 'OfferCatalog',
		name: 'Richtprijzen tuinaanleg, tuinonderhoud en klusjesdienst',
		url: `${siteUrl}/prijs-berekenen`,
		provider: { '@id': `${siteUrl}/#business` },
		itemListElement: groups.map((g) => ({
			'@type': 'OfferCatalog',
			name: g.name,
			itemListElement: g.items.map((p) => priceOffer(p, calc.vatRate, siteUrl))
		}))
	};
}

/** A finished project: what was done, where, with the before/after photos. */
export function project(p: Project, siteUrl: string): Json {
	const images = [p.after, p.before, p.cover, ...p.gallery].filter((i): i is NonNullable<typeof i> => !!i);
	return {
		'@context': 'https://schema.org',
		'@type': 'CreativeWork',
		name: p.title,
		description: p.summary,
		url: `${siteUrl}/projecten/${p.slug}`,
		inLanguage: 'nl-BE',
		...(images.length ? { image: [...new Set(images.map((i) => siteUrl + i.src))] } : {}),
		...(p.serviceTitle ? { about: { '@type': 'Service', name: p.serviceTitle } } : {}),
		...(p.location ? { locationCreated: { '@type': 'Place', name: p.location } } : {}),
		...(p.completedOn ? { dateCreated: p.completedOn } : {}),
		creator: { '@id': `${siteUrl}/#business` }
	};
}

export function faqPage(items: Faq[]): Json | null {
	if (!items.length) return null;
	return {
		'@context': 'https://schema.org',
		'@type': 'FAQPage',
		mainEntity: items.map((f) => ({
			'@type': 'Question',
			name: f.question,
			acceptedAnswer: { '@type': 'Answer', text: f.answer }
		}))
	};
}

export function blogPosting(p: Post, siteUrl: string): Json {
	return {
		'@context': 'https://schema.org',
		'@type': 'BlogPosting',
		headline: p.title,
		description: p.intro,
		url: `${siteUrl}/blog/${p.slug}`,
		...(p.publishedOn ? { datePublished: p.publishedOn } : {}),
		...(p.cover ? { image: siteUrl + p.cover.src } : {}),
		inLanguage: 'nl-BE',
		author: { '@id': `${siteUrl}/#business` },
		publisher: { '@id': `${siteUrl}/#business` }
	};
}

export function breadcrumbs(items: { name: string; path: string }[], siteUrl: string): Json {
	return {
		'@context': 'https://schema.org',
		'@type': 'BreadcrumbList',
		itemListElement: items.map((it, i) => ({
			'@type': 'ListItem',
			position: i + 1,
			name: it.name,
			item: siteUrl + it.path
		}))
	};
}

/** Serialise for a <script type="application/ld+json">, safe against `</script>` in content. */
export function ldJson(data: Json): string {
	return JSON.stringify(data).replace(/</g, '\\u003c');
}
