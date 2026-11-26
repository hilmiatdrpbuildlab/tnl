/**
 * The price calculator's arithmetic, shared by the public calculator (live total), the booking
 * endpoint (which recalculates from the published prices, so a posted total is never trusted)
 * and the CMS. Amounts are euro cents; unit prices exclude VAT. Relative imports only.
 */

export type PriceUnit = 'm2' | 'm' | 'stuk' | 'uur' | 'forfait';

export interface PriceItem {
	id: string;
	serviceId: string | null;
	label: string;
	description: string;
	unit: PriceUnit;
	unitPriceCents: number;
	minQuantity: number;
	maxQuantity: number;
}

export interface CalculatorSettings {
	vatRate: number;
	minimumCents: number;
	travelCents: number;
	marginPercent: number;
	intro: string;
	disclaimer: string;
}

export interface EstimateLine {
	priceItemId: string;
	label: string;
	unit: PriceUnit;
	quantity: number;
	unitPriceCents: number;
	totalCents: number;
}

export interface Estimate {
	lines: EstimateLine[];
	/** Sum of the lines. */
	workCents: number;
	travelCents: number;
	/** Added to reach the minimum charge, 0 when the work is above it. */
	minimumTopUpCents: number;
	totalExclCents: number;
	vatCents: number;
	totalInclCents: number;
	/** The range shown to the customer, VAT included, rounded to 10 euro. */
	lowInclCents: number;
	highInclCents: number;
}

export const UNIT_LABELS: Record<PriceUnit, { per: string; short: string }> = {
	m2: { per: 'per m²', short: 'm²' },
	m: { per: 'per lopende meter', short: 'm' },
	stuk: { per: 'per stuk', short: 'stuk' },
	uur: { per: 'per uur', short: 'uur' },
	forfait: { per: 'vaste prijs', short: 'x' }
};

/** Whole quantities between the item's bounds; anything else counts as 0 (not chosen). */
export function clampQuantity(item: Pick<PriceItem, 'minQuantity' | 'maxQuantity'>, raw: unknown): number {
	const n = typeof raw === 'number' ? raw : Number(String(raw ?? '').replace(',', '.'));
	if (!Number.isFinite(n) || n <= 0) return 0;
	return Math.min(item.maxQuantity, Math.max(item.minQuantity, Math.round(n)));
}

const roundTo = (cents: number, step: number) => Math.round(cents / step) * step;

export function calculate(items: PriceItem[], quantities: Record<string, unknown>, s: CalculatorSettings): Estimate {
	const lines: EstimateLine[] = [];
	for (const item of items) {
		const quantity = clampQuantity(item, quantities[item.id]);
		if (!quantity) continue;
		lines.push({
			priceItemId: item.id,
			label: item.label,
			unit: item.unit,
			quantity,
			unitPriceCents: item.unitPriceCents,
			totalCents: quantity * item.unitPriceCents
		});
	}
	const workCents = lines.reduce((sum, l) => sum + l.totalCents, 0);
	const travelCents = lines.length ? s.travelCents : 0;
	const minimumTopUpCents = lines.length ? Math.max(0, s.minimumCents - workCents - travelCents) : 0;
	const totalExclCents = workCents + travelCents + minimumTopUpCents;
	const vatCents = Math.round((totalExclCents * s.vatRate) / 100);
	const totalInclCents = totalExclCents + vatCents;
	const margin = Math.max(0, s.marginPercent) / 100;
	return {
		lines,
		workCents,
		travelCents,
		minimumTopUpCents,
		totalExclCents,
		vatCents,
		totalInclCents,
		lowInclCents: roundTo(totalInclCents * (1 - margin), 1000),
		highInclCents: roundTo(totalInclCents * (1 + margin), 1000)
	};
}

const euroFmt = new Intl.NumberFormat('nl-BE', { style: 'currency', currency: 'EUR' });
const euroRound = new Intl.NumberFormat('nl-BE', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 });

/** € 1.234,56 (or € 1.235 with `whole`). */
export const formatEuro = (cents: number, whole = false) => (whole ? euroRound : euroFmt).format(cents / 100);

/** "12,5" or "12.50" → 1250 cents; empty or invalid → null. */
export function parseEuro(input: string): number | null {
	const s = input.trim().replace(/[€\s]/g, '');
	if (!s) return null;
	const normalised = s.includes(',') ? s.replace(/\./g, '').replace(',', '.') : s;
	const n = Number(normalised);
	return Number.isFinite(n) && n >= 0 ? Math.round(n * 100) : null;
}

/** Cents as an editable string: 1250 → "12,50". */
export const centsToInput = (cents: number | null | undefined) =>
	cents === null || cents === undefined ? '' : (cents / 100).toFixed(2).replace('.', ',');
