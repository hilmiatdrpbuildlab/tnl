/** Booking labels and date helpers shared by the CMS screens. Dates are local Belgian dates (YYYY-MM-DD). */

export type BookingStatus = 'requested' | 'scheduled' | 'done' | 'cancelled';

export const STATUS: Record<BookingStatus, { label: string; pill: string }> = {
	requested: { label: 'Aanvraag', pill: 'adm-pill--warn' },
	scheduled: { label: 'Ingepland', pill: 'adm-pill--on' },
	done: { label: 'Uitgevoerd', pill: '' },
	cancelled: { label: 'Geannuleerd', pill: 'adm-pill--bad' }
};

export const bookingRef = (n: number) => `TNL-${n}`;

const TZ = 'Europe/Brussels';

/** Today in Belgium, as YYYY-MM-DD (the server runs in UTC). */
export function todayIso(now = new Date()): string {
	return new Intl.DateTimeFormat('en-CA', { timeZone: TZ, year: 'numeric', month: '2-digit', day: '2-digit' }).format(now);
}

/** Calendar arithmetic on YYYY-MM-DD strings, in UTC so no daylight-saving shift creeps in. */
export function addDays(iso: string, days: number): string {
	const d = new Date(iso + 'T00:00:00Z');
	d.setUTCDate(d.getUTCDate() + days);
	return d.toISOString().slice(0, 10);
}

/** Monday of the week containing `iso`. */
export function mondayOf(iso: string): string {
	const dow = (new Date(iso + 'T00:00:00Z').getUTCDay() + 6) % 7;
	return addDays(iso, -dow);
}

/** The 6-week grid (Monday first) shown for the month of `ym` (YYYY-MM). */
export function monthGrid(ym: string): { first: string; last: string; days: string[] } {
	const first = `${ym}-01`;
	const start = mondayOf(first);
	const days = Array.from({ length: 42 }, (_, i) => addDays(start, i));
	return { first: days[0]!, last: days[41]!, days };
}

export function shiftMonth(ym: string, delta: number): string {
	const [y, m] = ym.split('-').map(Number) as [number, number];
	const d = new Date(Date.UTC(y, m - 1 + delta, 1));
	return d.toISOString().slice(0, 7);
}

export const isMonth = (s: string | null): s is string => !!s && /^\d{4}-(0[1-9]|1[0-2])$/.test(s);

const dayFmt = new Intl.DateTimeFormat('nl-BE', { weekday: 'short', day: 'numeric', month: 'short', timeZone: 'UTC' });
const longFmt = new Intl.DateTimeFormat('nl-BE', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
const monthFmt = new Intl.DateTimeFormat('nl-BE', { month: 'long', year: 'numeric', timeZone: 'UTC' });

export const fmtDay = (iso: string) => dayFmt.format(new Date(iso + 'T00:00:00Z'));
export const fmtDayLong = (iso: string) => longFmt.format(new Date(iso + 'T00:00:00Z'));
export const fmtMonth = (ym: string) => monthFmt.format(new Date(ym + '-01T00:00:00Z'));

/** "di 4 nov." or "di 4 nov. – vr 7 nov." */
export const fmtRange = (start: string | null, end: string | null) =>
	!start ? '' : end && end !== start ? `${fmtDay(start)} – ${fmtDay(end)}` : fmtDay(start);
