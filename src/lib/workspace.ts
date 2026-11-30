import { queryOptions } from "@tanstack/react-query";
import { z } from "zod";
import { apiFetch } from "@/lib/api-client";

const workspaceUsageSchema = z.object({
	certificates: z.object({
		used: z.number(),
		limit: z.number().nullable(),
		period: z.literal("year"),
		resetsAt: z.string(),
	}),
	plan: z.enum(["free", "pro", "business"]),
});

const onboardingSchema = z.object({
	percentComplete: z.number(),
	steps: z.array(z.object({ id: z.string(), label: z.string(), isDone: z.boolean() })),
});

/** Keys include the workspace id so switching workspace never shows the previous one's data. */
const workspaceKeys = {
	all: ["workspace"] as const,
	usage: (workspaceId: string) => [...workspaceKeys.all, "usage", workspaceId] as const,
	onboarding: (workspaceId: string) => [...workspaceKeys.all, "onboarding", workspaceId] as const,
};

/** Certificate usage of the active workspace (sidebar meter). */
export function workspaceUsageQueryOptions(workspaceId: string) {
	return queryOptions({
		queryKey: workspaceKeys.usage(workspaceId),
		queryFn: () => apiFetch("/v1/workspace/usage", { schema: workspaceUsageSchema }),
	});
}

/** "Getting Started" checklist of the active workspace. */
export function workspaceOnboardingQueryOptions(workspaceId: string) {
	return queryOptions({
		queryKey: workspaceKeys.onboarding(workspaceId),
		queryFn: () => apiFetch("/v1/workspace/onboarding", { schema: onboardingSchema }),
	});
}
