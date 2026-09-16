import { getCollection, type CollectionEntry } from 'astro:content';

export type Project = CollectionEntry<'projects'>;

/** Published projects, in index order. Drafts never appear anywhere. */
export async function getPublishedProjects(): Promise<Project[]> {
	const entries = await getCollection('projects', ({ data }) => data.draft !== true);
	return entries.sort((a, b) => a.data.order - b.data.order);
}

export function projectPath(project: Project): string {
	return `/projects/${project.id}/`;
}

export function projectLabel(project: Project): string {
	return project.data.shortTitle ?? project.data.title;
}
