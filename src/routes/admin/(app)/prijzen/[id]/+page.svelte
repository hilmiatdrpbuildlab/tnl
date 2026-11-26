<script lang="ts">
	import { enhance } from '$app/forms';
	import { page } from '$app/state';
	import Check from '$lib/components/admin/Check.svelte';
	import ConfirmDialog from '$lib/components/admin/ConfirmDialog.svelte';
	import Field from '$lib/components/admin/Field.svelte';
	import SaveBar from '$lib/components/admin/SaveBar.svelte';
	import { centsToInput, UNIT_LABELS } from '$lib/pricing';

	let { data, form } = $props();
	const p = $derived(data.item);
	const e = $derived((form?.errors ?? {}) as Record<string, string>);
	let saving = $state(false);
</script>

<svelte:head><title>{p.label || 'Nieuwe prijs'} | TNL Group CMS</title></svelte:head>
<header class="adm-head">
	<div><p><a href="/admin/prijzen">Prijzen</a></p><h1>{p.label || 'Nieuwe prijs'}</h1></div>
	{#if !data.isNew}<div class="adm-actions"><ConfirmDialog itemName={`de prijs "${p.label}"`} /></div>{/if}
</header>

{#key page.url.pathname}
<form method="POST" action="?/save" class="adm-form" use:enhance={() => { saving = true; return async ({ update }) => { await update({ reset: false }); saving = false; }; }}>
	<section class="adm-card">
		<div class="adm-row">
			<Field name="label" label="Naam van het werk" value={p.label} required max={80} error={e.label} placeholder="Bijvoorbeeld: Haag snoeien tot 2 m" />
			<div class="adm-field">
				<label for="serviceId">Dienst</label>
				<select id="serviceId" name="serviceId" value={p.serviceId ?? ''}>
					{#each data.services as s (s.id)}<option value={s.id}>{s.title}</option>{/each}
					<option value="">Andere werken</option>
				</select>
				<p class="adm-hint">Bepaalt onder welke titel het werk in de prijsberekening staat.</p>
			</div>
		</div>
		<Field name="description" label="Wat is inbegrepen?" type="textarea" rows={2} value={p.description} max={200} error={e.description} hint="Eén zin, bijvoorbeeld: snoeisel afgevoerd, stronk niet inbegrepen." />
		<div class="adm-row">
			<Field name="price" label="Prijs per eenheid (€, excl. btw)" value={centsToInput(p.unitPriceCents)} required error={e.price} />
			<div class="adm-field">
				<label for="unit">Eenheid</label>
				<select id="unit" name="unit" value={p.unit}>
					{#each Object.entries(UNIT_LABELS) as [value, u] (value)}<option {value}>{u.per}</option>{/each}
				</select>
			</div>
		</div>
		<div class="adm-row">
			<Field name="minQuantity" label="Minimum hoeveelheid" type="number" value={p.minQuantity} error={e.minQuantity} hint="Wie minder invult, krijgt dit minimum berekend." />
			<Field name="maxQuantity" label="Maximum hoeveelheid" type="number" value={p.maxQuantity} error={e.maxQuantity} hint="Grotere opdrachten bespreekt u liever persoonlijk." />
		</div>
		<Check name="isPublished" label="Zichtbaar in de prijsberekening" checked={p.isPublished} />
	</section>
	<SaveBar {saving} saved={!!form?.saved || page.url.searchParams.has('saved')} error={e._} />
</form>
{/key}