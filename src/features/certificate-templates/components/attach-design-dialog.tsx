import { CheckIcon, ImageIcon, PlusIcon } from "lucide-react";
import { motion } from "motion/react";
import { type ReactElement, useState } from "react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogHeader,
	DialogTitle,
	DialogTrigger,
} from "@/components/ui/dialog";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { EmptyIllustration } from "@/components/shared/empty-illustration";
import { ChooseDesignDialog } from "@/features/certificate-templates/components/choose-design-dialog";
import { DESIGN_KINDS, DESIGNS, type DesignKind } from "@/lib/designs";
import { cn } from "@/lib/utils";

const ALL = "all";

function isDesignKind(value: unknown): value is DesignKind {
	return DESIGN_KINDS.some((k) => k === value);
}

type AttachDesignDialogProps = {
	trigger: ReactElement;
	/** ids of the designs already attached; preselected when the dialog opens */
	attachedIds: readonly string[];
	onAttach: (ids: string[]) => void;
};

export function AttachDesignDialog({ trigger, attachedIds, onAttach }: AttachDesignDialogProps) {
	const [isOpen, setIsOpen] = useState(false);
	const [kind, setKind] = useState<DesignKind | typeof ALL>(ALL);
	const [selectedIds, setSelectedIds] = useState<ReadonlySet<string>>(new Set());
	const designs = DESIGNS.filter((d) => kind === ALL || d.kind === kind);

	function handleOpenChange(open: boolean) {
		setIsOpen(open);
		if (open) {
			setKind(ALL);
			setSelectedIds(new Set(attachedIds));
		}
	}

	function handleToggle(id: string, checked: boolean) {
		setSelectedIds((prev) => {
			const next = new Set(prev);
			if (checked) next.add(id);
			else next.delete(id);
			return next;
		});
	}

	function handleAttach() {
		onAttach([...selectedIds]);
		setIsOpen(false);
	}

	const createDesignButton = (
		<ChooseDesignDialog
			trigger={
				<Button variant="outline">
					<PlusIcon /> Create New Design
				</Button>
			}
		/>
	);

	return (
		<Dialog open={isOpen} onOpenChange={handleOpenChange}>
			<DialogTrigger render={trigger} />
			<DialogContent className="gap-0 p-0 sm:max-w-5xl">
				<motion.div
					className="flex h-[80vh] min-w-0 flex-col"
					initial={{ opacity: 0, y: 8 }}
					animate={{ opacity: 1, y: 0 }}
					transition={{ duration: 0.2, ease: "easeOut" }}
				>
					<DialogHeader className="items-start gap-1.5 border-b px-6 py-5 pr-14 text-left">
						<DialogTitle className="text-xl">
							Select the design(s) you want to attach to the certificate template
						</DialogTitle>
						<DialogDescription className="text-sm">
							Select at least one design to attach to the certificate template.
						</DialogDescription>
					</DialogHeader>
					<div className="shrink-0 overflow-x-auto border-b px-6">
						<Tabs
							value={kind}
							onValueChange={(v) => setKind(isDesignKind(v) ? v : ALL)}
						>
							<TabsList variant="line" className="w-max gap-6">
								<TabsTrigger value={ALL} className="flex-none">
									All Designs
								</TabsTrigger>
								{DESIGN_KINDS.map((k) => (
									<TabsTrigger key={k} value={k} className="flex-none">
										{k}s
									</TabsTrigger>
								))}
							</TabsList>
						</Tabs>
					</div>
					<div className="min-h-0 flex-1 overflow-y-auto">
						{DESIGNS.length === 0 ? (
							<div className="flex h-full flex-col items-center justify-center gap-4 p-6 text-center">
								<ImageIcon className="size-16 text-muted-foreground/40" strokeWidth={1} />
								<p className="max-w-sm text-sm text-muted-foreground">
									You don't have any designs yet. Please create your first design to add it to the
									certificate template.
								</p>
								{createDesignButton}
							</div>
						) : designs.length === 0 ? (
							<div className="flex h-full flex-col items-center justify-center gap-6 p-6 text-center">
								<EmptyIllustration icon={ImageIcon} />
								<p className="text-sm text-muted-foreground">
									You don't have any {kind === ALL ? "" : `${kind.toLowerCase()} `}designs yet.
								</p>
							</div>
						) : (
							<ul className="grid grid-cols-1 content-start gap-4 p-6 sm:grid-cols-2 lg:grid-cols-3">
								{designs.map((d) => {
									const isSelected = selectedIds.has(d.id);
									return (
										<li key={d.id}>
											<label
												className={cn(
													"flex cursor-pointer flex-col overflow-hidden rounded-xl border transition-colors hover:bg-muted/30 has-focus-visible:ring-2 has-focus-visible:ring-ring",
													isSelected && "border-primary bg-primary/5 hover:bg-primary/5",
												)}
											>
												<div className="flex aspect-[4/3] items-center justify-center border-b bg-muted/40">
													<ImageIcon className="size-10 text-muted-foreground/40" strokeWidth={1} />
												</div>
												<div className="flex items-center gap-3 p-4">
													<div className="flex min-w-0 flex-1 flex-col gap-0.5">
														<span className="truncate font-medium">{d.name}</span>
														<span className="text-sm text-muted-foreground">{d.kind}</span>
													</div>
													<Checkbox
														aria-label={`Select ${d.name}`}
														checked={isSelected}
														onCheckedChange={(checked) => handleToggle(d.id, checked)}
													/>
												</div>
											</label>
										</li>
									);
								})}
							</ul>
						)}
					</div>
					{DESIGNS.length > 0 && (
						<div className="flex shrink-0 justify-end gap-2 border-t px-6 py-4">
							{createDesignButton}
							<Button disabled={selectedIds.size === 0} onClick={handleAttach}>
								<CheckIcon /> Add to Certificate Template
							</Button>
						</div>
					)}
				</motion.div>
			</DialogContent>
		</Dialog>
	);
}
