import { type ReactNode, useReducer, useState } from "react";
import { EditorCanvas, type PaperSize } from "@/features/design-editor/components/editor-canvas";
import { EditorSidebar } from "@/features/design-editor/components/editor-sidebar";
import { type EditorDocument, pagePixels } from "@/features/design-editor/design-document";
import { elementAsUpload } from "@/features/design-editor/element-catalog";
import { attributeText } from "@/features/design-editor/text-presets";
import { type EditorState, editorReducer } from "@/features/design-editor/editor-store";

function initialState(document: EditorDocument): EditorState {
	return {
		uploads: [],
		customAttributes: [...document.customAttributes],
		elements: [...document.elements],
		selectedId: null,
		editingId: null,
	};
}

type DesignEditorProps = {
	/** the design to open; read once on mount, so key the editor by design id */
	initialDocument: EditorDocument;
	/** page header, given the document as currently edited (e.g. for a save button) */
	renderHeader: (document: EditorDocument) => ReactNode;
};

export function DesignEditor({ initialDocument, renderHeader }: DesignEditorProps) {
	const [orientation, setOrientation] = useState(initialDocument.orientation);
	const [paper, setPaper] = useState<PaperSize>(initialDocument.paper);
	const [zoom, setZoom] = useState(95);
	const [state, dispatch] = useReducer(editorReducer, initialDocument, initialState);
	const page = pagePixels(paper, orientation);

	function handleApplyTemplate(document: EditorDocument) {
		setPaper(document.paper);
		setOrientation(document.orientation);
		dispatch({
			type: "replaceDocument",
			elements: document.elements,
			customAttributes: document.customAttributes,
		});
	}

	return (
		<>
			{renderHeader({
				paper,
				orientation,
				elements: state.elements,
				customAttributes: state.customAttributes,
			})}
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
					orientation={orientation}
					onApplyTemplate={handleApplyTemplate}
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
		</>
	);
}
