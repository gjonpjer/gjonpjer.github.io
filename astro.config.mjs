// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

// https://astro.build/config
export default defineConfig({
	site: 'https://gjonpjer.github.io',
	trailingSlash: 'always',
	// Astro's HTML compressor deletes the newline between a text node and an
	// inline element on the next source line, which silently glues words to
	// links ("teach" + "EECS 491" -> "teachEECS 491"). Leaving source
	// whitespace intact is worth far more than the few bytes it costs.
	compressHTML: false,
	integrations: [sitemap()],
	build: {
		format: 'directory',
	},
});
