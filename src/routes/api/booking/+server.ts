/**
 * Booking request from the price calculator. Same spam checks as /api/submit, then:
 *   1. the estimate is recalculated from the published prices built into the Worker
 *   2. the bookings row (for its TNL-number)   3. notification to TNL   4. confirmation to the customer
 * If the database is down the notification still goes out, so no request is lost.
 */
import { json, redirect, type RequestHandler } from '@sveltejs/kit';
import { eq } from 'drizzle-orm';
import { calculate } from '$lib/pricing';
import { bookingConfirmation, bookingNotification, parseBooking } from '$lib/server/booking';
import { getContent } from '$lib/server/content';
import { getDb, schema } from '$lib/server/db';
import { env, mailConfig } from '$lib/server/env';
import { sendMail } from '$lib/server/mail';
import { allowSubmission } from '$lib/server/ratelimit';
import { isHoneypotFilled, verifyTurnstile } from '$lib/server/submission';

export const prerender = false;

export const POST: RequestHandler = async ({ request, platform, getClientAddress }) => {
	const wantsJson = (request.headers.get('accept') ?? '').includes('application/json');
	const done = (ok: boolean, status = 200, errors?: Record<string, string>) => {
		if (wantsJson) return json({ ok, ...(errors ? { errors } : {}) }, { status });
		redirect(303, ok ? '/aanvraag-verstuurd' : '/formulier-fout');
	};

	let form: FormData;
	try {
		form = await request.formData();
	} catch {
		return done(false, 400);
	}
	if (isHoneypotFilled(form)) return done(true);

	const ip = request.headers.get('cf-connecting-ip') ?? safeClientAddress(getClientAddress);
	const secret = env.TURNSTILE_SECRET;
	if (secret) {
		const token = form.get('cf-turnstile-response');
		if (typeof token === 'string' && token) {
			if (!(await verifyTurnstile(token, secret, ip))) return done(false, 403);
		} else if (env.TURNSTILE_REQUIRE_TOKEN === '1') {
			return done(false, 403);
		}
	}
	if (!(await allowSubmission(ip, { binding: platform?.env?.SUBMIT_LIMITER, cache: platform?.caches?.default }))) {
		return done(false, 429);
	}

	const { parsed, quantities } = parseBooking(form);
	if (!parsed.success) {
		const errors: Record<string, string> = {};
		for (const issue of parsed.error.issues) errors[String(issue.path[0])] ??= issue.message;
		return done(false, 400, errors);
	}
	const b = parsed.data;
	const content = getContent();
	const calc = content.settings.calculator;
	const estimate = calculate(content.priceItems, quantities, calc);
	if (!estimate.lines.length) return done(false, 400, { werk: 'Vul bij minstens één werk een hoeveelheid in.' });

	const titles = [...new Set(estimate.lines.map((l) => content.priceItems.find((p) => p.id === l.priceItemId)?.serviceId))]
		.map((id) => content.services.find((s) => s.id === id))
		.filter((s) => !!s);

	// 2. The row first, for its number. No IP address is stored.
	let number: number | null = null;
	let id: string | null = null;
	try {
		const db = await getDb();
		const [row] = await db
			.insert(schema.bookings)
			.values({
				firstName: b.voornaam,
				lastName: b.achternaam || null,
				email: b.email,
				phone: b.telefoon,
				street: b.straat || null,
				postcode: b.postcode || null,
				city: b.gemeente || null,
				serviceId: titles.length === 1 ? titles[0]!.id : null,
				serviceTitle: titles.map((s) => s.title).join(', ') || null,
				lines: estimate.lines,
				estimateCents: estimate.totalExclCents,
				vatRate: calc.vatRate,
				preferredPeriod: b.periode || null,
				message: b.bericht || null
			})
			.returning({ id: schema.bookings.id, number: schema.bookings.number });
		number = row?.number ?? null;
		id = row?.id ?? null;
	} catch (e) {
		console.error('booking: database write failed', e);
	}

	// 3. TNL
	let mailed = false;
	try {
		const m = bookingNotification(b, estimate, calc.vatRate, number);
		await sendMail(mailConfig(), { to: [{ email: content.settings.notifyEmail }], subject: m.subject, text: m.text, replyTo: m.replyTo });
		mailed = true;
		if (id) await (await getDb()).update(schema.bookings).set({ notifiedAt: new Date() }).where(eq(schema.bookings.id, id));
	} catch (e) {
		console.error('booking: notification failed', e);
	}

	// 4. The customer (best effort: the request is already safe)
	if (number || mailed) {
		try {
			const m = bookingConfirmation(b, estimate, calc.vatRate, number, content.settings.company, calc.disclaimer);
			await sendMail(mailConfig(), { to: [{ email: b.email, name: `${b.voornaam} ${b.achternaam}`.trim() }], subject: m.subject, text: m.text, replyTo: m.replyTo });
		} catch (e) {
			console.error('booking: confirmation failed', e);
		}
	}

	return done(!!number || mailed, number || mailed ? 200 : 503);
};

function safeClientAddress(get: () => string) {
	try {
		return get();
	} catch {
		return '';
	}
}
