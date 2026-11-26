import { error, fail, redirect } from '@sveltejs/kit';
import { asc, eq } from 'drizzle-orm';
import { noteDeletion } from '$lib/server/cms/changes';
import { dbErrorMessage } from '$lib/server/cms/editor';
import { bool, fieldErrors, int, str, uuidOrNull } from '$lib/server/cms/form';
import { requireUser } from '$lib/server/cms/guard';
import { nextSortOrder } from '$lib/server/cms/order';
import { priceItemSchema } from '$lib/server/cms/validators';
import { getDb, schema as t } from '$lib/server/db';
import { parseEuro } from '$lib/pricing';

const blank = {
	id: '',
	serviceId: null as string | null,
	label: '',
	description: '',
	unit: 'm2' as const,
	unitPriceCents: 0,
	minQuantity: 1,
	maxQuantity: 1000,
	isPublished: true
};

export async function load({ params }) {
	const db = await getDb();
	const services = await db.select({ id: t.services.id, title: t.services.title }).from(t.services).orderBy(asc(t.services.sortOrder));
	if (params.id === 'nieuw') return { item: blank, isNew: true, services };
	const [item] = await db.select().from(t.priceItems).where(eq(t.priceItems.id, params.id)).limit(1);
	if (!item) error(404, 'Prijs niet gevonden');
	return { item, isNew: false, services };
}

export const actions = {
	save: async ({ request, params, locals }) => {
		requireUser(locals);
		const db = await getDb();
		const f = await request.formData();
		const isNew = params.id === 'nieuw';
		const price = parseEuro(str(f, 'price'));
		const parsed = priceItemSchema.safeParse({
			serviceId: uuidOrNull(f, 'serviceId'),
			label: str(f, 'label'),
			description: str(f, 'description'),
			unit: str(f, 'unit'),
			unitPriceCents: price ?? Number.NaN,
			minQuantity: int(f, 'minQuantity', -1),
			maxQuantity: int(f, 'maxQuantity', -1),
			isPublished: bool(f, 'isPublished')
		});
		if (!parsed.success) {
			const errors = fieldErrors(parsed.error.issues);
			if (errors.unitPriceCents) errors.price = 'Vul een prijs in, bijvoorbeeld 12,50.';
			return fail(400, { errors });
		}
		const id = isNew ? crypto.randomUUID() : params.id;
		try {
			if (isNew) await db.insert(t.priceItems).values({ ...parsed.data, id, sortOrder: await nextSortOrder(db, t.priceItems) });
			else {
				const done = await db.update(t.priceItems).set(parsed.data).where(eq(t.priceItems.id, id)).returning({ id: t.priceItems.id });
				if (!done.length) error(404, 'Prijs niet gevonden');
			}
		} catch (e) {
			const err = dbErrorMessage(e);
			return fail(400, { errors: { [err.field ?? '_']: err.message } });
		}
		if (isNew) redirect(303, `/admin/prijzen/${id}?saved=1`);
		return { saved: true };
	},
	delete: async ({ params, locals }) => {
		requireUser(locals);
		const db = await getDb();
		await db.delete(t.priceItems).where(eq(t.priceItems.id, params.id));
		await noteDeletion(db);
		redirect(303, '/admin/prijzen');
	}
};