<script lang="ts">
	import { enhance } from '$app/forms';
	import { page } from '$app/state';
	import ConfirmDialog from '$lib/components/admin/ConfirmDialog.svelte';
	import Field from '$lib/components/admin/Field.svelte';
	import SaveBar from '$lib/components/admin/SaveBar.svelte';
	import { bookingRef, fmtDayLong, fmtRange, STATUS } from '$lib/bookings';
	import { centsToInput, formatEuro, UNIT_LABELS } from '$lib/pricing';

	let { data, form } = $props();
	const b = $derived(data.booking);
	const e = $derived((form?.errors ?? {}) as Record<string, string>);
	const title = $derived(b ? `${bookingRef(b.number)} · ${b.firstName} ${b.lastName ?? ''}` : 'Nieuwe boeking');
	const fmt = (iso: string) => new Intl.DateTimeFormat('nl-BE', { dateStyle: 'long', timeStyle: 'short', timeZone: 'Europe/Brussels' }).format(new Date(iso));
	let saving = $state(false);
	let statusTouched = $state(false);

	const confirmMail = $derived.by(() => {
		if (!b?.email || !b.scheduledStart) return '';
		const price = b.finalPriceCents !== null ? `De prijs bedraagt ${formatEuro(b.finalPriceCents)} incl. btw.` : '';
		const when = b.scheduledEnd && b.scheduledEnd !== b.scheduledStart ? `van ${fmtDayLong(b.scheduledStart)} tot ${fmtDayLong(b.scheduledEnd)}` : `op ${fmtDayLong(b.scheduledStart)}`;
		const body = [`Beste ${b.firstName},`, '', `Graag bevestigen wij uw opdracht ${bookingRef(b.number)} (${b.serviceTitle ?? 'tuinwerk'}): wij komen ${when}.`, price, '', 'Past dit toch niet? Laat het ons zo snel mogelijk weten.', '', 'Met vriendelijke groeten,', 'TNL Group'].filter((l) => l !== null).join('\n');
		return `mailto:${b.email}?subject=${encodeURIComponent(`Bevestiging ${bookingRef(b.number)}`)}&body=${encodeURIComponent(body)}`;
	});
</script>

<svelte:head><title>{title} | TNL Group CMS</title></svelte:head>
<header class="adm-head">
	<div>
		<p><a href="/admin/boekingen">Boekingen</a></p>
		<h1>{title}</h1>
		{#if b}<p><span class="adm-pill {STATUS[b.status].pill}">{STATUS[b.status].label}</span> Ontvangen {fmt(b.createdAt)}{b.source === 'cms' ? ' (zelf toegevoegd)' : ' via de website'}{b.scheduledStart ? ` · gepland ${fmtRange(b.scheduledStart, b.scheduledEnd)}` : ''}</p>{/if}
	</div>
	{#if b}
		<div class="adm-actions">
			{#if confirmMail}<a class="adm-btn adm-btn--primary" href={confirmMail}>Bevestiging mailen</a>{/if}
			{#if b.phone}<a class="adm-btn" href="tel:{b.phone.replace(/[^\d+]/g, '')}">Bellen</a>{/if}
			{#if b.email && !confirmMail}<a class="adm-btn" href="mailto:{b.email}?subject={encodeURIComponent(`Uw aanvraag ${bookingRef(b.number)}`)}">Mailen</a>{/if}
			<ConfirmDialog itemName={`boeking ${bookingRef(b.number)}`} />
		</div>
	{/if}
</header>

{#if b && b.lines.length}
	<section class="adm-card">
		<h2>Gevraagde werken</h2>
		<table class="adm-table">
			<thead><tr><th>Werk</th><th>Hoeveelheid</th><th>Prijs</th><th style="text-align:right">Totaal</th></tr></thead>
			<tbody>
				{#each b.lines as l (l.label + l.quantity)}
					<tr><td>{l.label}</td><td>{l.quantity} {UNIT_LABELS[l.unit].short}</td><td class="adm-muted">{formatEuro(l.unitPriceCents)} {UNIT_LABELS[l.unit].per}</td><td style="text-align:right">{formatEuro(l.totalCents)}</td></tr>
				{/each}
			</tbody>
		</table>
		<p>Richtprijs: <strong>{formatEuro(b.estimateCents)}</strong> excl. btw, <strong>{formatEuro(Math.round(b.estimateCents * (1 + b.vatRate / 100)))}</strong> incl. {b.vatRate}% btw <span class="adm-muted">(minimumprijs en verplaatsing inbegrepen, met de prijzen van het moment van aanvragen)</span></p>
		{#if b.message}<div class="adm-msg">{b.message}</div>{/if}
	</section>
{/if}

{#key page.url.pathname}
<form method="POST" action="?/save" class="adm-form" use:enhance={() => { saving = true; return async ({ update }) => { await update({ reset: false }); saving = false; }; }}>
	<section class="adm-card">
		<h2>Planning</h2>
		<div class="adm-row">
			<div class="adm-field">
				<label for="status">Status</label>
				<select id="status" name="status" value={b?.status ?? (data.startDate ? 'scheduled' : 'requested')} onchange={() => (statusTouched = true)}>
					{#each Object.entries(STATUS) as [value, s] (value)}<option {value}>{s.label}</option>{/each}
				</select>
				<input type="hidden" name="statusTouched" value={statusTouched ? '1' : '0'} />
				<p class="adm-hint">Een aanvraag met een datum wordt automatisch Ingepland.</p>
			</div>
			<Field name="finalPrice" label="Definitieve prijs (€, incl. btw)" value={centsToInput(b?.finalPriceCents)} error={e.finalPrice} hint="Leeg tot de prijs vastligt." />
		</div>
		<div class="adm-row">
			<Field name="scheduledStart" label="Startdatum" type="date" value={b?.scheduledStart ?? data.startDate} error={e.scheduledStart} />
			<Field name="scheduledEnd" label="Einddatum (bij meerdere dagen)" type="date" value={b?.scheduledEnd ?? ''} error={e.scheduledEnd} />
		</div>
		<Field name="internalNotes" label="Interne notities" type="textarea" rows={3} value={b?.internalNotes ?? ''} error={e.internalNotes} hint="Alleen zichtbaar in het CMS: materiaal, sleutel, wie gaat er…" />
	</section>

	<section class="adm-card">
		<h2>Klant en werk</h2>
		<div class="adm-row">
			<Field name="firstName" label="Voornaam" value={b?.firstName ?? ''} required error={e.firstName} />
			<Field name="lastName" label="Achternaam" value={b?.lastName ?? ''} error={e.lastName} />
		</div>
		<div class="adm-row">
			<Field name="email" label="E-mail" type="email" value={b?.email ?? ''} error={e.email} />
			<Field name="phone" label="Telefoon" value={b?.phone ?? ''} error={e.phone} />
		</div>
		<Field name="street" label="Straat en nummer" value={b?.street ?? ''} error={e.street} />
		<div class="adm-row">
			<Field name="postcode" label="Postcode" value={b?.postcode ?? ''} error={e.postcode} />
			<Field name="city" label="Gemeente" value={b?.city ?? ''} error={e.city} />
		</div>
		<div class="adm-row">
			<div class="adm-field">
				<label for="serviceId">Dienst</label>
				<select id="serviceId" name="serviceId" value={b?.serviceId ?? ''}>
					<option value="">{b?.serviceTitle && !b.serviceId ? `${b.serviceTitle} (meerdere)` : 'Geen of meerdere'}</option>
					{#each data.services as s (s.id)}<option value={s.id}>{s.title}</option>{/each}
				</select>
			</div>
			<Field name="preferredPeriod" label="Gewenste periode" value={b?.preferredPeriod ?? ''} error={e.preferredPeriod} />
		</div>
		{#if !b || !b.lines.length}
			<Field name="message" label="Omschrijving van het werk" type="textarea" rows={4} value={b?.message ?? ''} error={e.message} />
		{:else}
			<input type="hidden" name="message" value={b.message ?? ''} />
		{/if}
	</section>
	<SaveBar {saving} saved={!!form?.saved || page.url.searchParams.has('saved')} error={e._} savedText="Opgeslagen." />
</form>
{/key}