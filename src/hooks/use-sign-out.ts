import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import { toast } from "sonner";
import { apiFetch } from "@/lib/api-client";
import { sessionKeys } from "@/lib/session";

/** Ends the session, leaves the signed-in area, then drops all cached data of the old session. */
export function useSignOut() {
	const queryClient = useQueryClient();
	const navigate = useNavigate();
	return useMutation({
		mutationFn: () => apiFetch("/v1/auth/sign-out", { method: "POST" }),
		onSuccess: async () => {
			// without this the sign-in guard sees the cached session and bounces back to the dashboard
			queryClient.removeQueries({ queryKey: sessionKeys.all });
			await navigate({ to: "/sign-in", replace: true });
			queryClient.clear();
		},
		onError: () => toast.error("Couldn't log out. Please try again."),
	});
}
