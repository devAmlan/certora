import type { TextSpec } from "@/features/design-editor/editor-store";

/** design colours are template data, so they stay fixed in dark mode */
export const TEXT_COLOR = "#242424";

type TextDefaults = Omit<TextSpec, "text" | "offsetY">;

const BODY: TextDefaults = {
	width: 360,
	fontSize: 20,
	fontWeight: 400,
	fontFamily: "sans",
	isUppercase: false,
	isItalic: false,
	letterSpacing: 0,
	color: TEXT_COLOR,
};

function text(value: string, overrides: Partial<TextSpec> = {}): TextSpec {
	return { ...BODY, text: value, offsetY: 0, ...overrides };
}

export const PLAIN_TEXT: TextSpec = text("Your text here");

/** an attribute placed on the page shows its placeholder until issued */
export function attributeText(placeholder: string): TextSpec {
	return text(placeholder);
}

export const TEXT_STYLES = [
	{ id: "heading", label: "Add heading", spec: text("Heading", { width: 560, fontSize: 56, fontWeight: 700 }) },
	{
		id: "subheading",
		label: "Add subheading",
		spec: text("Subheading", { width: 480, fontSize: 36, fontWeight: 600 }),
	},
	{ id: "normal", label: "Add normal text", spec: text("Normal text") },
] as const;

export type TextCombination = { id: string; label: string; specs: readonly TextSpec[] };

export const TEXT_COMBINATIONS: readonly TextCombination[] = [
	{
		id: "certificate-of-achievement",
		label: "Certificate of achievement title",
		specs: [
			text("Certificate", {
				width: 640,
				fontSize: 64,
				fontWeight: 700,
				isUppercase: true,
				letterSpacing: 2,
				offsetY: -20,
			}),
			text("of achievement", {
				width: 640,
				fontSize: 18,
				fontWeight: 500,
				isUppercase: true,
				letterSpacing: 4,
				offsetY: 32,
			}),
		],
	},
	{
		id: "certificate-of-completion",
		label: "Certificate of completion with recipient name",
		specs: [
			text("Certificate of completion", {
				width: 720,
				fontSize: 44,
				fontWeight: 700,
				isUppercase: true,
				offsetY: -56,
			}),
			text("This is to proudly certify that", { width: 480, fontSize: 16, offsetY: 0 }),
			text("[recipient.name]", { width: 480, fontSize: 32, offsetY: 48 }),
		],
	},
	{
		id: "signature",
		label: "Signature with name and role",
		specs: [
			text("Signature", { width: 320, fontSize: 48, fontFamily: "script", offsetY: -48 }),
			text("Name Surname", { width: 320, fontSize: 22, fontWeight: 700, offsetY: 8 }),
			text("Program Mentor", { width: 320, fontSize: 16, offsetY: 40 }),
		],
	},
	{
		id: "issue-date",
		label: "Issue date",
		specs: [
			text("[certificate.issued_on]", { width: 320, fontSize: 22, fontWeight: 700, offsetY: -16 }),
			text("Issue Date", { width: 320, fontSize: 18, offsetY: 24 }),
		],
	},
];

// ponytail: "script" falls back to the system cursive font; self-host a script font before export
export const FONT_FAMILY_CLASS: Record<TextSpec["fontFamily"], string> = {
	sans: "font-sans",
	serif: "font-serif",
	script: "font-[cursive]",
};
