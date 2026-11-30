import { useReducer, useState } from "react";
import { EditorCanvas, type PaperSize } from "@/features/design-editor/components/editor-canvas";
import { EditorSidebar } from "@/features/design-editor/components/editor-sidebar";
import { DEFAULT_DESIGN_ELEMENTS } from "@/features/design-editor/default-design";
import { elementAsUpload } from "@/features/design-editor/element-catalog";
import { attributeText } from "@/features/design-editor/text-presets";
import type { Orientation } from "@/lib/design-gallery";
import { type EditorState, editorReducer, type PageSize } from "@/features/design-editor/editor-store";

/** logical page size in px at 96 DPI, landscape */
const PAPER_PX: Record<PaperSize, PageSize> = {
	a4: { width: 1123, height: 794 },
	letter: { width: 1056, height: 816 },
};

const INITIAL_STATE: EditorState = {
	uploads: [],
	customAttributes: [],
	elements: [...DEFAULT_DESIGN_ELEMENTS],
	selectedId: null,
	editingId: null,
};

export function DesignEditor() {
	// the default design is portrait A4; the sidebar's orientation tabs only filter templates
	const [orientation] = useState<Orientation>("portrait");
	const [paper, setPaper] = useState<PaperSize>("a4");
	const [zoom, setZoom] = useState(95);
	const [state, dispatch] = useReducer(editorReducer, INITIAL_STATE);
	const landscape = PAPER_PX[paper];
	const page =
		orientation === "landscape" ? landscape : { width: landscape.height, height: landscape.width };

	return (
		<div className="flex min-h-0 flex-1">
			<EditorSidebar
				uploads={state.uploads}
				usedUploadIds={
					new Set(state.elements.flatMap((e) => (e.kind === "image" ? [e.uploadId] : [])))
				}
				onUpload={(upload) => {
					dispatch({ type: "upload", upload });
					dispatch({ type: "addImage", upload, page });
				}}
				onUseUpload={(upload) => dispatch({ type: "addImage", upload, page })}
				onAddText={(specs) => dispatch({ type: "addText", specs, page })}
				customAttributes={state.customAttributes}
				onUseAttribute={(attribute) =>
					dispatch({ type: "addText", specs: [attributeText(attribute.placeholder)], page })
				}
				onCreateAttribute={(attribute) => dispatch({ type: "addAttribute", attribute })}
				elements={state.elements}
				selectedId={state.selectedId}
				dispatch={dispatch}
				onAddElement={(item) => dispatch({ type: "addImage", upload: elementAsUpload(item), page })}
				onAddQr={(source, value) => dispatch({ type: "addQr", source, value, page })}
			/>
			<EditorCanvas
				orientation={orientation}
				paper={paper}
				onPaperChange={setPaper}
				zoom={zoom}
				onZoomChange={setZoom}
				page={page}
				state={state}
				dispatch={dispatch}
			/>
		</div>
	);
}
