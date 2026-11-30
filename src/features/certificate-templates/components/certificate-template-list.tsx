import { Link } from "@tanstack/react-router";
import { CopyIcon, FilePenLineIcon, IdCardIcon, PencilIcon, PlusIcon } from "lucide-react";
import { ItemMenu } from "@/components/shared/item-menu";
import { type FilterGroup, pastDateFilter } from "@/lib/filters";
import { ResourceList } from "@/components/shared/resource-list";
import { IssueCertificatesDialog } from "@/components/shared/issue-certificates-dialog";
import { Button } from "@/components/ui/button";
import { DropdownMenuItem } from "@/components/ui/dropdown-menu";
import { CERTIFICATE_TEMPLATES, type CertificateTemplateSummary } from "@/lib/certificate-templates";

const FILTERS: FilterGroup<CertificateTemplateSummary>[] = [
	{
		options: [
			pastDateFilter("Creation Date", (t) => t.createdAt),
			{ kind: "values", label: "Design Template", getValues: (t) => [t.designName] },
		],
	},
];

function TemplateActions({ template }: { template: CertificateTemplateSummary }) {
	return (
		<>
			<Button
				variant="outline"
				nativeButton={false}
				render={<Link to="/certificates" search={{ templateName: template.name }} />}
			>
				<IdCardIcon /> View
			</Button>
			<IssueCertificatesDialog
				templates={CERTIFICATE_TEMPLATES}
				defaultTemplateId={template.id}
				trigger={
					<Button>
						<PlusIcon /> Issue
					</Button>
				}
			/>
		</>
	);
}

export function CertificateTemplateList() {
	return (
		<ResourceList
			noun="certificate template"
			filters={FILTERS}
			items={CERTIFICATE_TEMPLATES}
			renderDetails={() => (
				<Button variant="ghost" size="sm" className="-ml-2 w-fit text-primary hover:text-primary">
					<FilePenLineIcon /> Add Details
				</Button>
			)}
			renderActions={(t) => <TemplateActions template={t} />}
			// ponytail: copy and delete are no-ops until templates come from the API
			renderMenu={(t) => (
				<ItemMenu noun="certificate template" name={t.name} onDelete={() => {}}>
					<DropdownMenuItem
						render={<Link to="/certificate-templates/$templateId/edit" params={{ templateId: t.id }} />}
					>
						<PencilIcon /> Edit
					</DropdownMenuItem>
					<DropdownMenuItem>
						<CopyIcon /> Copy
					</DropdownMenuItem>
				</ItemMenu>
			)}
		/>
	);
}
