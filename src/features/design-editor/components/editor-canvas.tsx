import { EyeIcon, GemIcon, ImageIcon, InfoIcon, LockIcon, Redo2Icon, Undo2Icon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import type { Orientation } from "@/features/design-editor/components/editor-sidebar";

export type PaperSize = "a4" | "letter";

const RATIOS: Record<PaperSize, number> = { a4: 297 / 210, letter: 11 / 8.5 };

export function EditorCanvas({
	orientation,
	paper,
	onPaperChange,
	zoom,
	onZoomChange,
}: {
	orientation: Orientation;
	paper: PaperSize;
	onPaperChange: (p: PaperSize) => void;
	zoom: number;
	onZoomChange: (z: number) => void;
}) {
	const ratio = orientation === "landscape" ? RATIOS[paper] : 1 / RATIOS[paper];
	// 100% zoom = fit the canvas width (landscape) or the same height (portrait)
	const width = `${orientation === "landscape" ? zoom : zoom / RATIOS[paper] ** 2}%`;

	return (
		<div className="flex min-w-0 flex-1 flex-col">
			<div className="flex h-14 shrink-0 items-center gap-2 border-b px-4">
				<Button variant="ghost">
					<ImageIcon /> Add Background Image
				</Button>
				<Button variant="ghost" size="icon-sm" aria-label="Undo" disabled>
					<Undo2Icon />
				</Button>
				<Button variant="ghost" size="icon-sm" aria-label="Redo" disabled>
					<Redo2Icon />
				</Button>
				<div className="ml-auto flex gap-1">
					<Button variant="ghost" size="icon-sm" aria-label="Premium">
						<GemIcon />
					</Button>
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
				<InfoIcon className="size-4 text-muted-foreground" />
				<Button variant="outline" className="ml-auto">
					<EyeIcon /> Preview
				</Button>
			</div>
			<div className="min-h-0 flex-1 overflow-auto bg-muted/30 p-6">
				{/* dynamic size: depends on paper, orientation and zoom */}
				<div className="mx-auto border bg-background shadow-sm" style={{ width, aspectRatio: ratio }} />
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
