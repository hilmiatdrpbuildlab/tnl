<script lang="ts">
	import { enhance } from '$app/forms';
	import { bookingRef, fmtMonth, STATUS } from '$lib/bookings';

	let { data, form } = $props();
	const weekdays = ['ma', 'di', 'wo', 'do', 'vr', 'za', 'zo'];
	const onDay = (day: string) => data.planned.filter((b) => b.scheduledStart! <= day && (b.scheduledEnd ?? b.scheduledStart!) >= day);
	const fmt = (iso: string) => new Intl.DateTimeFormat('nl-BE', { dateStyle: 'medium', timeZone: 'Europe/Brussels' }).format(new Date(iso));
	const dayNum = (iso: string) => Number(iso.slice(8, 10));
	const label = (iso: string) => new Intl.DateTimeFormat('nl-BE', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' }).format(new Date(iso + 'T00:00:00Z'));
</script>

<svelte:head><title>Planner | TNL Group CMS</title></svelte:head>
<header class="adm-head">
	<div>
		<h1>Planner</h1>
		<p>Ingeplande en uitgevoerde opdrachten per dag. Geef een aanvraag een datum hieronder, of klik op een dag om zelf een opdracht toe te voegen.</p>
	</div>
	<nav class="adm-actions" aria-label="Maand kiezen">
		<a class="adm-btn" href="?maand={data.prev}" aria-label="Vorige maand">←</a>
		<strong class="adm-planner__month" aria-live="polite">{fmtMonth(data.month)}</strong>
		<a class="adm-btn" href="?maand={data.next}" aria-label="Volgende maand">→</a>
		{#if data.month !== data.today.slice(0, 7)}<a class="adm-btn" href="/admin/planner">Vandaag</a>{/if}
	</nav>
</header>

<div class="adm-planner" role="grid" aria-label="Planning {fmtMonth(data.month)}">
	<div class="adm-planner__row" role="row">
		{#each weekdays as w (w)}<div class="adm-planner__wd" role="columnheader">{w}</div>{/each}
	</div>
	{#each [0, 1, 2, 3, 4, 5] as week (week)}
		<div class="adm-planner__row" role="row">
			{#each data.days.slice(week * 7, week * 7 + 7) as day (day)}
				{@const jobs = onDay(day)}
				<div
					class="adm-planner__day"
					role="gridcell"
					data-other={day.slice(0, 7) !== data.month ? '' : undefined}
					data-today={day === data.today ? '' : undefined}
					aria-label="{label(day)}: {jobs.length ? `${jobs.length} opdracht${jobs.length > 1 ? 'en' : ''}` : 'vrij'}"
				>
					<a class="adm-planner__num" href="/admin/boekingen/nieuw?datum={day}" title="Opdracht toevoegen op {label(day)}">{dayNum(day)}</a>
					{#each jobs as b (b.id)}
						<a class="adm-planner__job" data-status={b.status} href="/admin/boekingen/{b.id}">
							<strong>{b.firstName} {b.lastName ?? ''}</strong>
							<span>{[b.city, b.serviceTitle].filter(Boolean).join(' · ')}</span>
						</a>
					{/each}
				</div>
			{/each}
		</div>
	{/each}
</div>
<p class="adm-hint"><span class="adm-planner__key" data-status="scheduled"></span> Ingepland <span class="adm-planner__key" data-status="done"></span> Uitgevoerd · Geannuleerde opdrachten staan niet in de planner.</p>

<section class="adm-card">
	<h2>Nog in te plannen ({data.open.length})</h2>
	{#if data.open.length}
		<table class="adm-table">
			<thead><tr><th>Aanvraag</th><th>Werk</th><th>Gewenst</th><th>Datum kiezen</th></tr></thead>
			<tbody>
				{#each data.open as b (b.id)}
					<tr>
						<td><a href="/admin/boekingen/{b.id}">{bookingRef(b.number)} · {b.firstName} {b.lastName ?? ''}</a><br /><span class="adm-muted">{[b.city, fmt(b.createdAt)].filter(Boolean).join(' · ')}</span></td>
						<td class="adm-muted">{b.serviceTitle ?? '–'}</td>
						<td class="adm-muted">{b.preferredPeriod ?? '–'}</td>
						<td>
							<form method="POST" action="?/plan" use:enhance class="adm-planner__plan">
								<input type="hidden" name="id" value={b.id} />
								<label class="adm-sr" for="start-{b.id}">Startdatum voor {bookingRef(b.number)}</label>
								<input id="start-{b.id}" name="start" type="date" min={data.today} required />
								<label class="adm-sr" for="end-{b.id}">Einddatum (optioneel)</label>
								<input id="end-{b.id}" name="end" type="date" min={data.today} title="Einddatum, bij meerdere dagen" />
								<button class="adm-btn adm-btn--sm adm-btn--primary">Inplannen</button>
								{#if form?.planError?.id === b.id}<p class="adm-error">{form.planError.message}</p>{/if}
							</form>
						</td>
					</tr>
				{/each}
			</tbody>
		</table>
	{:else}
		<p class="adm-muted">Alle aanvragen zijn ingepland. <span class="adm-pill {STATUS.scheduled.pill}">Goed bezig</span></p>
	{/if}
</section>