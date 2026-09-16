/**
 * Single source of truth for identity, contact details, and navigation.
 *
 * `contact.phone` is rendered only on the resume page. Set it to `null` to
 * remove it from the site and every structured-data block at once.
 */

export const site = {
	name: 'Gjonpjer Kola',
	initials: 'GK',
	title: 'Gjonpjer Kola',
	// role: 'Computer Science & Engineering student, University of Michigan',
	tagline:
		'Computer Science & Engineering at the University of Michigan, working on low-latency and distributed systems.',
	description:
		'Gjonpjer Kola is a Computer Science & Engineering student at the University of Michigan focused on low-latency, concurrent, and distributed systems.',
	url: 'https://gjonpjer.github.io',
	location: 'Ann Arbor, Michigan',
	resumePdf: '/Gjonpjer_Kola_Resume.pdf',
} as const;

export const contact = {
	email: 'gjonpjer@umich.edu',
	phone: '(586)-359-7134',
	linkedin: {
		label: 'linkedin.com/in/gjonpjer-kola',
		href: 'https://www.linkedin.com/in/gjonpjer-kola',
	},
	github: {
		label: 'github.com/gjonpjer',
		href: 'https://github.com/gjonpjer',
	},
} as const;

export type NavItem = {
	label: string;
	href: string;
	description: string;
};

export const nav: NavItem[] = [
	{ label: 'Home', href: '/', description: 'Introduction and featured work' },
	{ label: 'About', href: '/about/', description: 'Background, interests, and how I work' },
	{ label: 'Experience', href: '/experience/', description: 'Teaching and engineering roles' },
	{ label: 'Projects', href: '/projects/', description: 'Systems I have designed and built' },
	{ label: 'Resume', href: '/resume/', description: 'Full resume, on page and as a PDF' },
];
