import { FilePenLineIcon, IdCardIcon, PlusIcon } from "lucide-react";
import { ItemMenu } from "@/components/shared/item-menu";
import { ResourceList } from "@/components/shared/resource-list";
import { Button } from "@/components/ui/button";
import { IssueCredentialsDialog } from "@/features/credential-templates/components/issue-credentials-dialog";

type CredentialTemplate = { id: string; name: string; createdAt: Date };

// ponytail: static sample until credential templates come from the API; filter options are a guess
const TEMPLATES: CredentialTemplate[] = [{ id: "c1", name: "The AI Notes", createdAt: new Date() }];
const FILTERS = ["Creation Date", "Design Template"];

function TemplateActions({ template }: { template: CredentialTemplate }) {
	return (
		<>
			<Button variant="outline">
				<IdCardIcon /> View
			</Button>
			<IssueCredentialsDialog
				templates={TEMPLATES}
				defaultTemplateId={template.id}
				trigger={
					<Button variant="outline">
						<PlusIcon /> Issue
					</Button>
				}
			/>
		</>
	);
}

export function CredentialTemplateList() {
	return (
		<ResourceList
			noun="credential template"
			filters={FILTERS}
			items={TEMPLATES}
			renderDetails={() => (
				<Button variant="ghost" size="sm" className="-ml-2 w-fit text-primary hover:text-primary">
					<FilePenLineIcon /> Add Details
				</Button>
			)}
			renderActions={(t) => <TemplateActions template={t} />}
			// ponytail: delete is a no-op until templates come from the API
			renderMenu={(t) => <ItemMenu noun="credential template" name={t.name} onDelete={() => {}} />}
		/>
	);
}
