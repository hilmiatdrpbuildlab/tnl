<script lang="ts">
	import { enhance } from '$app/forms';
	import Field from '$lib/components/admin/Field.svelte';
	import MoveButtons from '$lib/components/admin/MoveButtons.svelte';
	import { centsToInput, formatEuro, UNIT_LABELS } from '$lib/pricing';

	let { data, form } = $props();
	const c = $derived(data.calculator);
	const e = $derived((form?.calcErrors ?? {}) as Record<string, string>);
	const serviceTitle = (id: string | null) => data.services.find((s) => s.id === id)?.title ?? 'Andere werken';
	let saving = $state(false);
</script>

<svelte:head><title>Prijzen | TNL Group CMS</title></svelte:head>
<header class="adm-head">
	<div>
		<h1>Prijzen</h1>
		<p>De richtprijzen van de prijsberekening op de website (<a href="/admin/preview/prijs-berekenen" target="_blank" rel="noopener">voorbeeld</a>). Prijzen zijn exclusief btw; de website toont ze inclusief btw. Wijzigingen staan pas online na Publiceren.</p>
	</div>
	<a class="adm-btn adm-btn--primary" href="/admin/prijzen/nieuw">Nieuwe prijs</a>
</header>

{#if data.items.length}
	<table class="adm-table">
		<thead><tr><th>Werk</th><th>Dienst</th><th>Prijs (excl. btw)</th><th>Status</th><th></th></tr></thead>
		<tbody>
			{#each data.items as p, i (p.id)}
				<tr>
					<td><a href="/admin/prijzen/{p.id}">{p.label}</a></td>
					<td class="adm-muted">{serviceTitle(p.serviceId)}</td>
					<td>{formatEuro(p.unitPriceCents)} <span class="adm-muted">{UNIT_LABELS[p.unit].per}</span></td>
					<td>{#if p.isPublished}<span class="adm-pill adm-pill--on">Zichtbaar</span>{:else}<span class="adm-pill">Verborgen</span>{/if}</td>
					<td class="adm-num"><MoveButtons id={p.id} first={i === 0} last={i === data.items.length - 1} label={p.label} /></td>
				</tr>
			{/each}
		</tbody>
	</table>
{:else}
	<p class="adm-muted">Nog geen prijzen. Zonder zichtbare prijzen verdwijnt de prijsberekening van de website.</p>
{/if}

<form method="POST" action="?/calculator" class="adm-card" use:enhance={() => { saving = true; return async ({ update }) => { await update({ reset: false }); saving = false; }; }}>
	<h2>Instellingen van de prijsberekening</h2>
	<div class="adm-row">
		<div class="adm-field">
			<label for="vatRate">Btw-tarief op de website</label>
			<select id="vatRate" name="vatRate" value={String(c.vatRate)}>
				<option value="21">21% (standaard)</option>
				<option value="6">6% (renovatie van woningen ouder dan 10 jaar)</option>
				<option value="12">12%</option>
				<option value="0">0% (geen btw tonen)</option>
			</select>
			{#if e.vatRate}<p class="adm-error">{e.vatRate}</p>{/if}
			<p class="adm-hint">Tuinwerk valt meestal onder 21%. Vraag uw boekhouder bij twijfel.</p>
		</div>
		<Field name="marginPercent" label="Marge van de richtprijs (%)" type="number" value={c.marginPercent} error={e.marginPercent} hint="De website toont een bereik: berekende prijs min en plus dit percentage." />
	</div>
	<div class="adm-row">
		<Field name="minimum" label="Minimumprijs per opdracht (€, excl. btw)" value={centsToInput(c.minimumCents)} error={e.minimumCents} hint="Kleine opdrachten worden tot dit bedrag aangevuld. 0 = geen minimum." />
		<Field name="travel" label="Verplaatsingskosten per opdracht (€, excl. btw)" value={centsToInput(c.travelCents)} error={e.travelCents} hint="0 = niet aanrekenen." />
	</div>
	<Field name="intro" label="Uitleg boven de prijsberekening" type="textarea" rows={3} value={c.intro} max={600} error={e.intro} />
	<Field name="disclaimer" label="Voorbehoud onder de richtprijs" type="textarea" rows={3} value={c.disclaimer} max={600} error={e.disclaimer} hint="Zeg duidelijk dat het een richtprijs is en waarvan de definitieve prijs afhangt." />
	<div class="adm-actions">
		<button class="adm-btn adm-btn--primary" disabled={saving}>{saving ? 'Bezig met opslaan…' : 'Instellingen opslaan'}</button>
		<span aria-live="polite">{#if form?.calcSaved && !saving}<span class="adm-pill adm-pill--on">Opgeslagen. Nog niet online: klik op Publiceren.</span>{/if}</span>
	</div>
</form>