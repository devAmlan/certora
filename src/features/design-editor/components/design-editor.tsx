import { type ReactNode, useReducer, useState } from "react";
import { EditorCanvas } from "@/features/design-editor/components/editor-canvas";
import { EditorSidebar } from "@/features/design-editor/components/editor-sidebar";
import { type EditorDocument, pagePixels } from "@/features/design-editor/design-document";
import { elementAsUpload } from "@/features/design-editor/element-catalog";
import { attributeText } from "@/features/design-editor/text-presets";
import { type EditorHistory, editorHistoryReducer, initialHistory } from "@/features/design-editor/editor-history";
import type { EditorAction } from "@/features/design-editor/editor-store";
import { useUndoShortcuts } from "@/features/design-editor/hooks/use-undo-shortcuts";

function initialState(document: EditorDocument): EditorHistory {
	return initialHistory({
		paper: document.paper,
		orientation: document.orientation,
		customAttributes: [...document.customAttributes],
		elements: [...document.elements],
		selectedId: null,
		editingId: null,
	});
}

type DesignEditorProps = {
	/** the design to open; read once on mount, so key the editor by design id */
	initialDocument: EditorDocument;
	/** page header, given the document as currently edited (e.g. for a save button) */
	renderHeader: (document: EditorDocument) => ReactNode;
};

export function DesignEditor({ initialDocument, renderHeader }: DesignEditorProps) {
	const [zoom, setZoom] = useState(95);
	const [history, dispatchHistory] = useReducer(editorHistoryReducer, initialDocument, initialState);
	const state = history.present;
	const { paper, orientation } = state;
	const page = pagePixels(paper, orientation);
	const canUndo = history.past.length > 0;
	const canRedo = history.future.length > 0;

	function dispatch(action: EditorAction) {
		dispatchHistory({ type: "apply", action, at: Date.now() });
	}
	const undo = () => dispatchHistory({ type: "undo" });
	const redo = () => dispatchHistory({ type: "redo" });
	useUndoShortcuts(undo, redo);

	function handleApplyTemplate(document: EditorDocument) {
		dispatch({
			type: "replaceDocument",
			paper: document.paper,
			orientation: document.orientation,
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
					usedUploadIds={
						new Set(state.elements.flatMap((e) => (e.kind === "image" ? [e.uploadId] : [])))
					}
					onUpload={(upload) => dispatch({ type: "addImage", upload, page })}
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
					onPaperChange={(next) => dispatch({ type: "setPaper", paper: next })}
					canUndo={canUndo}
					canRedo={canRedo}
					onUndo={undo}
					onRedo={redo}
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
