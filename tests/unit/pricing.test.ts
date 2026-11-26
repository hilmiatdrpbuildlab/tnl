import { describe, expect, it } from 'vitest';
import { calculate, centsToInput, clampQuantity, formatEuro, parseEuro, type CalculatorSettings, type PriceItem } from '../../src/lib/pricing';
import { addDays, fmtRange, mondayOf, monthGrid, shiftMonth } from '../../src/lib/bookings';

const item = (id: string, unitPriceCents: number, unit: PriceItem['unit'] = 'm2', minQuantity = 1, maxQuantity = 1000): PriceItem => ({
	id,
	serviceId: null,
	label: id,
	description: '',
	unit,
	unitPriceCents,
	minQuantity,
	maxQuantity
});
const settings: CalculatorSettings = { vatRate: 21, minimumCents: 7500, travelCents: 0, marginPercent: 15, intro: '', disclaimer: '' };

describe('price calculator', () => {
	it('adds lines, VAT and a rounded range', () => {
		const e = calculate([item('gazon', 800), item('haag', 600, 'm')], { gazon: '50', haag: 20 }, settings);
		expect(e.lines.map((l) => l.totalCents)).toEqual([40000, 12000]);
		expect(e.totalExclCents).toBe(52000);
		expect(e.vatCents).toBe(10920);
		expect(e.totalInclCents).toBe(62920);
		expect(e.lowInclCents).toBe(53000); // 534,82 → 530
		expect(e.highInclCents).toBe(72000); // 723,58 → 720
	});
	it('tops small jobs up to the minimum charge, and adds travel only with work', () => {
		const s = { ...settings, travelCents: 1500 };
		const e = calculate([item('goot', 500, 'm')], { goot: 5 }, s);
		expect(e.workCents).toBe(2500);
		expect(e.travelCents).toBe(1500);
		expect(e.minimumTopUpCents).toBe(3500);
		expect(e.totalExclCents).toBe(7500);
		expect(calculate([item('goot', 500)], {}, s).totalExclCents).toBe(0);
	});
	it('ignores unknown items and never trusts a posted quantity outside the bounds', () => {
		const e = calculate([item('boom', 35000, 'stuk', 1, 20)], { boom: '500', hack: '9' }, settings);
		expect(e.lines).toHaveLength(1);
		expect(e.lines[0]!.quantity).toBe(20);
		expect(clampQuantity(item('x', 1, 'm2', 10), '3')).toBe(10);
		expect(clampQuantity(item('x', 1), '-4')).toBe(0);
		expect(clampQuantity(item('x', 1), 'abc')).toBe(0);
		expect(clampQuantity(item('x', 1), '12,6')).toBe(13);
	});
	it('reads and writes Belgian amounts', () => {
		expect(parseEuro('12,50')).toBe(1250);
		expect(parseEuro('€ 1.234,5')).toBe(123450);
		expect(parseEuro('0.2')).toBe(20);
		expect(parseEuro('')).toBeNull();
		expect(parseEuro('-3')).toBeNull();
		expect(centsToInput(20)).toBe('0,20');
		expect(formatEuro(123456).replace(/\s/g, ' ')).toBe('€ 1.234,56');
	});
});

describe('planner dates', () => {
	it('builds a 6-week grid starting on Monday', () => {
		const g = monthGrid('2026-11');
		expect(g.days).toHaveLength(42);
		expect(g.first).toBe('2026-10-26'); // 1 Nov 2026 is a Sunday
		expect(mondayOf('2026-11-01')).toBe('2026-10-26');
	});
	it('crosses month, year and daylight-saving boundaries', () => {
		expect(addDays('2026-10-24', 2)).toBe('2026-10-26');
		expect(addDays('2026-12-31', 1)).toBe('2027-01-01');
		expect(shiftMonth('2026-01', -1)).toBe('2025-12');
		expect(fmtRange('2026-11-03', '2026-11-03')).toBe(fmtRange('2026-11-03', null));
	});
});