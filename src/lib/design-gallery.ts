// ponytail: static placeholder data until gallery design templates come from the API
export const GALLERY_CATEGORIES = [
	"Course",
	"CPD",
	"Completion",
	"Participation",
	"Webinar",
	"Training",
	"Recognition",
	"Achievement",
] as const;

export type Orientation = "landscape" | "portrait";

export type GalleryTemplate = {
	id: string;
	category: (typeof GALLERY_CATEGORIES)[number];
	orientation: Orientation;
};

export const GALLERY_TEMPLATES: GalleryTemplate[] = [
	{ id: "t1", category: "Completion", orientation: "landscape" },
	{ id: "t2", category: "Recognition", orientation: "landscape" },
	{ id: "t3", category: "Course", orientation: "portrait" },
	{ id: "t4", category: "Participation", orientation: "landscape" },
	{ id: "t5", category: "Completion", orientation: "portrait" },
	{ id: "t6", category: "Training", orientation: "landscape" },
	{ id: "t7", category: "Recognition", orientation: "portrait" },
	{ id: "t8", category: "Completion", orientation: "landscape" },
];
