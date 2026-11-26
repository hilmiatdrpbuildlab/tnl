/** Booking requests from the price calculator: validation and the two mails. */
import { z } from 'zod';
import { formatEuro, UNIT_LABELS, type Estimate } from '../pricing';
import type { Company } from '../types';
import { headerSafe } from './submission';

export const bookingSchema = z.object({
	voornaam: z.string().trim().min(1, 'Vul uw voornaam in.').max(100),
	achternaam: z.string().trim().max(100).optional().default(''),
	email: z
		.string()
		.trim()
		.max(200)
		.pipe(z.email({ error: 'Vul een geldig e-mailadres in, bijvoorbeeld naam@voorbeeld.be.' })),
	telefoon: z
		.string()
		.trim()
		.min(6, 'Vul uw telefoonnummer in.')
		.max(40)
		.regex(/^[+\d][\d\s()./-]*$/, 'Vul een geldig telefoonnummer in.'),
	straat: z.string().trim().max(200).optional().default(''),
	postcode: z.string().trim().max(10).optional().default(''),
	gemeente: z.string().trim().max(100).optional().default(''),
	periode: z.string().trim().max(100).optional().default(''),
	bericht: z.string().trim().max(3000).optional().default('')
});

export type BookingInput = z.infer<typeof bookingSchema>;

export function parseBooking(form: FormData) {
	const get = (k: string) => {
		const v = form.get(k);
		return typeof v === 'string' && v !== '' ? v : undefined;
	};
	const quantities: Record<string, string> = {};
	for (const [k, v] of form.entries()) if (k.startsWith('q_') && typeof v === 'string') quantities[k.slice(2)] = v;
	const parsed = bookingSchema.safeParse({
		voornaam: get('voornaam'),
		achternaam: get('achternaam'),
		email: get('email'),
		telefoon: get('telefoon'),
		straat: get('straat'),
		postcode: get('postcode'),
		gemeente: get('gemeente'),
		periode: get('periode'),
		bericht: get('bericht')
	});
	return { parsed, quantities };
}

export const bookingRef = (n: number | null | undefined) => (n ? `TNL-${n}` : 'nieuw');

function estimateLines(e: Estimate, vatRate: number) {
	return [
		...e.lines.map((l) => `- ${l.label}: ${l.quantity} ${UNIT_LABELS[l.unit].short} x ${formatEuro(l.unitPriceCents)} = ${formatEuro(l.totalCents)}`),
		...(e.travelCents ? [`- Verplaatsing: ${formatEuro(e.travelCents)}`] : []),
		...(e.minimumTopUpCents ? [`- Aanvulling tot minimumprijs: ${formatEuro(e.minimumTopUpCents)}`] : []),
		``,
		`Totaal: ${formatEuro(e.totalExclCents)} excl. btw, ${formatEuro(e.totalInclCents)} incl. ${vatRate}% btw`,
		`Getoonde richtprijs: ${formatEuro(e.lowInclCents, true)} – ${formatEuro(e.highInclCents, true)} incl. btw`
	];
}

const address = (b: BookingInput) => [b.straat, [b.postcode, b.gemeente].filter(Boolean).join(' ')].filter(Boolean).join(', ');

/** To TNL. Reply-To is the customer. */
export function bookingNotification(b: BookingInput, e: Estimate, vatRate: number, number: number | null) {
	const name = headerSafe(`${b.voornaam} ${b.achternaam}`.trim());
	const subject = headerSafe(`Nieuwe aanvraag ${bookingRef(number)}: ${name}, ${formatEuro(e.lowInclCents, true)} – ${formatEuro(e.highInclCents, true)}`).slice(0, 180);
	const text = [
		`Nieuwe aanvraag via de prijsberekening op de website.`,
		``,
		`Naam: ${name}`,
		`E-mail: ${b.email}`,
		`Telefoon: ${b.telefoon}`,
		address(b) ? `Adres van het werk: ${address(b)}` : null,
		b.periode ? `Wanneer: ${b.periode}` : null,
		``,
		`Gevraagde werken:`,
		...estimateLines(e, vatRate),
		b.bericht ? `` : null,
		b.bericht ? `Extra uitleg van de klant:` : null,
		b.bericht || null,
		``,
		`--`,
		number ? `Plan deze aanvraag in het CMS onder Boekingen (${bookingRef(number)}).` : `Let op: de aanvraag kon niet in het CMS worden bewaard. Neem ze over vanuit deze e-mail.`,
		`Antwoord rechtstreeks op deze e-mail om de klant te antwoorden.`
	]
		.filter((l) => l !== null)
		.join('\n');
	return { subject, text, replyTo: { email: b.email, name } };
}

/** To the customer. Reply-To is TNL. */
export function bookingConfirmation(b: BookingInput, e: Estimate, vatRate: number, number: number | null, company: Company, disclaimer: string) {
	const subject = headerSafe(`Uw aanvraag bij ${company.name}${number ? ` (${bookingRef(number)})` : ''}`);
	const text = [
		`Beste ${headerSafe(b.voornaam)},`,
		``,
		`Bedankt voor uw aanvraag. Wij bekijken ze en nemen zo snel mogelijk contact met u op om de datum en de definitieve prijs te bevestigen.`,
		``,
		`Uw aanvraag:`,
		...estimateLines(e, vatRate),
		b.periode ? `` : null,
		b.periode ? `Gewenste periode: ${b.periode}` : null,
		``,
		disclaimer || null,
		disclaimer ? `` : null,
		`Vragen of iets vergeten? Antwoord gewoon op deze e-mail of bel ${company.phone}.`,
		``,
		`Met vriendelijke groeten,`,
		company.name
	]
		.filter((l) => l !== null)
		.join('\n');
	return { subject, text, replyTo: { email: company.email, name: company.name } };
}
