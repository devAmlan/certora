import type { QueryClient } from "@tanstack/react-query";
import { redirect } from "@tanstack/react-router";
import { sessionQueryOptions } from "@/lib/session";

/** `beforeLoad` guard for signed-in areas: sends signed-out visitors to sign-in. */
export async function requireSession({
	queryClient,
	currentPath,
}: {
	queryClient: QueryClient;
	currentPath: string;
}): Promise<void> {
	const session = await queryClient.ensureQueryData(sessionQueryOptions);
	if (!session) {
		throw redirect({ to: "/sign-in", search: { redirect: currentPath } });
	}
}

/**
 * `beforeLoad` guard for sign-in/sign-up: signed-in users go straight to the dashboard.
 * If the session can't be checked (e.g. server down) the page still loads; submitting the
 * form then reports the problem.
 */
export async function redirectIfSignedIn(queryClient: QueryClient): Promise<void> {
	const session = await queryClient.ensureQueryData(sessionQueryOptions).catch(() => null);
	if (session) {
		throw redirect({ to: "/dashboard" });
	}
}
