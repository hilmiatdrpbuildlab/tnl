<script lang="ts">
	import { contactForm } from '$lib/actions/contactForm';
	import { priceCalculator } from '$lib/actions/priceCalculator';
	import { calculate, formatEuro, UNIT_LABELS, type CalculatorSettings, type PriceItem } from '$lib/pricing';
	import type { Company, Service } from '$lib/types';
	import FormField from './FormField.svelte';
	import Icon from './icons/Icon.svelte';

	interface Props {
		items: PriceItem[];
		services: Pick<Service, 'id' | 'slug' | 'title'>[];
		settings: CalculatorSettings;
		company: Company;
		turnstileSiteKey?: string;
		privacyNotice?: string;
		/** CMS preview: render the form but never send it. */
		preview?: boolean;
	}
	let { items, services, settings, company, turnstileSiteKey = '', privacyNotice = '', preview = false }: Props = $props();

	const groups = $derived(
		[
			...services.map((s) => ({ id: s.id, anchor: `dienst-${s.slug}`, title: s.title, items: items.filter((i) => i.serviceId === s.id) })),
			{ id: 'other', anchor: 'andere-werken', title: 'Andere werken', items: items.filter((i) => !i.serviceId || !services.some((s) => s.id === i.serviceId)) }
		].filter((g) => g.items.length)
	);
	// Rendered empty; the script fills it in. Without JavaScript the server calculates on submit.
	const empty = $derived(calculate(items, {}, settings));
	const periods = ['Zo snel mogelijk', 'Binnen 2 weken', 'Binnen een maand', 'Binnen 3 maanden', 'Ik ben flexibel'];
	const unitHint = (i: PriceItem) => `${formatEuro(i.unitPriceCents)} ${UNIT_LABELS[i.unit].per}, excl. btw`;
</script>

<svelte:head>
	{#if turnstileSiteKey && !preview}
		<script src="https://challenges.cloudflare.com/turnstile/v0/api.js" async defer></script>
	{/if}
</svelte:head>

<div class="tnl-calc-wrap">
<form
	class="tnl-calc"
	method="POST"
	action="/api/booking"
	novalidate
	data-tnl-form
	data-tnl-calc={JSON.stringify({ items, settings })}
	data-preview={preview ? '' : undefined}
	use:priceCalculator
	use:contactForm
>
	<div class="tnl-calc__work">
		{#if settings.intro}<p class="t-lead">{settings.intro}</p>{/if}
		{#each groups as g (g.id)}
			<fieldset class="tnl-calc__group" id={g.anchor}>
				<legend class="t-h4">{g.title}</legend>
				{#each g.items as item (item.id)}
					<div class="tnl-calc__line">
						<label class="tnl-calc__label" for="q-{item.id}">
							<strong>{item.label}</strong>
							{#if item.description}<span>{item.description}</span>{/if}
							<span class="tnl-calc__price">{unitHint(item)}</span>
						</label>
						<div class="tnl-calc__qty">
							<input
								class="tnl-input"
								id="q-{item.id}"
								name="q_{item.id}"
								type="number"
								inputmode="numeric"
								min="0"
								max={item.maxQuantity}
								step="1"
								placeholder="0"
								aria-describedby="q-{item.id}-unit"
							/>
							<span id="q-{item.id}-unit" class="tnl-calc__unit">{UNIT_LABELS[item.unit].short}</span>
						</div>
					</div>
				{/each}
			</fieldset>
		{/each}
	</div>

	<aside class="tnl-calc__summary" aria-labelledby="calc-summary-title">
		<div class="tnl-calc__sticky">
			<h2 class="t-h4" id="calc-summary-title">Uw richtprijs</h2>
			<p class="tnl-calc__range" data-calc-range aria-live="polite">
				{empty.lines.length ? `${formatEuro(empty.lowInclCents, true)} – ${formatEuro(empty.highInclCents, true)}` : 'Vul een hoeveelheid in'}
			</p>
			<p class="tnl-calc__sub" data-calc-total>incl. {settings.vatRate}% btw</p>
			<ul class="tnl-calc__lines" data-calc-lines></ul>
			{#if settings.minimumCents}
				<p class="tnl-calc__sub">Minimum per opdracht: {formatEuro(settings.minimumCents)} excl. btw.</p>
			{/if}
			{#if settings.disclaimer}<p class="tnl-form__note">{settings.disclaimer}</p>{/if}
		</div>
	</aside>

	<div class="tnl-calc__contact">
		<h2 class="t-h3">Aanvraag versturen</h2>
		<p class="tnl-calc__sub">Wij nemen contact op om de datum en de definitieve prijs te bevestigen.</p>
		<p class="tnl-form__note" role="alert" data-calc-empty hidden>Vul bij minstens één werk een hoeveelheid in.</p>
		<div class="tnl-form">
			<FormField id="bk-voornaam" name="voornaam" label="Voornaam" autocomplete="given-name" required maxlength={100} error="Vul uw voornaam in." />
			<FormField id="bk-achternaam" name="achternaam" label="Achternaam" autocomplete="family-name" maxlength={100} />
			<FormField id="bk-email" name="email" type="email" label="E-mail" autocomplete="email" placeholder="naam@voorbeeld.be" required maxlength={200} error="Vul een geldig e-mailadres in, bijvoorbeeld naam@voorbeeld.be." />
			<FormField id="bk-telefoon" name="telefoon" type="tel" label="Telefoon" autocomplete="tel" required maxlength={40} error="Vul uw telefoonnummer in." />
			<FormField id="bk-straat" name="straat" label="Straat en nummer" autocomplete="street-address" full maxlength={200} hint="Waar moet het werk gebeuren?" />
			<FormField id="bk-postcode" name="postcode" label="Postcode" autocomplete="postal-code" maxlength={10} />
			<FormField id="bk-gemeente" name="gemeente" label="Gemeente" autocomplete="address-level2" maxlength={100} />
			<FormField id="bk-periode" name="periode" type="select" label="Wanneer?" full options={periods} />
			<FormField id="bk-bericht" name="bericht" type="textarea" label="Extra uitleg (optioneel)" full maxlength={3000} placeholder="Bijvoorbeeld: haag aan twee kanten, achtertuin enkel bereikbaar via de garage." />
			<!-- Honeypot: hidden from people, filled in by bots. -->
			<div class="l-hp" aria-hidden="true">
				<label for="bk-website">Website</label>
				<input id="bk-website" name="website" type="text" tabindex="-1" autocomplete="off" />
			</div>
			{#if turnstileSiteKey && !preview}
				<div class="cf-turnstile tnl-field--full" data-sitekey={turnstileSiteKey} data-language="nl" data-size="flexible"></div>
			{/if}
			{#if privacyNotice}<p class="tnl-form__note">{privacyNotice}</p>{/if}
			<p class="tnl-form__note" role="alert" data-tnl-failure hidden>
				Uw aanvraag kon niet worden verzonden. Probeer het opnieuw, of mail naar <a href="mailto:{company.email}">{company.email}</a>.
			</p>
			<button class="tnl-btn" type="submit">Aanvraag versturen <span class="tnl-btn__dot"><Icon name="arrow-up-right" /></span></button>
		</div>
	</div>
</form>
<div class="tnl-form-success tnl-calc__done" data-tnl-success tabindex="-1" role="status" hidden>
	<span class="tnl-avatar"><Icon name="check" /></span>
	<h2 class="t-h3">Uw aanvraag is verstuurd</h2>
	<p class="t-lead">Wij bekijken ze en nemen zo snel mogelijk contact met u op om de datum en de prijs te bevestigen. U krijgt ook een bevestiging per e-mail.</p>
</div>
</div>
