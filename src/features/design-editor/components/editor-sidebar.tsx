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
import { CERTIFICATE_TEMPLATES } from "@/lib/certificate-templates";
import { cn } from "@/lib/utils";

export type Orientation = "landscape" | "portrait";

const TOOLS: { id: string; label: string; icon: LucideIcon }[] = [
	{ id: "templates", label: "Templates", icon: LayoutTemplateIcon },
	{ id: "uploads", label: "Uploads", icon: ImageIcon },
	{ id: "elements", label: "Elements", icon: ShapesIcon },
	{ id: "text", label: "Text", icon: TypeIcon },
	{ id: "attributes", label: "Attributes", icon: BracketsIcon },
	{ id: "qr", label: "QR Codes", icon: QrCodeIcon },
	{ id: "layers", label: "Layers", icon: LayersIcon },
];

function TemplatesPanel({
	orientation,
	onOrientationChange,
}: {
	orientation: Orientation;
	onOrientationChange: (o: Orientation) => void;
}) {
	return (
		<>
			<div className="flex h-14 shrink-0 items-center gap-2 border-b px-4">
				<Button variant="ghost" size="icon-sm" aria-label="Back to categories">
					<ChevronLeftIcon />
				</Button>
				<span className="font-medium">Certificates</span>
			</div>
			<Tabs value={orientation} onValueChange={(v) => onOrientationChange(v as Orientation)}>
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
						className="flex aspect-[4/3] items-center justify-center rounded-lg border bg-muted/30 text-muted-foreground hover:bg-muted/50"
					>
						<PlusIcon />
					</button>
					{CERTIFICATE_TEMPLATES.map((t) => (
						<button
							key={t.id}
							type="button"
							aria-label={`Use template ${t.id}`}
							className="aspect-[4/3] rounded-lg border bg-muted/30 hover:bg-muted/50"
						/>
					))}
				</div>
			</div>
		</>
	);
}

export function EditorSidebar({
	orientation,
	onOrientationChange,
}: {
	orientation: Orientation;
	onOrientationChange: (o: Orientation) => void;
}) {
	const [tool, setTool] = useState("templates");
	const active = TOOLS.find((t) => t.id === tool);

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
					<TemplatesPanel orientation={orientation} onOrientationChange={onOrientationChange} />
				) : (
					<>
						<div className="flex h-14 shrink-0 items-center border-b px-4 font-medium">{active?.label}</div>
						{/* ponytail: only the Templates panel is built so far */}
						<p className="p-4 text-sm text-muted-foreground">Coming soon.</p>
					</>
				)}
			</div>
		</div>
	);
}
