import { ResourceList } from "@/components/shared/resource-list";
import { RecipientTable } from "@/features/recipients/components/recipient-table";
import { RecipientsEmptyState } from "@/features/recipients/components/recipients-empty-state";
import { RECIPIENT_FILTERS } from "@/features/recipients/recipient-filters";
import { SAMPLE_RECIPIENTS } from "@/features/recipients/sample-recipients";

export function RecipientList() {
	return (
		<ResourceList
			noun="recipient"
			filters={RECIPIENT_FILTERS}
			items={SAMPLE_RECIPIENTS}
			renderTable={(items) => <RecipientTable recipients={items} />}
			emptyState={<RecipientsEmptyState />}
		/>
	);
}
