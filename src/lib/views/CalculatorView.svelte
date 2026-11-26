<script lang="ts">
	import PriceCalculator from '$lib/components/PriceCalculator.svelte';
	import SectionHeader from '$lib/components/SectionHeader.svelte';
	import Seo from '$lib/components/Seo.svelte';
	import { breadcrumbs, business, priceCatalog } from '$lib/schema-org';
	import { buildSeo } from '$lib/seo';
	import type { ContactBlocks } from '$lib/types';
	import type { ViewCtx } from './context';
	import SiteHeader from './SiteHeader.svelte';

	let { ctx }: { ctx: ViewCtx } = $props();
	const c = $derived(ctx.content);
	const page = $derived(
		c.pages.find((p) => p.slug === 'prijs-berekenen') ?? {
			slug: 'prijs-berekenen',
			title: 'Prijs berekenen',
			intro: '',
			seoTitle: null,
			metaDescription: null,
			noindex: false
		}
	);
	// The privacy notice is written once, on the contact page.
	const privacyNotice = $derived(
		((c.pages.find((p) => p.slug === 'contact')?.blocks ?? {}) as Partial<ContactBlocks>).privacyNotice ?? ''
	);
	const site = $derived(ctx.layout.siteUrl);
	const meta = $derived(
		buildSeo(
			{ title: page.title, seoTitle: page.seoTitle, description: page.metaDescription, fallbackDescription: page.intro, path: '/prijs-berekenen', noindex: page.noindex },
			site,
			ctx.layout.noindexSite
		)
	);
</script>

<Seo
	{meta}
	jsonLd={[
		business(c.settings, site, { priceItems: c.priceItems }),
		breadcrumbs([{ name: 'Home', path: '/' }, { name: page.title, path: '/prijs-berekenen' }], site),
		priceCatalog(c.priceItems, c.services, c.settings.calculator, site)
	]}
/>
<SiteHeader {ctx} />

<main id="main">
	<section class="tnl-section">
		<div class="tnl-container l-stack">
			<SectionHeader eyebrow="Richtprijs" title={page.title} lead={page.intro} level={1} />
			{#if c.priceItems.length}
				<PriceCalculator
					items={c.priceItems}
					services={c.services}
					settings={c.settings.calculator}
					company={c.settings.company}
					turnstileSiteKey={ctx.turnstileSiteKey}
					{privacyNotice}
					preview={ctx.preview}
				/>
			{:else}
				<p class="t-lead">De prijsberekening is even niet beschikbaar. <a href="/contact">Contacteer ons</a> voor een prijsofferte.</p>
			{/if}
		</div>
	</section>
</main>
