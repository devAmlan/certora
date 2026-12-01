import { queryOptions } from "@tanstack/react-query";
import type { CertificateListParams } from "@/features/certificates/list-search";
import { certificateListSchema, certificateSchema } from "@/features/certificates/schemas";
import { apiFetch } from "@/lib/api-client";

export const certificateKeys = {
	all: ["certificates"] as const,
	lists: (workspaceId: string) => [...certificateKeys.all, "list", workspaceId] as const,
	list: (workspaceId: string, params: CertificateListParams) => [...certificateKeys.lists(workspaceId), params] as const,
	detail: (workspaceId: string, id: string) => [...certificateKeys.all, "detail", workspaceId, id] as const,
};

function toQueryString(params: CertificateListParams): string {
	const query = new URLSearchParams({ limit: String(params.limit), offset: String(params.offset), sort: params.sort });
	if (params.search) query.set("search", params.search);
	if (params.certificateTemplateId) query.set("certificateTemplateId", params.certificateTemplateId.join(","));
	if (params.certificateTemplateIdNot) query.set("certificateTemplateIdNot", params.certificateTemplateIdNot.join(","));
	if (params.status) query.set("status", params.status.join(","));
	if (params.statusNot) query.set("statusNot", params.statusNot.join(","));
	if (params.issueDateFrom) query.set("issueDateFrom", params.issueDateFrom);
	if (params.issueDateTo) query.set("issueDateTo", params.issueDateTo);
	return query.toString();
}

/** One page of the active workspace's certificates. */
export function certificateListQueryOptions(workspaceId: string, params: CertificateListParams) {
	return queryOptions({
		queryKey: certificateKeys.list(workspaceId, params),
		queryFn: () => apiFetch(`/v1/certificates?${toQueryString(params)}`, { schema: certificateListSchema }),
		// keep showing the previous page while the next loads, but never another workspace's
		placeholderData: (previous, previousQuery) => (previousQuery?.queryKey[2] === workspaceId ? previous : undefined),
	});
}

export function certificateQueryOptions(workspaceId: string, id: string) {
	return queryOptions({
		queryKey: certificateKeys.detail(workspaceId, id),
		queryFn: () => apiFetch(`/v1/certificates/${encodeURIComponent(id)}`, { schema: certificateSchema }),
	});
}

/** API path of a certificate file (PDF, or PNG at `dpi`), for `<img src>` and downloads. */
export function certificateFilePath(id: string, format: "pdf" | "png", dpi: 150 | 300 = 300): string {
	return `/v1/certificates/${encodeURIComponent(id)}/download?format=${format}&dpi=${dpi}`;
}
