import type { Action } from 'svelte/action';
import { calculate, formatEuro, UNIT_LABELS, type CalculatorSettings, type PriceItem } from '../pricing';

/**
 * Price calculator on form[data-tnl-calc]: recalculates the estimate on every input from the
 * published prices in the data attribute, and blocks sending a request without any work.
 * The booking endpoint recalculates on the server, so nothing shown here is trusted.
 * Runs before contactForm (capture phase), which does the field checks and the sending.
 */
export const priceCalculator: Action<HTMLFormElement> = (form) => {
	let data: { items: PriceItem[]; settings: CalculatorSettings };
	try {
		data = JSON.parse(form.dataset.tnlCalc ?? '');
	} catch {
		return;
	}
	const range = form.querySelector<HTMLElement>('[data-calc-range]');
	const total = form.querySelector<HTMLElement>('[data-calc-total]');
	const list = form.querySelector<HTMLElement>('[data-calc-lines]');
	const empty = form.querySelector<HTMLElement>('[data-calc-empty]');

	const quantities = () => {
		const q: Record<string, string> = {};
		for (const item of data.items) {
			const input = form.querySelector<HTMLInputElement>(`[name="q_${item.id}"]`);
			if (input) q[item.id] = input.value;
		}
		return q;
	};

	function render() {
		const e = calculate(data.items, quantities(), data.settings);
		if (range) range.textContent = e.lines.length ? `${formatEuro(e.lowInclCents, true)} – ${formatEuro(e.highInclCents, true)}` : 'Vul een hoeveelheid in';
		if (total) {
			total.textContent = e.lines.length
				? `Berekend: ${formatEuro(e.totalInclCents)} incl. ${data.settings.vatRate}% btw (${formatEuro(e.totalExclCents)} excl. btw)`
				: `incl. ${data.settings.vatRate}% btw`;
		}
		if (list) {
			list.replaceChildren(
				...e.lines.map((l) => {
					const li = document.createElement('li');
					const name = document.createElement('span');
					name.textContent = `${l.label}: ${l.quantity} ${UNIT_LABELS[l.unit].short}`;
					const amount = document.createElement('span');
					amount.textContent = formatEuro(l.totalCents);
					li.appendChild(name);
					li.appendChild(amount);
					return li;
				}),
				...(e.travelCents ? [line('Verplaatsing', e.travelCents)] : []),
				...(e.minimumTopUpCents ? [line('Aanvulling tot minimumprijs', e.minimumTopUpCents)] : [])
			);
		}
		if (empty && e.lines.length) empty.hidden = true;
		return e;
	}

	function line(label: string, cents: number) {
		const li = document.createElement('li');
		const a = document.createElement('span');
		a.textContent = label;
		const b = document.createElement('span');
		b.textContent = formatEuro(cents);
		li.appendChild(a);
		li.appendChild(b);
		return li;
	}

	function onSubmit(e: SubmitEvent) {
		if (render().lines.length) return;
		e.preventDefault();
		e.stopImmediatePropagation();
		if (empty) empty.hidden = false;
		form.querySelector<HTMLInputElement>('.tnl-calc__qty input')?.focus();
	}

	form.addEventListener('input', render);
	form.addEventListener('submit', onSubmit, { capture: true });
	render();
	return {
		destroy: () => {
			form.removeEventListener('input', render);
			form.removeEventListener('submit', onSubmit, { capture: true });
		}
	};
};
