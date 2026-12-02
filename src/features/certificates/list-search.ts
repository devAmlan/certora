import type { ActiveFilter, FilterGroup, RemoteFilterOption } from "@/lib/filters";
import { filterId, filterLabel } from "@/lib/filters";
import { isPageSize, type PageSize } from "@/lib/pagination";
import type { IssuedCertificate } from "@/lib/certificate-types";
import {
	CERTIFICATE_STATUS_LABELS,
	CERTIFICATE_STATUSES,
	type CertificateListSearch,
	type CertificateSort,
	type CertificateStatusValue,
} from "./schemas";

const DEFAULT_PAGE_SIZE: PageSize = 100;
const DEFAULT_SORT: CertificateSort = "-createdAt";
const TEMPLATE_FILTER = "Certificate Template";
const STATUS_FILTER = "Status";

/** Query params for `GET /v1/certificates`. */
export type CertificateListParams = {
	limit: number;
	offset: number;
	sort: CertificateSort;
	search?: string;
	certificateTemplateId?: string[];
	certificateTemplateIdNot?: string[];
	status?: CertificateStatusValue[];
	statusNot?: CertificateStatusValue[];
	issueDateFrom?: string;
	issueDateTo?: string;
};

export type ResolvedCertificateListSearch = CertificateListSearch & {
	page: number;
	pageSize: PageSize;
	sort: CertificateSort;
};

export type TemplateChoice = { id: string; name: string };

export function resolveCertificateListSearch(search: CertificateListSearch): ResolvedCertificateListSearch {
	return {
		...search,
		page: search.page ?? 1,
		pageSize: isPageSize(search.pageSize) ? search.pageSize : DEFAULT_PAGE_SIZE,
		sort: search.sort ?? DEFAULT_SORT,
	};
}

export function toCertificateListParams(search: ResolvedCertificateListSearch): CertificateListParams {
	return {
		limit: search.pageSize,
		offset: (search.page - 1) * search.pageSize,
		sort: search.sort,
		search: search.search,
		certificateTemplateId: search.templateId,
		certificateTemplateIdNot: search.templateIdNot,
		status: search.status,
		statusNot: search.statusNot,
		issueDateFrom: search.issueDateFrom,
		issueDateTo: search.issueDateTo,
	};
}

export function certificateFilters(templates: readonly TemplateChoice[]): FilterGroup<IssuedCertificate>[] {
	return [
		{
			options: [
				{ kind: "remote", label: TEMPLATE_FILTER, values: [...new Set(templates.map((t) => t.name))] },
				{ kind: "remote", label: STATUS_FILTER, values: CERTIFICATE_STATUSES.map((s) => CERTIFICATE_STATUS_LABELS[s]) },
			],
		},
	];
}

function chip(
	label: string,
	values: readonly string[],
	operator: "is" | "isNot",
	all: readonly string[],
): ActiveFilter<IssuedCertificate> {
	const option: RemoteFilterOption = { kind: "remote", label, values: all };
	return { id: filterId(undefined, label), label: filterLabel(undefined, label), option, operator, values };
}

/** The filter chips the URL describes (template ids shown by name). */
export function certificateFiltersFromSearch(
	search: CertificateListSearch,
	templates: readonly TemplateChoice[],
): ActiveFilter<IssuedCertificate>[] {
	const chips: ActiveFilter<IssuedCertificate>[] = [];
	const templateIds = search.templateId ?? search.templateIdNot;
	if (templateIds) {
		const names = [...new Set(templates.filter((t) => templateIds.includes(t.id)).map((t) => t.name))];
		chips.push(
			chip(
				TEMPLATE_FILTER,
				names.length > 0 ? names : ["Unknown template"],
				search.templateId ? "is" : "isNot",
				templates.map((t) => t.name),
			),
		);
	}
	const statuses = search.status ?? search.statusNot;
	if (statuses) {
		chips.push(
			chip(
				STATUS_FILTER,
				statuses.map((s) => CERTIFICATE_STATUS_LABELS[s]),
				search.status ? "is" : "isNot",
				CERTIFICATE_STATUSES.map((s) => CERTIFICATE_STATUS_LABELS[s]),
			),
		);
	}
	return chips;
}

type FilterSearch = Pick<CertificateListSearch, "templateId" | "templateIdNot" | "status" | "statusNot">;

export function searchFromCertificateFilters(
	filters: readonly ActiveFilter<IssuedCertificate>[],
	templates: readonly TemplateChoice[],
): FilterSearch {
	const search: FilterSearch = {};
	for (const filter of filters) {
		const isNot = filter.operator === "isNot";
		if (filter.option.label === TEMPLATE_FILTER) {
			const ids = templates.filter((t) => filter.values.includes(t.name)).map((t) => t.id);
			if (ids.length > 0) search[isNot ? "templateIdNot" : "templateId"] = ids;
		} else if (filter.option.label === STATUS_FILTER) {
			const statuses = CERTIFICATE_STATUSES.filter((s) => filter.values.includes(CERTIFICATE_STATUS_LABELS[s]));
			if (statuses.length > 0) search[isNot ? "statusNot" : "status"] = statuses;
		}
	}
	return search;
}
