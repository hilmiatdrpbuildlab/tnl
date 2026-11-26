/** CSV export of the bookings in the current filter (UTF-8 with BOM, ; separated, for Excel). */
import { STATUS } from '$lib/bookings';
import { formatEuro } from '$lib/pricing';
import { listBookings, parseFilter } from '$lib/server/cms/bookings';
import { csvCell } from '$lib/server/cms/csv';
import { requireUser } from '$lib/server/cms/guard';
import { getDb } from '$lib/server/db';

const euro = (c: number | null) => (c === null ? '' : (c / 100).toFixed(2).replace('.', ','));

export async function GET({ locals, url }) {
	requireUser(locals, { api: true });
	const rows = await listBookings(await getDb(), parseFilter(url), 100_000);
	const head = ['Nummer', 'Status', 'Ontvangen', 'Bron', 'Voornaam', 'Achternaam', 'E-mail', 'Telefoon', 'Straat', 'Postcode', 'Gemeente', 'Dienst', 'Werken', 'Richtprijs excl. btw', 'Btw %', 'Gewenste periode', 'Start', 'Einde', 'Definitieve prijs', 'Bericht klant', 'Interne notities'];
	const lines = [head.map(csvCell).join(';')];
	for (const r of rows)
		lines.push(
			[
				`TNL-${r.number}`,
				STATUS[r.status].label,
				r.createdAt.toISOString(),
				r.source === 'website' ? 'website' : 'CMS',
				r.firstName,
				r.lastName,
				r.email,
				r.phone,
				r.street,
				r.postcode,
				r.city,
				r.serviceTitle,
				r.lines.map((l) => `${l.label}: ${l.quantity} x ${formatEuro(l.unitPriceCents)}`).join(' | '),
				euro(r.estimateCents),
				String(r.vatRate),
				r.preferredPeriod,
				r.scheduledStart ? String(r.scheduledStart) : '',
				r.scheduledEnd ? String(r.scheduledEnd) : '',
				euro(r.finalPriceCents),
				r.message,
				r.internalNotes
			]
				.map(csvCell)
				.join(';')
		);
	const date = new Date().toISOString().slice(0, 10);
	return new Response('\uFEFF' + lines.join('\r\n') + '\r\n', {
		headers: {
			'content-type': 'text/csv; charset=utf-8',
			'content-disposition': `attachment; filename="boekingen-${date}.csv"`,
			'cache-control': 'no-store'
		}
	});
}