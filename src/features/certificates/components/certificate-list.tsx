import { ResourceList } from "@/components/shared/resource-list";
import { CertificateTable } from "@/features/certificates/components/certificate-table";
import { CertificatesEmptyState } from "@/features/certificates/components/certificates-empty-state";
import { CERTIFICATE_FILTERS } from "@/lib/certificate-filters";
import { presetFilter } from "@/lib/filters";
import { SAMPLE_CERTIFICATES } from "@/lib/sample-certificates";

type CertificateListProps = {
	/** pre-applies the "Certificate Template Name is …" filter */
	templateName?: string;
};

export function CertificateList({ templateName }: CertificateListProps) {
	const templateFilter =
		templateName === undefined
			? undefined
			: presetFilter(CERTIFICATE_FILTERS, "Certificate Template", "Name", [templateName]);

	return (
		<ResourceList
			noun="certificate"
			filters={CERTIFICATE_FILTERS}
			items={SAMPLE_CERTIFICATES}
			initialFilters={templateFilter ? [templateFilter] : []}
			renderTable={(items) => <CertificateTable certificates={items} />}
			emptyState={<CertificatesEmptyState />}
		/>
	);
}
