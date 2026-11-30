import { Link } from "@tanstack/react-router";
import { CopyIcon, EyeIcon, LockIcon, LockOpenIcon, PencilIcon } from "lucide-react";
import { useState } from "react";
import { CertificateLightbox } from "@/components/shared/certificate-lightbox";
import { CertificatePreview } from "@/components/shared/certificate-preview";
import { ItemMenu } from "@/components/shared/item-menu";
import { CERTIFICATE_TEMPLATES } from "@/lib/certificate-templates";
import { DESIGNS, type Design } from "@/lib/designs";
import { type FilterGroup, pastDateFilter } from "@/lib/filters";
import { ResourceList } from "@/components/shared/resource-list";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { PLACEHOLDER_CERTIFICATE_FIELDS } from "@/lib/certificate-fields";
import { DropdownMenuItem } from "@/components/ui/dropdown-menu";

function certificateTemplatesUsing(design: Design): string[] {
	return CERTIFICATE_TEMPLATES.filter((t) => t.designName === design.name).map((t) => t.name);
}

const FILTERS: FilterGroup<Design>[] = [
	{
		options: [
			{ kind: "values", label: "Format", getValues: (d) => [d.format] },
			pastDateFilter("Creation Date", (d) => d.createdAt),
			{ kind: "values", label: "Used in Certificate Templates", getValues: certificateTemplatesUsing },
		],
	},
];

function DesignActions({ id }: { id: string }) {
	return (
		<>
			<Button variant="outline">
				<CopyIcon /> Copy
			</Button>
			<Button render={<Link to="/designs/create" search={{ designTemplateId: id }} />}>
				<PencilIcon /> Edit
			</Button>
		</>
	);
}

export function DesignList() {
	// ponytail: privacy lives in local state until designs come from the API
	const [privateIds, setPrivateIds] = useState<ReadonlySet<string>>(
		() => new Set(DESIGNS.filter((d) => d.isPrivate).map((d) => d.id)),
	);
	const designs = DESIGNS.map((d) => ({ ...d, isPrivate: privateIds.has(d.id) }));

	function handleTogglePrivate(id: string) {
		setPrivateIds((prev) => {
			const next = new Set(prev);
			if (next.has(id)) next.delete(id);
			else next.add(id);
			return next;
		});
	}

	return (
		<ResourceList
			noun="design"
			filters={FILTERS}
			items={designs}
			columns={[
				{ header: "Type", cell: (d) => <Badge variant="secondary">{d.kind}</Badge> },
				{ header: "Format", cell: (d) => d.format },
			]}
			renderDetails={(d) => (
				<>
					<div className="flex items-center gap-2">
						<Badge variant="secondary">{d.kind}</Badge>
						<Badge variant="outline">{d.format}</Badge>
						{d.isPrivate && (
							<Badge variant="secondary">
								<LockIcon /> Private
							</Badge>
						)}
					</div>
					<CertificateLightbox
						title={`Preview of ${d.name}`}
						trigger={
							<Button variant="ghost" size="sm" className="-ml-2 w-fit text-primary hover:text-primary">
								<EyeIcon /> Preview
							</Button>
						}
					>
						<CertificatePreview fields={PLACEHOLDER_CERTIFICATE_FIELDS} className="max-w-none" />
					</CertificateLightbox>
				</>
			)}
			renderNameLink={(d, name) => (
				<Link to="/designs/create" search={{ designTemplateId: d.id }} className="hover:underline">
					{name}
				</Link>
			)}
			renderActions={(d) => <DesignActions id={d.id} />}
			// ponytail: delete is a no-op until designs come from the API
			renderMenu={(d) => (
				<ItemMenu noun="design" name={d.name} onDelete={() => {}}>
					<DropdownMenuItem onClick={() => handleTogglePrivate(d.id)}>
						{d.isPrivate ? (
							<>
								<LockOpenIcon /> Make Public
							</>
						) : (
							<>
								<LockIcon /> Make Private
							</>
						)}
					</DropdownMenuItem>
				</ItemMenu>
			)}
		/>
	);
}
