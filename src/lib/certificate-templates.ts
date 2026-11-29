// ponytail: static placeholder data until certificate design templates come from the API
export const CERTIFICATE_CATEGORIES = [
	"Course",
	"CPD",
	"Completion",
	"Participation",
	"Webinar",
	"Training",
	"Recognition",
	"Achievement",
] as const;

export type CertificateTemplate = { id: string; category: (typeof CERTIFICATE_CATEGORIES)[number] };

export const CERTIFICATE_TEMPLATES: CertificateTemplate[] = [
	{ id: "t1", category: "Completion" },
	{ id: "t2", category: "Recognition" },
	{ id: "t3", category: "Course" },
	{ id: "t4", category: "Participation" },
	{ id: "t5", category: "Completion" },
	{ id: "t6", category: "Training" },
	{ id: "t7", category: "Recognition" },
	{ id: "t8", category: "Completion" },
];
