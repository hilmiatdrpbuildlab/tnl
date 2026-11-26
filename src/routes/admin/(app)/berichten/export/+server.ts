/** CSV export of the messages in the current folder and search (UTF-8 with BOM so Excel opens it correctly). */
import { csvCell } from '$lib/server/cms/csv';
import { requireUser } from '$lib/server/cms/guard';
import { listMessages, parseMessageFilter } from '$lib/server/cms/messages';
import { getDb } from '$lib/server/db';

export async function GET({ locals, url }) {
	requireUser(locals, { api: true });
	const filter = parseMessageFilter(url);
	// Without a folder in the link (old bookmarks), export everything as before.
	if (!url.searchParams.has('map')) filter.view = 'all';
	const rows = await listMessages(await getDb(), filter, 100_000);
	const head = ['Ontvangen', 'Voornaam', 'Achternaam', 'E-mail', 'Onderwerp', 'Bericht', 'Gelezen', 'Gearchiveerd'];
	const lines = [head.map(csvCell).join(';')];
	for (const r of rows)
		lines.push(
			[r.createdAt.toISOString(), r.firstName, r.lastName, r.email, r.subject, r.message, r.isRead ? 'ja' : 'nee', r.archivedAt ? r.archivedAt.toISOString() : '']
				.map(csvCell)
				.join(';')
		);
	const date = new Date().toISOString().slice(0, 10);
	return new Response('\uFEFF' + lines.join('\r\n') + '\r\n', {
		headers: {
			'content-type': 'text/csv; charset=utf-8',
			'content-disposition': `attachment; filename="berichten-${date}.csv"`,
			'cache-control': 'no-store'
		}
	});
}