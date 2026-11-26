<script lang="ts">
	import { bookingRef, fmtRange } from '$lib/bookings';
	import { formatEuro } from '$lib/pricing';

	let { data } = $props();
	const bk = $derived(data.bookings);
	const fmt = (iso: string) =>
		new Intl.DateTimeFormat('nl-BE', { dateStyle: 'long', timeStyle: 'short', timeZone: 'Europe/Brussels' }).format(new Date(iso));
</script>

<svelte:head><title>Overzicht | TNL Group CMS</title></svelte:head>

<header class="adm-head">
	<div>
		<h1>Overzicht</h1>
		<p>Welkom{data.user.name ? `, ${data.user.name}` : ''}. Hier ziet u uw aanvragen en planning, wat er nog niet online staat en wat nog aandacht vraagt.</p>
	</div>
</header>

<div class="adm-grid">
	<div class="adm-card adm-stat">
		<strong>{bk.requested}</strong><span><a href="/admin/boekingen?status=requested">aanvragen te beantwoorden</a>{#if bk.unread}&nbsp;· {bk.unread} nieuw{/if}</span>
	</div>
	<div class="adm-card adm-stat"><strong>{bk.thisWeek}</strong><span><a href="/admin/planner">opdrachten de komende 7 dagen</a></span></div>
	<div class="adm-card adm-stat"><strong>{formatEuro(bk.openValueCents, true)}</strong><span>openstaand werk (aanvragen + ingepland, incl. btw)</span></div>
	<div class="adm-card adm-stat"><strong>{formatEuro(bk.doneValueCents, true)}</strong><span>uitgevoerd deze maand (incl. btw)</span></div>
</div>

<div class="adm-row">
	<section class="adm-card">
		<h2>Komende twee weken</h2>
		{#if bk.upcoming.length}
			<ul class="adm-list">
				{#each bk.upcoming as b (b.id)}
					<li>
						<span class="adm-pill" class:adm-pill--on={b.scheduledStart! <= bk.today}>{fmtRange(b.scheduledStart, b.scheduledEnd)}</span>
						<a href="/admin/boekingen/{b.id}">{b.firstName} {b.lastName ?? ''}</a>
						<span class="adm-muted">{[b.city, b.serviceTitle].filter(Boolean).join(' · ')}</span>
					</li>
				{/each}
			</ul>
		{:else}
			<p class="adm-muted">Niets ingepland. <a href="/admin/planner">Open de planner</a>.</p>
		{/if}
	</section>
	<section class="adm-card">
		<h2>Nieuwste aanvragen</h2>
		{#if bk.requests.length}
			<ul class="adm-list">
				{#each bk.requests as b (b.id)}
					<li>
						<a href="/admin/boekingen/{b.id}" style:font-weight={b.isRead ? '500' : '700'}>{bookingRef(b.number)} · {b.firstName} {b.lastName ?? ''}</a>
						<span class="adm-muted">{b.serviceTitle ?? ''}{b.estimateCents ? ` · ± ${formatEuro(Math.round(b.estimateCents * (1 + b.vatRate / 100)), true)}` : ''}</span>
					</li>
				{/each}
			</ul>
			<p class="adm-hint">{bk.lastMonth} aanvra{bk.lastMonth === 1 ? 'ag' : 'gen'} in de laatste 30 dagen.</p>
		{:else}
			<p class="adm-muted">Geen open aanvragen.</p>
		{/if}
		{#if bk.messages.length}
			<h3>Ongelezen berichten</h3>
			<ul class="adm-list">
				{#each bk.messages as m (m.id)}
					<li><a href="/admin/berichten/{m.id}">{m.firstName} {m.lastName ?? ''}</a> <span class="adm-muted">{m.subject ?? m.message.slice(0, 50)}</span></li>
				{/each}
			</ul>
		{/if}
	</section>
</div>

<h2 class="adm-sr">Website</h2>
<div class="adm-grid">
	<div class="adm-card adm-stat"><strong>{data.unpublished}</strong><span>wijzigingen nog niet online</span></div>
	<div class="adm-card adm-stat">
		<strong>{data.unread}</strong><span><a href="/admin/berichten">ongelezen berichten</a></span>
	</div>
	<div class="adm-card adm-stat"><strong>{data.projects}</strong><span>projecten online</span></div>
	<div class="adm-card adm-stat">
		<span>Laatst gepubliceerd</span>
		<span style="color:var(--ink);font-size:17px">{data.live ? fmt(data.live) : 'Nog niet'}</span>
		{#if data.build?.status === 'failed'}<span class="adm-pill adm-pill--bad">Laatste poging mislukt</span>{/if}
	</div>
</div>

<section class="adm-card">
	<h2>Aandachtspunten</h2>
	{#if data.gaps.length}
		<ul class="adm-guide" style="padding-left:1.2em;margin:0">
			{#each data.gaps as g (g.text)}<li><a href={g.href}>{g.text}</a></li>{/each}
		</ul>
	{:else}
		<p class="adm-muted">Niets te melden. Alles ziet er goed uit.</p>
	{/if}
</section>

<section class="adm-card adm-guide">
	<h2>Zo werkt het</h2>
	<p><strong>Opslaan is nog niet publiceren.</strong> Wat u opslaat, staat veilig in het CMS maar nog niet op de website. Pas als u bovenaan op <strong>Publiceren</strong> klikt, wordt de website opnieuw opgebouwd. Dat duurt een paar minuten; daarna staat er <strong>Live</strong>.</p>
	<p><strong>Een project met voor- en na-foto toevoegen:</strong></p>
	<ol>
		<li>Ga naar <a href="/admin/projecten">Projecten</a> en klik op <strong>Nieuw project</strong>.</li>
		<li>Vul de titel in, kies de dienst en schrijf één zin over het werk.</li>
		<li>Kies een voor-foto en een na-foto, genomen vanop dezelfde plek. Het moeten er altijd twee zijn.</li>
		<li>Vink <strong>Zichtbaar op de website</strong> aan, sla op en klik op <strong>Publiceren</strong>.</li>
	</ol>
	<p><strong>Aanvragen</strong> via de prijsberekening komen per e-mail binnen en staan onder <a href="/admin/boekingen">Boekingen</a>. Open een aanvraag, kies een datum (of doe het in de <a href="/admin/planner">Planner</a>) en mail de klant met <strong>Bevestiging mailen</strong>. De prijzen zelf past u aan onder <a href="/admin/prijzen">Prijzen</a>.</p>
	<p><strong>Berichten</strong> via het contactformulier komen per e-mail binnen op het adres uit <a href="/admin/instellingen">Instellingen</a>, en staan ook onder <a href="/admin/berichten">Berichten</a>. Ze worden na 12 maanden automatisch verwijderd.</p>
	<p>Met <strong>Voorbeeld</strong> in elk scherm ziet u een pagina zoals ze eruit zal zien, nog voor u publiceert.</p>
</section>
