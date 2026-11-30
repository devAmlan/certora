import type { EditorElement, PageSize, TextElement } from "@/features/design-editor/editor-store";
import { svgDataUrl, svgStar } from "@/features/design-editor/svg";
import { TEXT_COLOR } from "@/features/design-editor/text-presets";

// ponytail: the starter design until templates are saved and loaded from the API

/** portrait A4 at 96 DPI */
const DEFAULT_DESIGN_PAGE: PageSize = { width: 794, height: 1123 };

const PRIMARY = "#4f39f6";
const MUTED = "#737373";
const { width: W, height: H } = DEFAULT_DESIGN_PAGE;

const CONTENT_X = 80;
const CONTENT_WIDTH = W - CONTENT_X * 2;
const SIGNATORY_WIDTH = 222;
const RIGHT_SIGNATORY_X = W - CONTENT_X - SIGNATORY_WIDTH;
const BADGE = { cx: W / 2, cy: 905, r: 63 };

/** coloured border, corner dots, card, rules and the "completed" seal */
const FRAME_SVG = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
<rect width="${W}" height="${H}" fill="${PRIMARY}"/>
${[
	[26, 26],
	[W - 26, 26],
	[26, H - 26],
	[W - 26, H - 26],
]
	.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="10" fill="#ffffff" fill-opacity="0.8"/>`)
	.join("")}
<rect x="34" y="34" width="${W - 68}" height="${H - 68}" rx="24" fill="#ffffff" stroke="#ffffff" stroke-opacity="0.7" stroke-width="5"/>
<line x1="${W / 2 - 190}" y1="490" x2="${W / 2 + 190}" y2="490" stroke="${PRIMARY}" stroke-opacity="0.6" stroke-width="1.5"/>
<line x1="${CONTENT_X}" y1="940" x2="${CONTENT_X + SIGNATORY_WIDTH}" y2="940" stroke="${PRIMARY}" stroke-opacity="0.6" stroke-width="1.5"/>
<line x1="${RIGHT_SIGNATORY_X}" y1="940" x2="${RIGHT_SIGNATORY_X + SIGNATORY_WIDTH}" y2="940" stroke="${PRIMARY}" stroke-opacity="0.6" stroke-width="1.5"/>
<circle cx="${BADGE.cx}" cy="${BADGE.cy}" r="${BADGE.r}" fill="${PRIMARY}" fill-opacity="0.05" stroke="${PRIMARY}" stroke-opacity="0.4" stroke-width="3"/>
${svgStar(BADGE.cx - 20, 872, 9, PRIMARY)}${svgStar(BADGE.cx, 870, 11, PRIMARY)}${svgStar(BADGE.cx + 20, 872, 9, PRIMARY)}
</svg>`;

const FRAME_SRC = svgDataUrl(FRAME_SVG);

type TextInit = Partial<Omit<TextElement, "kind">> & Pick<TextElement, "id" | "text" | "y" | "fontSize">;

function text(init: TextInit): TextElement {
	return {
		kind: "text",
		x: CONTENT_X,
		width: CONTENT_WIDTH,
		rotation: 0,
		fontWeight: 400,
		fontFamily: "sans",
		isUppercase: false,
		isItalic: false,
		letterSpacing: 0,
		color: TEXT_COLOR,
		...init,
	};
}

function signatory(id: string, x: number, name: string, role: string): TextElement[] {
	return [
		text({ id: `${id}-name`, text: name, x, width: SIGNATORY_WIDTH, y: 914, fontSize: 16, fontWeight: 600, isUppercase: true }),
		text({ id: `${id}-role`, text: role, x, width: SIGNATORY_WIDTH, y: 950, fontSize: 14, color: MUTED }),
	];
}

export const DEFAULT_DESIGN_ELEMENTS: readonly EditorElement[] = [
	{
		id: "frame",
		kind: "image",
		uploadId: "default-frame",
		name: "Certificate frame",
		src: FRAME_SRC,
		x: 0,
		y: 0,
		width: W,
		height: H,
		rotation: 0,
		isLocked: true,
	},
	text({ id: "issuer", text: "[issuer.name]", y: 100, fontSize: 14, color: MUTED }),
	text({
		id: "title",
		text: "Certificate\nof participation",
		y: 150,
		fontSize: 60,
		fontFamily: "serif",
		color: PRIMARY,
	}),
	text({
		id: "certify",
		text: "This is to certify that",
		y: 362,
		fontSize: 14,
		isUppercase: true,
		letterSpacing: 1,
		color: MUTED,
	}),
	text({
		id: "recipient",
		text: "[recipient.name]",
		y: 404,
		fontSize: 56,
		fontFamily: "serif",
		isItalic: true,
	}),
	text({
		id: "description",
		text: "demonstrated exceptional engagement and involvement during the [certificate_template.name], which took place from 02–04 April 2026, exhibiting an enthusiastic and dedicated approach, actively participating for a total of 12 hours.",
		y: 522,
		fontSize: 14,
		color: MUTED,
	}),
	...signatory("left-signatory", CONTENT_X, "Dr. Abbie Robbins", "Manager"),
	...signatory("right-signatory", RIGHT_SIGNATORY_X, "James Fraser", "CTO"),
	text({
		id: "badge-label",
		text: "Completed",
		x: BADGE.cx - 50,
		width: 100,
		y: 892,
		fontSize: 13,
		fontWeight: 600,
		isUppercase: true,
		color: PRIMARY,
	}),
	text({ id: "badge-year", text: "2026", x: BADGE.cx - 50, width: 100, y: 912, fontSize: 13, color: PRIMARY }),
	text({
		id: "certificate-id",
		text: "Certificate ID: [certificate.uuid] · Issuing Date: [certificate.issued_on]",
		y: 1008,
		fontSize: 12,
		color: MUTED,
	}),
];
