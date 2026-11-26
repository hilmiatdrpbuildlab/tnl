import { fail } from '@sveltejs/kit';
import { asc, sql } from 'drizzle-orm';
import { requireUser } from '$lib/server/cms/guard';
import { fieldErrors, int, str } from '$lib/server/cms/form';
import { moveRow } from '$lib/server/cms/order';
import { calculatorSchema } from '$lib/server/cms/validators';
import { getDb, schema as t } from '$lib/server/db';
import { parseEuro } from '$lib/pricing';

export async function load() {
	const db = await getDb();
	const [items, services, [settings]] = await Promise.all([
		db.select().from(t.priceItems).orderBy(asc(t.priceItems.sortOrder)),
		db.select({ id: t.services.id, title: t.services.title, isPublished: t.services.isPublished }).from(t.services).orderBy(asc(t.services.sortOrder)),
		db.select({ calculator: t.settings.calculator }).from(t.settings).limit(1)
	]);
	return { items, services, calculator: { ...t.DEFAULT_CALCULATOR, ...(settings?.calculator ?? {}) } };
}

export const actions = {
	move: async ({ request, locals }) => {
		requireUser(locals);
		const f = await request.formData();
		await moveRow(await getDb(), t.priceItems, str(f, 'id'), int(f, 'dir') < 0 ? -1 : 1);
	},
	calculator: async ({ request, locals }) => {
		requireUser(locals);
		const f = await request.formData();
		const parsed = calculatorSchema.safeParse({
			vatRate: Number(str(f, 'vatRate')),
			minimumCents: parseEuro(str(f, 'minimum')) ?? 0,
			travelCents: parseEuro(str(f, 'travel')) ?? 0,
			marginPercent: int(f, 'marginPercent', -1),
			intro: str(f, 'intro'),
			disclaimer: str(f, 'disclaimer')
		});
		if (!parsed.success) return fail(400, { calcErrors: fieldErrors(parsed.error.issues) });
		await (await getDb()).update(t.settings).set({ calculator: parsed.data }).where(sql`true`);
		return { calcSaved: true };
	}
};