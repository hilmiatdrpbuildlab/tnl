<script lang="ts">
	import { page } from '$app/state';
	import CalculatorView from '$lib/views/CalculatorView.svelte';

	let { data } = $props();
	const ctx = $derived({ content: data.content, layout: data.layout, path: page.url.pathname, turnstileSiteKey: data.turnstileSiteKey });
</script>

<CalculatorView {ctx} />
