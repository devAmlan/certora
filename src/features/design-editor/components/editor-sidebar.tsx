import {
	BracketsIcon,
	ChevronLeftIcon,
	FilterIcon,
	ImageIcon,
	LayersIcon,
	LayoutTemplateIcon,
	type LucideIcon,
	PlusIcon,
	QrCodeIcon,
	ShapesIcon,
	TypeIcon,
} from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import type { Attribute } from "@/features/design-editor/attributes";
import { AttributesPanel } from "@/features/design-editor/components/attributes-panel";
import { ElementsPanel } from "@/features/design-editor/components/elements-panel";
import { LayersPanel } from "@/features/design-editor/components/layers-panel";
import { QrCodesPanel } from "@/features/design-editor/components/qr-codes-panel";
import type { ElementAsset } from "@/features/design-editor/element-catalog";
import { TextPanel } from "@/features/design-editor/components/text-panel";
import { UploadsPanel } from "@/features/design-editor/components/uploads-panel";
import type {
	EditorAction,
	EditorElement,
	QrSource,
	TextSpec,
	Upload,
} from "@/features/design-editor/editor-store";
import { GALLERY_TEMPLATES, type Orientation } from "@/lib/design-gallery";
import { cn } from "@/lib/utils";

const TOOLS = [
	{ id: "templates", label: "Templates", icon: LayoutTemplateIcon },
	{ id: "uploads", label: "Uploads", icon: ImageIcon },
	{ id: "elements", label: "Elements", icon: ShapesIcon },
	{ id: "text", label: "Text", icon: TypeIcon },
	{ id: "attributes", label: "Attributes", icon: BracketsIcon },
	{ id: "qr", label: "QR Codes", icon: QrCodeIcon },
	{ id: "layers", label: "Layers", icon: LayersIcon },
] as const satisfies readonly { id: string; label: string; icon: LucideIcon }[];

type ToolId = (typeof TOOLS)[number]["id"];

/** browses gallery templates; the orientation tabs only filter the list, not the canvas */
function TemplatesPanel() {
	const [orientation, setOrientation] = useState<Orientation>("landscape");
	const templates = GALLERY_TEMPLATES.filter((t) => t.orientation === orientation);
	const tileAspect = orientation === "landscape" ? "aspect-[4/3]" : "aspect-[3/4]";

	return (
		<>
			<div className="flex h-14 shrink-0 items-center gap-2 border-b px-4">
				<Button variant="ghost" size="icon-sm" aria-label="Back to categories">
					<ChevronLeftIcon />
				</Button>
				<span className="font-medium">Certificates</span>
			</div>
			<Tabs value={orientation} onValueChange={(v) => setOrientation(v === "portrait" ? "portrait" : "landscape")}>
				<TabsList variant="line" className="w-full shrink-0 border-b">
					<TabsTrigger value="landscape">Landscape</TabsTrigger>
					<TabsTrigger value="portrait">Portrait</TabsTrigger>
				</TabsList>
			</Tabs>
			<div className="flex shrink-0 items-center gap-2 p-3">
				<Button variant="outline">
					<FilterIcon /> Category
				</Button>
				<Button variant="outline" size="icon" aria-label="Add filter">
					<PlusIcon />
				</Button>
				<Button variant="ghost" className="ml-auto text-muted-foreground">
					Clear
				</Button>
			</div>
			<div className="min-h-0 flex-1 overflow-y-auto">
				<div className="grid grid-cols-2 gap-3 p-3 pt-0">
					<button
						type="button"
						aria-label="Start with a blank certificate"
						className={cn(
							"flex items-center justify-center rounded-lg border bg-muted/30 text-muted-foreground hover:bg-muted/50",
							tileAspect,
						)}
					>
						<PlusIcon />
					</button>
					{templates.map((t) => (
						<button
							key={t.id}
							type="button"
							aria-label={`Use template ${t.id}`}
							className={cn("rounded-lg border bg-muted/30 hover:bg-muted/50", tileAspect)}
						/>
					))}
				</div>
			</div>
		</>
	);
}

type EditorSidebarProps = {
	uploads: readonly Upload[];
	usedUploadIds: ReadonlySet<string>;
	onUpload: (upload: Upload) => void;
	onUseUpload: (upload: Upload) => void;
	onAddText: (specs: readonly TextSpec[]) => void;
	customAttributes: readonly Attribute[];
	onUseAttribute: (attribute: Attribute) => void;
	onCreateAttribute: (attribute: Attribute) => void;
	elements: readonly EditorElement[];
	selectedId: string | null;
	dispatch: (action: EditorAction) => void;
	onAddElement: (item: ElementAsset) => void;
	onAddQr: (source: QrSource, value: string) => void;
};

export function EditorSidebar({
	uploads,
	usedUploadIds,
	onUpload,
	onUseUpload,
	onAddText,
	customAttributes,
	onUseAttribute,
	onCreateAttribute,
	elements,
	selectedId,
	dispatch,
	onAddElement,
	onAddQr,
}: EditorSidebarProps) {
	const [tool, setTool] = useState<ToolId>("templates");

	return (
		<div className="flex min-h-0 shrink-0 border-r">
			<nav className="flex w-20 shrink-0 flex-col border-r">
				{TOOLS.map((t) => (
					<button
						key={t.id}
						type="button"
						onClick={() => setTool(t.id)}
						className={cn(
							"flex h-18 flex-col items-center justify-center gap-1.5 text-xs text-muted-foreground transition-colors hover:text-foreground [&_svg]:size-5",
							tool === t.id && "bg-primary/10 text-primary",
						)}
					>
						<t.icon />
						{t.label}
					</button>
				))}
			</nav>
			<div className="flex min-h-0 w-72 flex-col">
				{tool === "templates" ? (
					<TemplatesPanel />
				) : tool === "uploads" ? (
					<UploadsPanel
						uploads={uploads}
						usedUploadIds={usedUploadIds}
						onUpload={onUpload}
						onUse={onUseUpload}
					/>
				) : tool === "elements" ? (
					<ElementsPanel onAdd={onAddElement} />
				) : tool === "text" ? (
					<TextPanel onAdd={onAddText} />
				) : tool === "attributes" ? (
					<AttributesPanel
						customAttributes={customAttributes}
						onUse={onUseAttribute}
						onCreate={onCreateAttribute}
					/>
				) : tool === "qr" ? (
					<QrCodesPanel onAdd={onAddQr} />
				) : (
					<LayersPanel elements={elements} selectedId={selectedId} dispatch={dispatch} />
				)}
			</div>
		</div>
	);
}
