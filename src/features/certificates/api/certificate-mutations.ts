import { useMutation, useQueryClient } from "@tanstack/react-query";
import { z } from "zod";
import { certificateKeys } from "@/features/certificates/api/certificate-queries";
import { apiFetch } from "@/lib/api-client";

const bulkDeleteResultSchema = z.object({ deleted: z.number().int() });

/** Deletes (archives) certificates in one request; lists refetch, deleted details are dropped. */
export function useDeleteCertificates(workspaceId: string) {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: (ids: string[]) =>
			apiFetch("/v1/certificates/bulk-delete", { method: "POST", body: { ids }, schema: bulkDeleteResultSchema }),
		onSuccess: (_result, ids) => {
			for (const id of ids) queryClient.removeQueries({ queryKey: certificateKeys.detail(workspaceId, id) });
			return queryClient.invalidateQueries({ queryKey: certificateKeys.lists(workspaceId) });
		},
	});
}
