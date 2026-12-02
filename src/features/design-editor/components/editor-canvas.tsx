import { EyeIcon, ImageIcon, InfoIcon, LockIcon, Redo2Icon, Undo2Icon } from "lucide-react";
import { useRef } from "react";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { BUILT_IN_ATTRIBUTES } from "@/features/design-editor/attributes";
import { BackgroundImageDialog } from "@/features/design-editor/components/background-image-dialog";
import { CanvasElement } from "@/features/design-editor/components/canvas-element";
import { PreviewDialog } from "@/features/design-editor/components/preview-dialog";
import {
	backgroundOf,
	type EditorAction,
	type EditorState,
	type PageSize,
} from "@/features/design-editor/editor-store";
import type { Orientation } from "@/shared/design-document";

export type PaperSize = "a4" | "letter";

const RATIOS: Record<PaperSize, number> = { a4: 297 / 210, letter: 11 / 8.5 };

export function EditorCanvas({
	orientation,
	paper,
	onPaperChange,
	zoom,
	onZoomChange,
	page,
	state,
	dispatch,
	canUndo,
	canRedo,
	onUndo,
	onRedo,
}: {
	orientation: Orientation;
	paper: PaperSize;
	onPaperChange: (p: PaperSize) => void;
	zoom: number;
	onZoomChange: (z: number) => void;
	page: PageSize;
	state: EditorState;
	dispatch: (action: EditorAction) => void;
	canUndo: boolean;
	canRedo: boolean;
	onUndo: () => void;
	onRedo: () => void;
}) {
	const pageRef = useRef<HTMLDivElement>(null);
	const attributes = [...BUILT_IN_ATTRIBUTES, ...state.customAttributes];
	const ratio = orientation === "landscape" ? RATIOS[paper] : 1 / RATIOS[paper];
	// 100% zoom = fit the canvas width (landscape) or the same height (portrait)
	const background = backgroundOf(state.elements, page);
	const width = `${orientation === "landscape" ? zoom : zoom / RATIOS[paper] ** 2}%`;

	return (
		<div className="flex min-w-0 flex-1 flex-col">
			<div className="flex h-14 shrink-0 items-center gap-2 border-b px-4">
				<BackgroundImageDialog
					page={page}
					currentUploadId={background?.uploadId}
					onPick={(upload) => dispatch({ type: "setBackground", upload, page })}
					trigger={
						<Button variant="ghost">
							<ImageIcon /> {background ? "Change Background Image" : "Add Background Image"}
						</Button>
					}
				/>
				<Tooltip>
					<TooltipTrigger
						render={
							<Button variant="ghost" size="icon-sm" aria-label="Undo" disabled={!canUndo} onClick={onUndo} />
						}
					>
						<Undo2Icon />
					</TooltipTrigger>
					<TooltipContent>Undo (Ctrl+Z)</TooltipContent>
				</Tooltip>
				<Tooltip>
					<TooltipTrigger
						render={
							<Button variant="ghost" size="icon-sm" aria-label="Redo" disabled={!canRedo} onClick={onRedo} />
						}
					>
						<Redo2Icon />
					</TooltipTrigger>
					<TooltipContent>Redo (Ctrl+Shift+Z)</TooltipContent>
				</Tooltip>
				<div className="ml-auto flex gap-1">
					<Button variant="ghost" size="icon-sm" aria-label="Lock">
						<LockIcon />
					</Button>
				</div>
			</div>
			<div className="flex h-14 shrink-0 items-center gap-3 px-4">
				<span className="text-sm text-muted-foreground">Paper Size:</span>
				<ToggleGroup
					value={[paper]}
					onValueChange={(v) => v[0] && onPaperChange(v[0] as PaperSize)}
					variant="outline"
				>
					<ToggleGroupItem value="a4">A4</ToggleGroupItem>
					<ToggleGroupItem value="letter">US Letter</ToggleGroupItem>
				</ToggleGroup>
				<Tooltip>
					<TooltipTrigger
						aria-label="Background image size"
						className="rounded-full text-muted-foreground outline-none hover:text-primary focus-visible:ring-2 focus-visible:ring-ring"
					>
						<InfoIcon className="size-4" />
					</TooltipTrigger>
					<TooltipContent side="right">
						Background image size:
						<br />
						Minimum - {page.width} x {page.height} pixels
					</TooltipContent>
				</Tooltip>
				<PreviewDialog
					elements={state.elements}
					customAttributes={state.customAttributes}
					page={page}
					trigger={
						<Button variant="outline" className="ml-auto">
							<EyeIcon /> Preview
						</Button>
					}
				/>
			</div>
			<div className="min-h-0 flex-1 overflow-auto bg-muted/30 p-6 pt-20 pb-20">
				{/* dynamic size: depends on paper, orientation and zoom */}
				<div
					ref={pageRef}
					aria-label="Design page"
					role="region"
					onPointerDown={(e) => {
						if (e.target === e.currentTarget) dispatch({ type: "select", id: null });
					}}
					className="@container relative mx-auto border bg-background shadow-sm"
					style={{ width, aspectRatio: ratio }}
				>
					{state.elements.map((element) => (
						<CanvasElement
							key={element.id}
							element={element}
							pageWidth={page.width}
							pageRef={pageRef}
							isSelected={state.selectedId === element.id}
							isEditing={state.editingId === element.id}
							attributes={attributes}
							dispatch={dispatch}
						/>
					))}
				</div>
			</div>
			<div className="flex shrink-0 items-center justify-end gap-3 px-6 py-3">
				<div className="w-48">
					<Slider
						min={25}
						max={200}
						value={[zoom]}
						onValueChange={(v) => onZoomChange(Array.isArray(v) ? (v[0] ?? zoom) : v)}
					/>
				</div>
				<span className="w-10 text-right text-sm text-muted-foreground">{zoom}%</span>
			</div>
		</div>
	);
}
