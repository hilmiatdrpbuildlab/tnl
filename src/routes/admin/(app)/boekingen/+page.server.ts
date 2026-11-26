import { listBookings, parseFilter, toClient } from '$lib/server/cms/bookings';
import { getDb } from '$lib/server/db';

export async function load({ url }) {
	const filter = parseFilter(url);
	const rows = await listBookings(await getDb(), filter);
	return { bookings: rows.map(toClient), filter, query: url.searchParams.toString() };
}