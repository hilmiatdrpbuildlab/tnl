<script lang="ts">
	import { enhance } from '$app/forms';

	let { data } = $props();
	const f = $derived(data.filter);
	let selected = $state<string[]>([]);
	const allIds = $derived(data.messages.map((m) => m.id));
	const allOn = $derived(selected.length > 0 && selected.length === allIds.length);
	const fmt = (iso: string) =>
		new Intl.DateTimeFormat('nl-BE', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Europe/Brussels' }).format(new Date(iso));
	const tabs = $derived([
		{ map: 'inbox', label: 'Inbox', n: data.counts.inbox },
		{ map: 'unread', label: 'Ongelezen', n: data.counts.unread },
		{ map: 'archived', label: 'Archief', n: data.counts.archived },
		{ map: 'all', label: 'Alles', n: null }
	]);
	// Switching folders keeps the search.
	const tabHref = (map: string) =>
		'?' + [['map', map], ['q', f.q], ['van', f.from], ['tot', f.to]].filter(([, v]) => v).map(([k, v]) => `${k}=${encodeURIComponent(v!)}`).join('&');
	const clear = () => (selected = []);
</script>

<svelte:head><title>Berichten | TNL Group CMS</title></svelte:head>
<header class="adm-head">
	<div>
		<h1>Berichten</h1>
		<p>Berichten via het contactformulier; ze komen ook per e-mail binnen. Archiveer wat afgehandeld is. Berichten ouder dan 12 maanden worden automatisch verwijderd: exporteer ze eerst als u ze wilt bewaren.</p>
	</div>
	<a class="adm-btn" href="/admin/berichten/export?{data.query}" download>Exporteren (CSV)</a>
</header>

<nav class="adm-tabs" aria-label="Mappen">
	{#each tabs as tab (tab.map)}
		<a class="adm-btn adm-btn--sm" class:adm-btn--primary={f.view === tab.map} aria-current={f.view === tab.map ? 'page' : undefined} href={tabHref(tab.map)}>
			{tab.label}{#if tab.n !== null} ({tab.n}){/if}
		</a>
	{/each}
</nav>

<form method="GET" class="adm-card adm-filters" role="search">
	<input type="hidden" name="map" value={f.view} />
	<div class="adm-field"><label for="q">Zoeken</label><input id="q" name="q" type="text" value={f.q} placeholder="Naam, e-mail, onderwerp of tekst" /></div>
	<div class="adm-field"><label for="van">Ontvangen vanaf</label><input id="van" name="van" type="date" value={f.from} /></div>
	<div class="adm-field"><label for="tot">tot en met</label><input id="tot" name="tot" type="date" value={f.to} /></div>
	<div class="adm-actions"><button class="adm-btn adm-btn--primary">Zoeken</button>{#if f.q || f.from || f.to}<a class="adm-btn" href="?map={f.view}">Wissen</a>{/if}</div>
</form>

{#if data.messages.length}
	<form method="POST" use:enhance={() => async ({ update }) => { clear(); await update(); }}>
		<div class="adm-actions" aria-live="polite">
			<span class="adm-muted">{selected.length ? `${selected.length} geselecteerd` : 'Selecteer berichten om ze samen te behandelen.'}</span>
			{#if selected.length}
				{#if f.view === 'archived'}
					<button class="adm-btn adm-btn--sm" formaction="?/archive" name="archive" value="0">Terug naar inbox</button>
				{:else}
					<button class="adm-btn adm-btn--sm" formaction="?/archive" name="archive" value="1">Archiveren</button>
				{/if}
				<button class="adm-btn adm-btn--sm" formaction="?/markRead" name="read" value="1">Markeer gelezen</button>
				<button class="adm-btn adm-btn--sm" formaction="?/markRead" name="read" value="0">Markeer ongelezen</button>
			{/if}
		</div>
		<table class="adm-table">
			<thead>
				<tr>
					<th style="width:1%"><input type="checkbox" aria-label="Alles selecteren" checked={allOn} onchange={(e) => (selected = e.currentTarget.checked ? [...allIds] : [])} /></th>
					<th>Van</th><th>Onderwerp</th><th>Ontvangen</th>
				</tr>
			</thead>
			<tbody>
				{#each data.messages as m (m.id)}
					<tr>
						<td><input type="checkbox" name="id" value={m.id} bind:group={selected} aria-label="Bericht van {m.firstName} selecteren" /></td>
						<td>
							<a href="/admin/berichten/{m.id}" style:font-weight={m.isRead ? '400' : '600'}>{m.firstName} {m.lastName ?? ''}</a>
							{#if !m.isRead}<span class="adm-pill adm-pill--on">Nieuw</span>{/if}
							{#if m.archivedAt && f.view !== 'archived'}<span class="adm-pill">Gearchiveerd</span>{/if}
							{#if !m.notifiedAt}<span class="adm-pill adm-pill--warn" title="De e-mailmelding kon niet worden verstuurd">Geen e-mail</span>{/if}
						</td>
						<td class="adm-muted">{m.subject ?? m.message.slice(0, 60)}</td>
						<td class="adm-muted">{fmt(m.createdAt)}</td>
					</tr>
				{/each}
			</tbody>
		</table>
	</form>
	{#if data.messages.length === 500}<p class="adm-hint">De eerste 500 worden getoond. Verfijn de zoekopdracht of exporteer.</p>{/if}
{:else}
	<p class="adm-muted">{f.q || f.from || f.to ? 'Geen berichten voor deze zoekopdracht.' : f.view === 'archived' ? 'Het archief is leeg.' : 'Geen berichten.'}</p>
{/if}