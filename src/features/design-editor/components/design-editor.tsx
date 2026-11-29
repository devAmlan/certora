import { useState } from "react";
import { EditorCanvas, type PaperSize } from "@/features/design-editor/components/editor-canvas";
import { EditorSidebar, type Orientation } from "@/features/design-editor/components/editor-sidebar";

export function DesignEditor() {
	const [orientation, setOrientation] = useState<Orientation>("landscape");
	const [paper, setPaper] = useState<PaperSize>("a4");
	const [zoom, setZoom] = useState(95);

	return (
		<div className="flex min-h-0 flex-1">
			<EditorSidebar orientation={orientation} onOrientationChange={setOrientation} />
			<EditorCanvas
				orientation={orientation}
				paper={paper}
				onPaperChange={setPaper}
				zoom={zoom}
				onZoomChange={setZoom}
			/>
		</div>
	);
}
