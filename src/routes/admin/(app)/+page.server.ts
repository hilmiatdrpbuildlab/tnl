import { and, asc, count, desc, eq, gte, inArray, isNull, lte, or, sql } from 'drizzle-orm';
import { addDays, todayIso } from '$lib/bookings';
import { toClient } from '$lib/server/cms/bookings';
import { lastLiveBuild } from '$lib/server/cms/changes';
import { getDb, schema as t } from '$lib/server/db';

export async function load({ parent }) {
	await parent();
	const db = await getDb();
	const n = (q: Promise<{ n: number }[]>) => q.then((r) => r[0]?.n ?? 0);
	const [live, noAlt, noConsent, noSeoServices, noSeoProjects, noSeoPosts, noCover, projects, posts, settings] = await Promise.all([
		lastLiveBuild(db),
		n(db.select({ n: count() }).from(t.media).where(eq(t.media.alt, ''))),
		n(db.select({ n: count() }).from(t.reviews).where(eq(t.reviews.consentConfirmed, false))),
		n(db.select({ n: count() }).from(t.services).where(or(isNull(t.services.metaDescription), eq(t.services.metaDescription, '')))),
		n(db.select({ n: count() }).from(t.projects).where(and(eq(t.projects.isPublished, true), or(isNull(t.projects.metaDescription), eq(t.projects.metaDescription, ''))))),
		n(db.select({ n: count() }).from(t.posts).where(and(eq(t.posts.isPublished, true), or(isNull(t.posts.metaDescription), eq(t.posts.metaDescription, ''))))),
		n(db.select({ n: count() }).from(t.projects).where(and(isNull(t.projects.coverMediaId), isNull(t.projects.afterMediaId)))),
		n(db.select({ n: count() }).from(t.projects).where(eq(t.projects.isPublished, true))),
		n(db.select({ n: count() }).from(t.posts).where(eq(t.posts.isPublished, true))),
		db.select({ company: t.settings.company }).from(t.settings).limit(1)
	]);
	const gaps = [
		noAlt && { text: `${noAlt} foto${noAlt > 1 ? "'s" : ''} zonder alt-tekst`, href: '/admin/media' },
		noConsent && { text: `${noConsent} review${noConsent > 1 ? 's' : ''} zonder toestemming van de klant (niet zichtbaar)`, href: '/admin/reviews' },
		noSeoServices + noSeoProjects + noSeoPosts > 0 && {
			text: `${noSeoServices + noSeoProjects + noSeoPosts} pagina's zonder eigen beschrijving voor Google`,
			href: '/admin/seo'
		},
		noCover && { text: `${noCover} project${noCover > 1 ? 'en' : ''} zonder foto`, href: '/admin/projecten' },
		!settings[0]?.company.companyNumber && { text: 'Ondernemingsnummer ontbreekt (wettelijk verplicht op de website)', href: '/admin/instellingen' }
	].filter(Boolean) as { text: string; href: string }[];
	return { live: live ? live.finishedAt?.toISOString() ?? live.triggeredAt.toISOString() : null, gaps, projects, posts, bookings: await bookingOverview(db) };
}

/** Bookings at a glance: what needs an answer, what is coming, what it is worth. */
async function bookingOverview(db: Awaited<ReturnType<typeof getDb>>) {
	const today = todayIso();
	const week = addDays(today, 6);
	const monthStart = today.slice(0, 8) + '01';
	// Incl. VAT: final price when set (entered incl. VAT), else the estimate (excl. VAT) plus VAT.
	const value = sql<number>`coalesce(sum(coalesce(${t.bookings.finalPriceCents}, round(${t.bookings.estimateCents} * (1 + ${t.bookings.vatRate} / 100.0)))), 0)::bigint`;
	const [[stats], upcoming, requests, messages] = await Promise.all([
		db
			.select({
				requested: sql<number>`count(*) filter (where ${t.bookings.status} = 'requested')::int`,
				unread: sql<number>`count(*) filter (where ${t.bookings.status} = 'requested' and not ${t.bookings.isRead})::int`,
				thisWeek: sql<number>`count(*) filter (where ${t.bookings.status} = 'scheduled' and ${t.bookings.scheduledStart} <= ${week} and coalesce(${t.bookings.scheduledEnd}, ${t.bookings.scheduledStart}) >= ${today})::int`,
				lastMonth: sql<number>`count(*) filter (where ${t.bookings.createdAt} >= now() - interval '30 days')::int`
			})
			.from(t.bookings),
		db
			.select()
			.from(t.bookings)
			.where(and(eq(t.bookings.status, 'scheduled'), gte(sql`coalesce(${t.bookings.scheduledEnd}, ${t.bookings.scheduledStart})`, today), lte(t.bookings.scheduledStart, addDays(today, 13))))
			.orderBy(asc(t.bookings.scheduledStart))
			.limit(12),
		db.select().from(t.bookings).where(eq(t.bookings.status, 'requested')).orderBy(desc(t.bookings.createdAt)).limit(5),
		db
			.select({ id: t.submissions.id, firstName: t.submissions.firstName, lastName: t.submissions.lastName, subject: t.submissions.subject, message: t.submissions.message, createdAt: t.submissions.createdAt })
			.from(t.submissions)
			.where(and(eq(t.submissions.isRead, false), isNull(t.submissions.archivedAt)))
			.orderBy(desc(t.submissions.createdAt))
			.limit(3)
	]);
	const [[open], [done]] = await Promise.all([
		db.select({ v: value }).from(t.bookings).where(inArray(t.bookings.status, ['requested', 'scheduled'])),
		db.select({ v: value }).from(t.bookings).where(and(eq(t.bookings.status, 'done'), gte(sql`coalesce(${t.bookings.scheduledEnd}, ${t.bookings.scheduledStart}, (${t.bookings.updatedAt} at time zone 'Europe/Brussels')::date)`, monthStart)))
	]);
	return {
		today,
		requested: stats?.requested ?? 0,
		unread: stats?.unread ?? 0,
		thisWeek: stats?.thisWeek ?? 0,
		lastMonth: stats?.lastMonth ?? 0,
		openValueCents: Number(open?.v ?? 0),
		doneValueCents: Number(done?.v ?? 0),
		upcoming: upcoming.map(toClient),
		requests: requests.map(toClient),
		messages: messages.map((m) => ({ ...m, createdAt: m.createdAt.toISOString() }))
	};
}
