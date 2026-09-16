import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

/**
 * Projects collection.
 *
 * Adding a project to the site means adding one markdown file to
 * src/content/projects/. Set `draft: true` to keep a stub out of the build.
 */
const projects = defineCollection({
	loader: glob({ base: './src/content/projects', pattern: '**/*.md' }),
	schema: z.object({
		/** Full project name, used as the page h1. */
		title: z.string(),
		/** Short name for nav and cards, when the full title is unwieldy. */
		shortTitle: z.string().optional(),
		/** One or two sentences for the projects index and meta description. */
		summary: z.string(),
		/** What you personally did, e.g. "Sole author". */
		role: z.string(),
		/**
		 * Note: there is deliberately no `context` field. Projects must not name the
		 * course they were built for, so the schema gives that nowhere to live.
		 */
		/** Human-readable date range. */
		period: z.string(),
		/** Languages and tools, rendered as tags. */
		stack: z.array(z.string()).min(1),
		/** Named diagram component to render, see src/components/diagrams/. */
		diagram: z.enum(['paxos', 'fileserver']).optional(),
		/** Caption printed under the diagram. */
		diagramCaption: z.string().optional(),
		/** External links: live site, paper, spec. No course-code repositories. */
		links: z
			.array(z.object({ label: z.string(), href: z.string().url() }))
			.default([]),
		/** Show on the home page. */
		featured: z.boolean().default(false),
		/** Ascending sort key for the index. */
		order: z.number().default(99),
		/** Drafts are excluded from every listing and generate no page. */
		draft: z.boolean().default(false),
	}),
});

export const collections = { projects };
