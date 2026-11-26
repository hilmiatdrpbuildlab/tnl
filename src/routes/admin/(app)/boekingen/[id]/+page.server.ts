import { error, fail, redirect } from '@sveltejs/kit';
import { asc, eq } from 'drizzle-orm';
import { toClient } from '$lib/server/cms/bookings';
import { fieldErrors, optStr, str, uuidOrNull } from '$lib/server/cms/form';
import { requireUser } from '$lib/server/cms/guard';
import { bookingAdminSchema } from '$lib/server/cms/validators';
import { getDb, schema as t } from '$lib/server/db';
import { parseEuro } from '$lib/pricing';

export async function load({ params, url }) {
	const db = await getDb();
	const services = await db.select({ id: t.services.id, title: t.services.title }).from(t.services).orderBy(asc(t.services.sortOrder));
	if (params.id === 'nieuw') {
		// From the planner: ?datum=YYYY-MM-DD pre-fills the start date.
		const day = url.searchParams.get('datum');
		return { booking: null, isNew: true, services, startDate: day && /^\d{4}-\d{2}-\d{2}$/.test(day) ? day : '' };
	}
	const [b] = await db.select().from(t.bookings).where(eq(t.bookings.id, params.id)).limit(1);
	if (!b) error(404, 'Boeking niet gevonden');
	if (!b.isRead) await db.update(t.bookings).set({ isRead: true }).where(eq(t.bookings.id, b.id));
	return { booking: toClient(b), isNew: false, services, startDate: '' };
}

export const actions = {
	save: async ({ request, params, locals }) => {
		requireUser(locals);
		const db = await getDb();
		const f = await request.formData();
		const isNew = params.id === 'nieuw';
		const finalRaw = str(f, 'finalPrice');
		const finalPriceCents = finalRaw ? parseEuro(finalRaw) : null;
		if (finalRaw && finalPriceCents === null) return fail(400, { errors: { finalPrice: 'Vul een bedrag in, bijvoorbeeld 450 of 450,50.' } });
		const start = optStr(f, 'scheduledStart');
		let status = str(f, 'status') || 'requested';
		// Choosing a date for a request plans it; the status follows unless set otherwise.
		if (status === 'requested' && start && str(f, 'statusTouched') !== '1') status = 'scheduled';
		const parsed = bookingAdminSchema.safeParse({
			status,
			firstName: str(f, 'firstName'),
			lastName: optStr(f, 'lastName'),
			email: optStr(f, 'email'),
			phone: optStr(f, 'phone'),
			street: optStr(f, 'street'),
			postcode: optStr(f, 'postcode'),
			city: optStr(f, 'city'),
			serviceId: uuidOrNull(f, 'serviceId'),
			preferredPeriod: optStr(f, 'preferredPeriod'),
			message: optStr(f, 'message'),
			scheduledStart: start,
			scheduledEnd: optStr(f, 'scheduledEnd'),
			finalPriceCents,
			internalNotes: str(f, 'internalNotes')
		});
		if (!parsed.success) return fail(400, { errors: fieldErrors(parsed.error.issues) });
		const d = parsed.data;
		const [svc] = d.serviceId ? await db.select({ title: t.services.title }).from(t.services).where(eq(t.services.id, d.serviceId)).limit(1) : [];
		const values = { ...d, ...(d.serviceId ? { serviceTitle: svc?.title ?? null } : {}) };
		if (isNew) {
			const [row] = await db
				.insert(t.bookings)
				.values({ ...values, serviceTitle: svc?.title ?? null, source: 'cms', isRead: true })
				.returning({ id: t.bookings.id });
			redirect(303, `/admin/boekingen/${row!.id}?saved=1`);
		}
		const done = await db.update(t.bookings).set(values).where(eq(t.bookings.id, params.id)).returning({ id: t.bookings.id });
		if (!done.length) error(404, 'Boeking niet gevonden');
		return { saved: true };
	},
	delete: async ({ params, locals }) => {
		requireUser(locals);
		await (await getDb()).delete(t.bookings).where(eq(t.bookings.id, params.id));
		redirect(303, '/admin/boekingen');
	}
};