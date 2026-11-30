import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { WorkspaceNameValues } from "@/features/workspace-settings/schemas";
import { apiFetch } from "@/lib/api-client";
import { sessionQueryOptions, workspaceSchema } from "@/lib/session";

/** Updates the active workspace and patches it into the cached session (switcher, settings). */
export function useUpdateWorkspace() {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: (values: WorkspaceNameValues) =>
			apiFetch("/v1/workspace", { method: "PATCH", body: values, schema: workspaceSchema }),
		onSuccess: (workspace) => {
			queryClient.setQueryData(sessionQueryOptions.queryKey, (session) =>
				session
					? {
							...session,
							workspaces: session.workspaces.map((item) =>
								item.id === workspace.id ? workspace : item,
							),
						}
					: session,
			);
		},
	});
}
