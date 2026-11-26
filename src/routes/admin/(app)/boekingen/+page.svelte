<script lang="ts">
	import { bookingRef, fmtRange, STATUS } from '$lib/bookings';
	import { formatEuro } from '$lib/pricing';

	let { data } = $props();
	const f = $derived(data.filter);
	const fmt = (iso: string) => new Intl.DateTimeFormat('nl-BE', { dateStyle: 'medium', timeZone: 'Europe/Brussels' }).format(new Date(iso));
	const estimateIncl = (b: (typeof data.bookings)[number]) => Math.round(b.estimateCents * (1 + b.vatRate / 100));
</script>

<svelte:head><title>Boekingen | TNL Group CMS</title></svelte:head>
<header class="adm-head">
	<div>
		<h1>Boekingen</h1>
		<p>Aanvragen via de prijsberekening en opdrachten die u zelf toevoegt. Open een aanvraag om de datum en de definitieve prijs vast te leggen, of plan ze in de <a href="/admin/planner">planner</a>.</p>
	</div>
	<div class="adm-actions">
		<a class="adm-btn" href="/admin/boekingen/export?{data.query}" download>Exporteren (CSV)</a>
		<a class="adm-btn adm-btn--primary" href="/admin/boekingen/nieuw">Nieuwe boeking</a>
	</div>
</header>

<form method="GET" class="adm-card adm-filters" role="search">
	<div class="adm-field">
		<label for="status">Status</label>
		<select id="status" name="status" value={f.status}>
			<option value="open">Open (aanvraag + ingepland)</option>
			<option value="requested">Aanvragen</option>
			<option value="scheduled">Ingepland</option>
			<option value="done">Uitgevoerd</option>
			<option value="cancelled">Geannuleerd</option>
			<option value="all">Alles</option>
		</select>
	</div>
	<div class="adm-field"><label for="q">Zoeken</label><input id="q" name="q" type="text" value={f.q} placeholder="Naam, gemeente, TNL-nummer…" /></div>
	<div class="adm-field"><label for="van">Ontvangen vanaf</label><input id="van" name="van" type="date" value={f.from} /></div>
	<div class="adm-field"><label for="tot">tot en met</label><input id="tot" name="tot" type="date" value={f.to} /></div>
	<div class="adm-actions"><button class="adm-btn adm-btn--primary">Filteren</button>{#if data.query}<a class="adm-btn" href="/admin/boekingen">Wissen</a>{/if}</div>
</form>

{#if data.bookings.length}
	<table class="adm-table">
		<thead><tr><th>Nr.</th><th>Klant</th><th>Werk</th><th>Gepland</th><th>Prijs (incl. btw)</th><th>Status</th></tr></thead>
		<tbody>
			{#each data.bookings as b (b.id)}
				<tr>
					<td class="adm-num"><a href="/admin/boekingen/{b.id}">{bookingRef(b.number)}</a></td>
					<td>
						<a href="/admin/boekingen/{b.id}" style:font-weight={b.isRead ? '500' : '700'}>{b.firstName} {b.lastName ?? ''}</a>
						{#if !b.isRead}<span class="adm-pill adm-pill--on">Nieuw</span>{/if}
						{#if b.source === 'website' && !b.notifiedAt}<span class="adm-pill adm-pill--warn" title="De e-mailmelding kon niet worden verstuurd">Geen e-mail</span>{/if}
						<br /><span class="adm-muted">{[b.city, `ontvangen ${fmt(b.createdAt)}`].filter(Boolean).join(' · ')}</span>
					</td>
					<td class="adm-muted">{b.serviceTitle ?? '–'}</td>
					<td>{b.scheduledStart ? fmtRange(b.scheduledStart, b.scheduledEnd) : (b.preferredPeriod ?? '–')}</td>
					<td>{b.finalPriceCents !== null ? formatEuro(b.finalPriceCents) : b.estimateCents ? `± ${formatEuro(estimateIncl(b), true)}` : '–'}</td>
					<td><span class="adm-pill {STATUS[b.status].pill}">{STATUS[b.status].label}</span></td>
				</tr>
			{/each}
		</tbody>
	</table>
	{#if data.bookings.length === 500}<p class="adm-hint">De eerste 500 worden getoond. Verfijn de filter of exporteer.</p>{/if}
{:else}
	<p class="adm-muted">Geen boekingen{data.query ? ' voor deze filter' : ''}.</p>
{/if}