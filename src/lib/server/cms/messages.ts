/** Inbox queries shared by the Berichten list and its export. */
import { and, desc, eq, gte, ilike, isNotNull, isNull, lte, or, sql, type SQL } from 'drizzle-orm';
import type { Db } from '../db/client';
import * as t from '../db/schema';

export interface MessageFilter {
	/** inbox = not archived. */
	view: 'inbox' | 'unread' | 'archived' | 'all';
	q: string;
	from: string;
	to: string;
}

export function parseMessageFilter(url: URL): MessageFilter {
	const view = url.searchParams.get('map') ?? 'inbox';
	const date = (k: string) => {
		const v = url.searchParams.get(k) ?? '';
		return /^\d{4}-\d{2}-\d{2}$/.test(v) ? v : '';
	};
	return {
		view: (['inbox', 'unread', 'archived', 'all'].includes(view) ? view : 'inbox') as MessageFilter['view'],
		q: (url.searchParams.get('q') ?? '').trim().slice(0, 100),
		from: date('van'),
		to: date('tot')
	};
}

const day = sql`(${t.submissions.createdAt} at time zone 'Europe/Brussels')::date`;

export function messageWhere(f: MessageFilter): SQL | undefined {
	const parts: (SQL | undefined)[] = [];
	if (f.view === 'inbox') parts.push(isNull(t.submissions.archivedAt));
	if (f.view === 'unread') parts.push(and(isNull(t.submissions.archivedAt), eq(t.submissions.isRead, false)));
	if (f.view === 'archived') parts.push(isNotNull(t.submissions.archivedAt));
	if (f.q) {
		const like = `%${f.q.replace(/[\\%_]/g, (c) => '\\' + c)}%`;
		parts.push(
			or(
				ilike(t.submissions.firstName, like),
				ilike(t.submissions.lastName, like),
				ilike(t.submissions.email, like),
				ilike(t.submissions.subject, like),
				ilike(t.submissions.message, like)
			)
		);
	}
	if (f.from) parts.push(gte(day, sql`${f.from}::date`));
	if (f.to) parts.push(lte(day, sql`${f.to}::date`));
	return and(...parts.filter((p): p is SQL => !!p));
}

export function listMessages(db: Db, f: MessageFilter, limit = 500) {
	return db.select().from(t.submissions).where(messageWhere(f)).orderBy(desc(t.submissions.createdAt)).limit(limit);
}