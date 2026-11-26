import { error, redirect } from '@sveltejs/kit';
import { eq } from 'drizzle-orm';
import { requireUser } from '$lib/server/cms/guard';
import { getDb, schema as t } from '$lib/server/db';

export async function load({ params }) {
	const db = await getDb();
	const [m] = await db.select().from(t.submissions).where(eq(t.submissions.id, params.id)).limit(1);
	if (!m) error(404, 'Bericht niet gevonden');
	if (!m.isRead) await db.update(t.submissions).set({ isRead: true }).where(eq(t.submissions.id, m.id));
	return { message: { ...m, createdAt: m.createdAt.toISOString(), notifiedAt: m.notifiedAt?.toISOString() ?? null, archivedAt: m.archivedAt?.toISOString() ?? null } };
}

export const actions = {
	archive: async ({ params, locals }) => {
		requireUser(locals);
		const db = await getDb();
		const [m] = await db.select({ archivedAt: t.submissions.archivedAt }).from(t.submissions).where(eq(t.submissions.id, params.id)).limit(1);
		if (!m) error(404, 'Bericht niet gevonden');
		await db.update(t.submissions).set({ archivedAt: m.archivedAt ? null : new Date() }).where(eq(t.submissions.id, params.id));
		// Archived: back to the inbox, the next message is waiting there.
		if (!m.archivedAt) redirect(303, '/admin/berichten');
	},
	delete: async ({ params, locals }) => {
		requireUser(locals);
		await (await getDb()).delete(t.submissions).where(eq(t.submissions.id, params.id));
		redirect(303, '/admin/berichten');
	}
};
