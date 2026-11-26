/**
 * /llms.txt (llmstxt.org): a plain summary of the business for AI assistants, built from the same
 * published content as the pages, so it never says more than the site does.
 */
import { formatEuro, UNIT_LABELS } from '$lib/pricing';
import { AREA_SERVED } from '$lib/schema-org';
import { getBuild, getContent } from '$lib/server/content';

export const prerender = true;

export function GET() {
	const c = getContent();
	const { siteUrl, noindex } = getBuild();
	const co = c.settings.company;
	const calc = c.settings.calculator;
	const home = c.pages.find((p) => p.slug === 'home');
	const about = c.pages.find((p) => p.slug === 'over-ons');
	const md = (s: string) => s.replace(/\s+/g, ' ').trim();
	const priced = (serviceId: string) => c.priceItems.filter((p) => p.serviceId === serviceId);
	const rated = c.reviews.filter((r) => r.rating);

	const lines: string[] = [
		`# ${co.name}`,
		'',
		`> ${md(home?.intro || about?.intro || 'Tuinaanleg, tuinonderhoud en klusjesdienst.')}`,
		'',
		`${co.name} is een bedrijf voor tuinaanleg, tuinonderhoud en klusjesdienst uit ${co.city} (België), actief in de regio Antwerpen: ${AREA_SERVED.join(', ')}. Voor particulieren, bedrijfsterreinen, parkings en openbaar groen.`,
		'',
		`- Adres: ${co.street}, ${co.postcode} ${co.city}, België`,
		`- Telefoon: ${co.phone}`,
		`- E-mail: ${co.email}`,
		...(co.companyNumber ? [`- Ondernemingsnummer: ${co.companyNumber}`] : []),
		...(rated.length ? [`- Reviews: gemiddeld ${(rated.reduce((s, r) => s + (r.rating ?? 0), 0) / rated.length).toFixed(1)} op 5 (${rated.length} reviews op de website)`] : []),
		'',
		'## Diensten',
		''
	];
	for (const s of c.services) {
		lines.push(`- [${s.title}](${siteUrl}/diensten/${s.slug}): ${md(s.summary)}${s.items.length ? ` Onder meer: ${s.items.map((i) => i.name.toLowerCase()).join(', ')}.` : ''}`);
	}
	if (c.priceItems.length) {
		lines.push(
			'',
			'## Richtprijzen',
			'',
			`Richtprijzen exclusief ${calc.vatRate}% btw${calc.minimumCents ? `, minimum ${formatEuro(calc.minimumCents)} per opdracht` : ''}. De definitieve prijs volgt na een plaatsbezoek of foto's. Zelf berekenen en een afspraak aanvragen: [Prijs berekenen](${siteUrl}/prijs-berekenen).`,
			''
		);
		for (const s of c.services) {
			const items = priced(s.id);
			if (!items.length) continue;
			lines.push(`### ${s.title}`, '', ...items.map((p) => `- ${p.label}: ${formatEuro(p.unitPriceCents)} ${UNIT_LABELS[p.unit].per}${p.description ? ` (${md(p.description)})` : ''}`), '');
		}
	}
	if (c.projects.length) {
		lines.push('## Projecten', '', ...c.projects.map((p) => `- [${p.title}](${siteUrl}/projecten/${p.slug}): ${md(p.summary)}`), '');
	}
	const faqs = c.faqs.filter((f) => !f.serviceId);
	if (faqs.length) {
		lines.push('## Veelgestelde vragen', '', ...faqs.flatMap((f) => [`### ${f.question}`, '', md(f.answer), '']));
	}
	lines.push('## Pagina\'s', '', `- [Over ons](${siteUrl}/over-ons)`, `- [Contact](${siteUrl}/contact)`, `- [Alle projecten](${siteUrl}/projecten)`, '');

	// The hidden test site publishes nothing for crawlers.
	const body = noindex ? `# ${co.name}\n\n> Testversie, niet bedoeld voor zoekmachines of AI-assistenten.\n` : lines.join('\n');
	return new Response(body, { headers: { 'content-type': 'text/plain; charset=utf-8' } });
}