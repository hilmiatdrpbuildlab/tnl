/** Booking queries shared by the list, the export, the planner and the dashboard. */
import { and, asc, desc, eq, gte, ilike, inArray, isNull, lte, or, sql, type SQL } from 'drizzle-orm';
import type { Db } from '../db/client';
import * as t from '../db/schema';

export type BookingRow = typeof t.bookings.$inferSelect;

export interface BookingFilter {
	/** 'open' = requested + scheduled. */
	status?: 'open' | 'requested' | 'scheduled' | 'done' | 'cancelled' | 'all';
	q?: string;
	/** Created on or after / before (YYYY-MM-DD, Belgian dates). */
	from?: string;
	to?: string;
}

export function parseFilter(url: URL): Required<BookingFilter> {
	const status = url.searchParams.get('status') ?? 'open';
	const date = (k: string) => {
		const v = url.searchParams.get(k) ?? '';
		return /^\d{4}-\d{2}-\d{2}$/.test(v) ? v : '';
	};
	return {
		status: (['open', 'requested', 'scheduled', 'done', 'cancelled', 'all'].includes(status) ? status : 'open') as Required<BookingFilter>['status'],
		q: (url.searchParams.get('q') ?? '').trim().slice(0, 100),
		from: date('van'),
		to: date('tot')
	};
}

const brussels = sql`(${t.bookings.createdAt} at time zone 'Europe/Brussels')::date`;

export function filterWhere(f: BookingFilter): SQL | undefined {
	const parts: (SQL | undefined)[] = [];
	if (f.status === 'open') parts.push(inArray(t.bookings.status, ['requested', 'scheduled']));
	else if (f.status && f.status !== 'all') parts.push(eq(t.bookings.status, f.status));
	if (f.q) {
		const like = `%${f.q.replace(/[\\%_]/g, (c) => '\\' + c)}%`;
		const num = f.q.replace(/^tnl-?/i, '');
		parts.push(
			or(
				ilike(t.bookings.firstName, like),
				ilike(t.bookings.lastName, like),
				ilike(t.bookings.email, like),
				ilike(t.bookings.phone, like),
				ilike(t.bookings.city, like),
				ilike(t.bookings.street, like),
				ilike(t.bookings.serviceTitle, like),
				...(/^\d{1,9}$/.test(num) ? [eq(t.bookings.number, Number(num))] : [])
			)
		);
	}
	if (f.from) parts.push(gte(brussels, sql`${f.from}::date`));
	if (f.to) parts.push(lte(brussels, sql`${f.to}::date`));
	return and(...parts.filter((p): p is SQL => !!p));
}

export async function listBookings(db: Db, f: BookingFilter, limit = 500) {
	return db
		.select()
		.from(t.bookings)
		.where(filterWhere(f))
		// New requests first, then the next jobs, then the rest by date received.
		.orderBy(
			sql`case ${t.bookings.status} when 'requested' then 0 when 'scheduled' then 1 else 2 end`,
			asc(t.bookings.scheduledStart),
			desc(t.bookings.createdAt)
		)
		.limit(limit);
}

/** Bookings overlapping [from, to] on the calendar. */
export async function scheduledBetween(db: Db, from: string, to: string) {
	return db
		.select()
		.from(t.bookings)
		.where(
			and(
				inArray(t.bookings.status, ['scheduled', 'done']),
				lte(t.bookings.scheduledStart, to),
				gte(sql`coalesce(${t.bookings.scheduledEnd}, ${t.bookings.scheduledStart})`, from)
			)
		)
		.orderBy(asc(t.bookings.scheduledStart), asc(t.bookings.number));
}

export async function unscheduled(db: Db) {
	return db
		.select()
		.from(t.bookings)
		.where(and(eq(t.bookings.status, 'requested'), isNull(t.bookings.scheduledStart)))
		.orderBy(asc(t.bookings.createdAt));
}

/** Serialisable for the page (Dates → ISO strings). */
export function toClient(b: BookingRow) {
	return {
		...b,
		createdAt: b.createdAt.toISOString(),
		updatedAt: b.updatedAt.toISOString(),
		notifiedAt: b.notifiedAt?.toISOString() ?? null,
		scheduledStart: b.scheduledStart ? String(b.scheduledStart) : null,
		scheduledEnd: b.scheduledEnd ? String(b.scheduledEnd) : null
	};
}

export type ClientBooking = ReturnType<typeof toClient>;
