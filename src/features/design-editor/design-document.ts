import type { Attribute } from "@/features/design-editor/attributes";
import type { PaperSize } from "@/features/design-editor/components/editor-canvas";
import type { EditorElement, PageSize } from "@/features/design-editor/editor-store";
import { ELEMENT_CATEGORIES, elementAsUpload } from "@/features/design-editor/element-catalog";
import { svgDataUrl, svgDocument } from "@/features/design-editor/svg";
import { builtinAssetUrl } from "@/lib/assets";
import type {
	DesignCustomAttribute,
	DesignDocument,
	DesignElement,
	Orientation,
} from "@/shared/design-document";

/** everything the editor needs to open a design, and what it saves */
export type EditorDocument = {
	paper: PaperSize;
	orientation: Orientation;
	elements: readonly EditorElement[];
	customAttributes: readonly Attribute[];
};

/** logical page size in px at 96 DPI, landscape */
const PAPER_PX: Record<PaperSize, PageSize> = {
	a4: { width: 1123, height: 794 },
	letter: { width: 1056, height: 816 },
};

/** the page in logical px for a paper size and orientation */
export function pagePixels(paper: PaperSize, orientation: Orientation): PageSize {
	const landscape = PAPER_PX[paper];
	return orientation === "landscape" ? landscape : { width: landscape.height, height: landscape.width };
}

/** "Start blank": an empty A4 landscape page */
export const BLANK_EDITOR_DOCUMENT: EditorDocument = {
	paper: "a4",
	orientation: "landscape",
	elements: [],
	customAttributes: [],
};

/** Elements-panel artwork, drawn in code: the document stores only its id. */
const CATALOG_IMAGE_SOURCES: ReadonlyMap<string, string> = new Map(
	ELEMENT_CATEGORIES.flatMap((category) =>
		category.items.map((item): [string, string] => {
			const upload = elementAsUpload(item);
			return [upload.id, upload.url];
		}),
	),
);

/** Ids used before artwork moved to the CDN, mapped to their built-in replacement. */
const LEGACY_ASSET_IDS: ReadonlyMap<string, string> = new Map([
	["default-frame", "builtin:frame-classic-indigo-portrait"],
]);

const BUILTIN = "builtin:";

/**
 * The id a document stores for an image. Elements-panel artwork is also uploaded as
 * `builtin:element-<id>` (backend gallery seed), so saved designs reference that and the server
 * renderer can draw it; old ids map to their built-in replacement.
 */
function documentAssetId(uploadId: string): string {
	const legacy = LEGACY_ASSET_IDS.get(uploadId);
	if (legacy) return legacy;
	return CATALOG_IMAGE_SOURCES.has(uploadId) ? `${BUILTIN}${uploadId}` : uploadId;
}

/** The editor-side id for a stored asset id: catalog artwork keeps its panel id. */
function editorAssetId(assetId: string): string {
	const catalogId = assetId.startsWith(BUILTIN) ? assetId.slice(BUILTIN.length) : assetId;
	return CATALOG_IMAGE_SOURCES.has(catalogId) ? catalogId : assetId;
}

function resolveImageSource(assetId: string): string | undefined {
	const id = editorAssetId(LEGACY_ASSET_IDS.get(assetId) ?? assetId);
	// catalog artwork draws from the bundled copy (identical to the uploaded one)
	return CATALOG_IMAGE_SOURCES.get(id) ?? builtinAssetUrl(id);
}

// artwork colours are design data, not theme tokens
const MISSING_IMAGE_SRC = svgDataUrl(
	svgDocument(
		200,
		120,
		`<rect width="200" height="120" fill="#f4f4f5" stroke="#a1a1aa" stroke-width="2" stroke-dasharray="6 4"/><text x="100" y="64" text-anchor="middle" font-family="sans-serif" font-size="13" fill="#71717a">Image unavailable</text>`,
	),
);

/**
 * True when the design contains images uploaded in this browser session. Until uploads are
 * stored on the server they can't be loaded again after a reload.
 */
export function hasSessionUploads(elements: readonly EditorElement[]): boolean {
	return elements.some((e) => e.kind === "image" && resolveImageSource(e.uploadId) === undefined);
}

function toDocumentElement(element: EditorElement): DesignElement {
	const base = {
		id: element.id,
		x: element.x,
		y: element.y,
		width: element.width,
		rotation: element.rotation,
		isLocked: element.isLocked ?? false,
	};
	switch (element.kind) {
		case "image":
			return {
				...base,
				kind: "image",
				assetId: documentAssetId(element.uploadId),
				name: element.name,
				height: element.height,
			};
		case "text":
			return {
				...base,
				kind: "text",
				text: element.text,
				fontSize: element.fontSize,
				fontWeight: element.fontWeight,
				fontFamily: element.fontFamily,
				isUppercase: element.isUppercase,
				isItalic: element.isItalic,
				letterSpacing: element.letterSpacing,
				color: element.color,
			};
		case "qr":
			return { ...base, kind: "qr", source: element.source, value: element.value, color: element.color };
		default: {
			const unreachable: never = element;
			return unreachable;
		}
	}
}

function fromDocumentElement(element: DesignElement): EditorElement {
	switch (element.kind) {
		case "image": {
			const { assetId, ...rest } = element;
			return {
				...rest,
				uploadId: editorAssetId(assetId),
				src: resolveImageSource(assetId) ?? MISSING_IMAGE_SRC,
			};
		}
		case "text":
		case "qr":
			return element;
		default: {
			const unreachable: never = element;
			return unreachable;
		}
	}
}

function toDocumentAttribute(attribute: Attribute): DesignCustomAttribute {
	return {
		placeholder: attribute.placeholder,
		label: attribute.label,
		group: "custom",
		type: attribute.type,
		scope: attribute.scope,
		dateFormat: null,
		isCustom: true,
	};
}

function fromDocumentAttribute(attribute: DesignCustomAttribute): Attribute {
	return {
		placeholder: attribute.placeholder,
		label: attribute.label,
		group: "Custom",
		type: attribute.type,
		scope: attribute.scope,
		sample: () => attribute.label,
	};
}

export function toDesignDocument(editor: EditorDocument): DesignDocument {
	return {
		schemaVersion: 1,
		page: { size: editor.paper, orientation: editor.orientation },
		customAttributes: editor.customAttributes.map(toDocumentAttribute),
		elements: editor.elements.map(toDocumentElement),
	};
}

export function fromDesignDocument(document: DesignDocument): EditorDocument {
	return {
		paper: document.page.size,
		orientation: document.page.orientation,
		elements: document.elements.map(fromDocumentElement),
		customAttributes: document.customAttributes.map(fromDocumentAttribute),
	};
}
