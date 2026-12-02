import type { CSSProperties } from "react";
import { LINE_HEIGHT, type TextElement } from "@/features/design-editor/editor-store";
import { FONT_FAMILY_CLASS } from "@/features/design-editor/text-presets";
import { cn } from "@/lib/utils";

/** logical page px → a length that tracks the page's rendered width (the page is a size container) */
export function pageUnit(pageWidth: number): (n: number) => string {
	return (n) => `${(n / pageWidth) * 100}cqw`;
}

export function textClassName(element: TextElement): string {
	return cn(
		"block w-full text-center break-words whitespace-pre-wrap",
		FONT_FAMILY_CLASS[element.fontFamily],
		element.isUppercase && "uppercase",
		element.isItalic && "italic",
	);
}

export function textStyle(element: TextElement, u: (n: number) => string): CSSProperties {
	return {
		fontSize: u(element.fontSize),
		fontWeight: element.fontWeight,
		letterSpacing: u(element.letterSpacing),
		lineHeight: LINE_HEIGHT,
		color: element.color,
	};
}
