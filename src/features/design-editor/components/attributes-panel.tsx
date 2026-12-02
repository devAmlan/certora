import { CalendarIcon, InfoIcon, type LucideIcon, MailIcon, TypeIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import {
	ATTRIBUTE_GROUPS,
	type Attribute,
	BUILT_IN_ATTRIBUTES,
} from "@/features/design-editor/attributes";
import { AddCustomAttributeDialog } from "@/features/design-editor/components/add-custom-attribute-dialog";

const TYPE_ICON: Record<Attribute["type"], LucideIcon> = {
	text: TypeIcon,
	date: CalendarIcon,
	email: MailIcon,
};

type AttributesPanelProps = {
	customAttributes: readonly Attribute[];
	onUse: (attribute: Attribute) => void;
	onCreate: (attribute: Attribute) => void;
};

export function AttributesPanel({ customAttributes, onUse, onCreate }: AttributesPanelProps) {
	const attributes = [...BUILT_IN_ATTRIBUTES, ...customAttributes];

	return (
		<>
			<div className="flex h-14 shrink-0 items-center border-b px-4 font-medium">Attributes</div>
			<div className="flex min-h-0 flex-1 flex-col gap-5 overflow-y-auto p-4">
				<AddCustomAttributeDialog
					existing={attributes}
					onCreate={(attribute) => {
						onCreate(attribute);
						onUse(attribute);
					}}
				/>
				{ATTRIBUTE_GROUPS.map((group) => {
					const inGroup = attributes.filter((a) => a.group === group);
					return (
						<section key={group} className="flex flex-col gap-1 border-b pb-4 last:border-b-0">
							<h3 className="mb-1 text-sm font-medium">{group}</h3>
							{inGroup.length === 0 && (
								<p className="text-sm text-muted-foreground">No custom attributes yet.</p>
							)}
							{inGroup.map((attribute) => {
								const Icon = TYPE_ICON[attribute.type];
								return (
									<div key={attribute.placeholder} className="flex items-center gap-2 py-1">
										<Icon aria-hidden className="size-4 shrink-0 text-muted-foreground" />
										<span className="min-w-0 truncate text-sm text-muted-foreground">
											{attribute.label}
										</span>
										{attribute.info && (
											<Tooltip>
												<TooltipTrigger
													aria-label={`About ${attribute.label}`}
													className="shrink-0 rounded-sm text-muted-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
												>
													<InfoIcon className="size-3.5" />
												</TooltipTrigger>
												<TooltipContent className="max-w-56">{attribute.info}</TooltipContent>
											</Tooltip>
										)}
										<Button
											variant="outline"
											size="xs"
											className="ml-auto border-primary/40 text-primary hover:text-primary"
											aria-label={`Use ${attribute.label}`}
											onClick={() => onUse(attribute)}
										>
											Use
										</Button>
									</div>
								);
							})}
						</section>
					);
				})}
			</div>
		</>
	);
}
