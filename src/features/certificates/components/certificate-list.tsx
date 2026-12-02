import { useQuery } from "@tanstack/react-query";
import { ResourceList } from "@/components/shared/resource-list";
import { Skeleton } from "@/components/ui/skeleton";
import { type TemplateListParams, templateListQueryOptions } from "@/features/certificate-templates";
import { certificateListQueryOptions } from "@/features/certificates/api/certificate-queries";
import { CertificateTable } from "@/features/certificates/components/certificate-table";
import { CertificatesEmptyState } from "@/features/certificates/components/certificates-empty-state";
import {
	certificateFilters,
	certificateFiltersFromSearch,
	resolveCertificateListSearch,
	searchFromCertificateFilters,
	toCertificateListParams,
} from "@/features/certificates/list-search";
import {
	CERTIFICATE_SORT_LABELS,
	CERTIFICATE_SORTS,
	type CertificateListSearch,
} from "@/features/certificates/schemas";
import { toIssuedCertificate } from "@/features/certificates/to-issued-certificate";
import { useSession } from "@/hooks/use-session";

const SORT_OPTIONS = CERTIFICATE_SORTS.map((value) => ({ value, label: CERTIFICATE_SORT_LABELS[value] }));
/** templates for the "Certificate Template" filter (100 is the API's largest page) */
const TEMPLATE_CHOICES: TemplateListParams = { limit: 100, offset: 0, sort: "name" };

type CertificateListProps = {
	/** URL search params of `/certificates` */
	search: CertificateListSearch;
	/** replaces the URL search params */
	onSearchChange: (search: CertificateListSearch) => void;
};

export function CertificateList({ search, onSearchChange }: CertificateListProps) {
	const { activeWorkspace } = useSession();
	const resolved = resolveCertificateListSearch(search);
	const certificates = useQuery(certificateListQueryOptions(activeWorkspace.id, toCertificateListParams(resolved)));
	const templates = useQuery(templateListQueryOptions(activeWorkspace.id, TEMPLATE_CHOICES));
	const templateChoices = templates.data?.data.map((t) => ({ id: t.id, name: t.name })) ?? [];

	if (certificates.isPending) {
		return (
			<div className="flex flex-col gap-4 p-6" aria-busy>
				<Skeleton className="h-10 w-80" />
				<Skeleton className="h-72 rounded-xl" />
			</div>
		);
	}
	if (certificates.isError) {
		return (
			<div role="alert" className="flex flex-col items-center gap-3 p-24 text-center text-sm text-muted-foreground">
				Couldn't load your certificates.
				<button type="button" className="underline" onClick={() => void certificates.refetch()}>
					Try again
				</button>
			</div>
		);
	}

	// any change other than paging goes back to the first page
	function update(changes: CertificateListSearch) {
		onSearchChange({ ...search, page: undefined, ...changes });
	}

	return (
		<ResourceList
			noun="certificate"
			filters={certificateFilters(templateChoices)}
			items={certificates.data.data.map(toIssuedCertificate)}
			remote={{
				total: certificates.data.pagination.total,
				isFetching: certificates.isPlaceholderData,
				activeFilters: certificateFiltersFromSearch(search, templateChoices),
				onActiveFiltersChange: (filters) =>
					update({
						templateId: undefined,
						templateIdNot: undefined,
						status: undefined,
						statusNot: undefined,
						...searchFromCertificateFilters(filters, templateChoices),
					}),
				sortOptions: SORT_OPTIONS,
				sort: resolved.sort,
				onSortChange: (sort) => {
					const next = CERTIFICATE_SORTS.find((value) => value === sort);
					if (next) update({ sort: next });
				},
				search: resolved.search ?? "",
				onSearchChange: (value) => update({ search: value || undefined }),
				page: resolved.page,
				pageSize: resolved.pageSize,
				onPageChange: (page) => onSearchChange({ ...search, page }),
				onPageSizeChange: (pageSize) => update({ pageSize }),
			}}
			renderTable={(items) => <CertificateTable certificates={items} />}
			emptyState={<CertificatesEmptyState />}
		/>
	);
}
