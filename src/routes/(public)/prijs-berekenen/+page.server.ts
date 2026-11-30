import { redirect } from '@sveltejs/kit';
import { getContent } from '$lib/server/content';

export function load() {
	const content = getContent();
	// Without published prices there is nothing to calculate: old links land on the contact page.
	if (!content.priceItems.length) redirect(308, '/contact');
	return { content };
}
