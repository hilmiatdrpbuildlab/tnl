<script lang="ts">
	import { page } from '$app/state';
	import MessageView from '$lib/views/MessageView.svelte';

	let { data } = $props();
	const ctx = $derived({ content: data.content, layout: data.layout, path: page.url.pathname });
</script>

<MessageView {ctx} eyebrow="Prijs berekenen" title="Uw aanvraag is verstuurd" lead="Wij bekijken uw aanvraag en nemen zo snel mogelijk contact met u op om de datum en de definitieve prijs te bevestigen. U krijgt ook een bevestiging per e-mail." links={[{ href: "/", label: "Naar de homepage" }, { href: "/projecten", label: "Bekijk projecten" }]} />
