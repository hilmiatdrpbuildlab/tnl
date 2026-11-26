import { eq, inArray, sql } from 'drizzle-orm';
import { requireUser } from '$lib/server/cms/guard';
import { str } from '$lib/server/cms/form';
import { listMessages, parseMessageFilter } from '$lib/server/cms/messages';
import { getDb, schema as t } from '$lib/server/db';

export async function load({ url }) {
	const filter = parseMessageFilter(url);
	const db = await getDb();
	const [rows, [counts]] = await Promise.all([
		listMessages(db, filter),
		db
			.select({
				inbox: sql<number>`count(*) filter (where ${t.submissions.archivedAt} is null)::int`,
				unread: sql<number>`count(*) filter (where ${t.submissions.archivedAt} is null and not ${t.submissions.isRead})::int`,
				archived: sql<number>`count(*) filter (where ${t.submissions.archivedAt} is not null)::int`
			})
			.from(t.submissions)
	]);
	return {
		messages: rows.map((r) => ({ ...r, createdAt: r.createdAt.toISOString(), notifiedAt: r.notifiedAt?.toISOString() ?? null, archivedAt: r.archivedAt?.toISOString() ?? null })),
		filter,
		counts: counts ?? { inbox: 0, unread: 0, archived: 0 },
		query: url.searchParams.toString()
	};
}

const ids = (f: FormData) => f.getAll('id').map(String).filter((x) => /^[0-9a-f-]{36}$/i.test(x));

export const actions = {
	markRead: async ({ request, locals }) => {
		requireUser(locals);
		const f = await request.formData();
		const list = ids(f);
		if (list.length) await (await getDb()).update(t.submissions).set({ isRead: str(f, 'read') !== '0' }).where(inArray(t.submissions.id, list));
	},
	archive: async ({ request, locals }) => {
		requireUser(locals);
		const f = await request.formData();
		const list = ids(f);
		// Archiving also marks read: an archived message needs no more attention.
		const archive = str(f, 'archive') !== '0';
		if (list.length)
			await (await getDb())
				.update(t.submissions)
				.set(archive ? { archivedAt: new Date(), isRead: true } : { archivedAt: null })
				.where(inArray(t.submissions.id, list));
		return { archived: list.length, undo: !archive };
	},
	delete: async ({ request, locals }) => {
		requireUser(locals);
		const f = await request.formData();
		await (await getDb()).delete(t.submissions).where(eq(t.submissions.id, str(f, 'id')));
		return { deleted: true };
	}
};