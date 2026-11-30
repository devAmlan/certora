export const DESIGN_KINDS = [
	"Badge",
	"Certificate",
	"Transcript",
	"Training record",
	"Assessment",
	"Letter",
] as const;

export type DesignKind = (typeof DESIGN_KINDS)[number];

export type Design = {
	id: string;
	name: string;
	kind: DesignKind;
	format: string;
	createdAt: Date;
	isPrivate: boolean;
};

// ponytail: static sample until designs come from the API
export const DESIGNS: Design[] = [
	{
		id: "d1",
		name: "My design #1",
		kind: "Certificate",
		format: "A4 · Landscape",
		createdAt: new Date(),
		isPrivate: false,
	},
];
