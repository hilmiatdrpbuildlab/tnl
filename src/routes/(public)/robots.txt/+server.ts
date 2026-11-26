import { getBuild } from '$lib/server/content';

export const prerender = true;

/**
 * AI assistants and their crawlers, allowed explicitly (GEO): answer engines can only recommend
 * TNL if they may read the site. A crawler that matches its own group ignores `*`, so each group
 * repeats the private paths. To keep the site out of AI training but in AI answers, change the
 * training crawlers (GPTBot, ClaudeBot, Google-Extended, Applebot-Extended, CCBot) to Disallow: /.
 */
const AI_CRAWLERS = [
	// Answer engines: fetch pages to answer a question or cite a source.
	'OAI-SearchBot',
	'ChatGPT-User',
	'PerplexityBot',
	'Perplexity-User',
	'Claude-SearchBot',
	'Claude-User',
	// Model training.
	'GPTBot',
	'ClaudeBot',
	'Google-Extended',
	'Applebot-Extended',
	'CCBot'
];

const PRIVATE = 'Disallow: /admin\nDisallow: /api/\n';

export function GET() {
	const { siteUrl, noindex } = getBuild();
	// Until the domain move the *.workers.dev build blocks all crawlers.
	const body = noindex
		? 'User-agent: *\nDisallow: /\n'
		: `User-agent: *\n${PRIVATE}\n` +
			AI_CRAWLERS.map((ua) => `User-agent: ${ua}\nAllow: /\n${PRIVATE}`).join('\n') +
			`\nSitemap: ${siteUrl}/sitemap.xml\n`;
	return new Response(body, { headers: { 'content-type': 'text/plain; charset=utf-8' } });
}