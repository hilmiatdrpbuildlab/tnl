/**
 * Unlock-link gate in front of /admin (docs/cms-plan/05-cms.md). Opening
 * /admin/unlock?k=<ADMIN_UNLOCK_KEY> sets a cookie; without it every /admin request gets a plain
 * 404 with no branding, so a *.workers.dev URL never shows a login form to crawlers (the Safe
 * Browsing lesson from One Man Agency). The cookie holds an HMAC of the key, not the key itself:
 * rotating the key locks every browser out again.
 */
export const GATE_COOKIE = 'tnl_gate';
export const UNLOCK_PATH = '/admin/unlock';
export const GATE_MAX_AGE_DAYS = 180;
/** Shorter keys are refused, so the gate is never protected by a guessable value. */
export const MIN_KEY_LENGTH = 32;

export type GateMode = 'off' | 'on' | 'closed';

/** Empty key = gate off, in `npm run dev` only. Deployed without a usable key, /admin stays closed. */
export function gateMode(key: string | undefined, dev: boolean): GateMode {
	if (key && key.length >= MIN_KEY_LENGTH) return 'on';
	return !key && dev ? 'off' : 'closed';
}

export function timingSafeEqual(a: string, b: string): boolean {
	const ea = new TextEncoder().encode(a);
	const eb = new TextEncoder().encode(b);
	let diff = ea.length ^ eb.length;
	for (let i = 0; i < Math.max(ea.length, eb.length); i++) diff |= (ea[i] ?? 0) ^ (eb[i] ?? 0);
	return diff === 0;
}

/** The cookie value for a key: HMAC-SHA256(key, "tnl-admin-gate-v1"), base64url. */
export async function gateToken(key: string): Promise<string> {
	const enc = new TextEncoder();
	const k = await crypto.subtle.importKey('raw', enc.encode(key), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
	const sig = new Uint8Array(await crypto.subtle.sign('HMAC', k, enc.encode('tnl-admin-gate-v1')));
	return btoa(String.fromCharCode(...sig)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

export async function hasValidCookie(cookie: string | undefined, key: string): Promise<boolean> {
	return !!cookie && timingSafeEqual(cookie, await gateToken(key));
}

/** Sets the cookie and sends the browser on to /admin, dropping the key from the address bar. */
export async function unlockResponse(key: string, secure: boolean): Promise<Response> {
	const cookie = [
		`${GATE_COOKIE}=${await gateToken(key)}`,
		'Path=/admin',
		`Max-Age=${GATE_MAX_AGE_DAYS * 24 * 60 * 60}`,
		'HttpOnly',
		'SameSite=Lax',
		...(secure ? ['Secure'] : [])
	].join('; ');
	return new Response(null, {
		status: 303,
		headers: { location: '/admin', 'set-cookie': cookie, 'cache-control': 'no-store', 'referrer-policy': 'no-referrer' }
	});
}

export function notFound(): Response {
	return new Response('Not Found', {
		status: 404,
		headers: {
			'content-type': 'text/plain; charset=utf-8',
			'cache-control': 'no-store',
			'x-robots-tag': 'noindex, nofollow'
		}
	});
}
