import { queryOptions } from "@tanstack/react-query";
import { issuanceJobSchema, issuanceRowListSchema, issuanceSchema } from "@/features/certificates/schemas";
import { apiFetch, apiUrl } from "@/lib/api-client";

/** Rows shown per page in the recipients table. */
export const ISSUANCE_PAGE_SIZE = 100;
/** How often to poll a running job. */
const JOB_POLL_MS = 1000;

export const issuanceKeys = {
	all: ["issuances"] as const,
	detail: (workspaceId: string, id: string) => [...issuanceKeys.all, workspaceId, id] as const,
	rows: (workspaceId: string, id: string) => [...issuanceKeys.detail(workspaceId, id), "rows"] as const,
	rowPage: (workspaceId: string, id: string, offset: number, validity?: "valid") =>
		[...issuanceKeys.rows(workspaceId, id), offset, validity ?? "all"] as const,
	job: (workspaceId: string, id: string) => [...issuanceKeys.detail(workspaceId, id), "job"] as const,
};

const path = (id: string) => `/v1/issuances/${encodeURIComponent(id)}`;

export function issuanceQueryOptions(workspaceId: string, id: string) {
	return queryOptions({
		queryKey: issuanceKeys.detail(workspaceId, id),
		queryFn: () => apiFetch(path(id), { schema: issuanceSchema }),
	});
}

/** One page of rows; `validity: "valid"` lists only rows ready to issue. */
export function issuanceRowsQueryOptions(workspaceId: string, id: string, offset: number, validity?: "valid") {
	const filter = validity ? `&validity=${validity}` : "";
	return queryOptions({
		queryKey: issuanceKeys.rowPage(workspaceId, id, offset, validity),
		queryFn: () =>
			apiFetch(`${path(id)}/rows?limit=${ISSUANCE_PAGE_SIZE}&offset=${offset}${filter}`, {
				schema: issuanceRowListSchema,
			}),
		placeholderData: (previous) => previous,
	});
}

/** Issuing progress; polls until the job finishes. */
export function issuanceJobQueryOptions(workspaceId: string, id: string) {
	return queryOptions({
		queryKey: issuanceKeys.job(workspaceId, id),
		queryFn: () => apiFetch(`${path(id)}/job`, { schema: issuanceJobSchema }),
		refetchInterval: (query) => {
			const status = query.state.data?.status;
			return status === "succeeded" || status === "failed" ? false : JOB_POLL_MS;
		},
	});
}

/** Server-rendered preview of one row (the session cookie authorizes the image request). */
export function issuancePreviewUrl(id: string, rowId: string | undefined, format: "png" | "pdf"): string {
	const query = new URLSearchParams({ format });
	if (rowId) query.set("rowId", rowId);
	return apiUrl(`${path(id)}/preview?${query}`);
}
