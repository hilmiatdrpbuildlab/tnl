import { fail } from '@sveltejs/kit';
import { and, eq } from 'drizzle-orm';
import { isMonth, monthGrid, shiftMonth, todayIso } from '$lib/bookings';
import { scheduledBetween, toClient, unscheduled } from '$lib/server/cms/bookings';
import { optStr, str } from '$lib/server/cms/form';
import { requireUser } from '$lib/server/cms/guard';
import { getDb, schema as t } from '$lib/server/db';

export async function load({ url }) {
	const today = todayIso();
	const param = url.searchParams.get('maand');
	const month = isMonth(param) ? param : today.slice(0, 7);
	const grid = monthGrid(month);
	const db = await getDb();
	const [planned, open] = await Promise.all([scheduledBetween(db, grid.first, grid.last), unscheduled(db)]);
	return {
		month,
		prev: shiftMonth(month, -1),
		next: shiftMonth(month, 1),
		today,
		days: grid.days,
		planned: planned.map(toClient),
		open: open.map(toClient)
	};
}

const isDate = (s: string | null) => !!s && /^\d{4}-\d{2}-\d{2}$/.test(s);

export const actions = {
	plan: async ({ request, locals }) => {
		requireUser(locals);
		const f = await request.formData();
		const id = str(f, 'id');
		const start = optStr(f, 'start');
		const end = optStr(f, 'end');
		if (!isDate(start)) return fail(400, { planError: { id, message: 'Kies een startdatum.' } });
		if (end && (!isDate(end) || end < start!)) return fail(400, { planError: { id, message: 'De einddatum ligt voor de startdatum.' } });
		await (await getDb())
			.update(t.bookings)
			.set({ status: 'scheduled', scheduledStart: start, scheduledEnd: end && end !== start ? end : null })
			.where(and(eq(t.bookings.id, id), eq(t.bookings.status, 'requested')));
		return { planned: id };
	}
};