import { useQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { SidebarTrigger } from "@/components/ui/sidebar";
import { Skeleton } from "@/components/ui/skeleton";
import { certificateListQueryOptions, RecentCertificateTable, toIssuedCertificate } from "@/features/certificates";
import { DashboardEmptyState } from "@/features/dashboard/components/dashboard-empty-state";
import { useSession } from "@/hooks/use-session";

export const Route = createFileRoute("/_app/dashboard")({ component: DashboardPage });

/** the 10 newest certificates */
const RECENT_PARAMS = { limit: 10, offset: 0, sort: "-createdAt" } as const;

function DashboardPage() {
	const { activeWorkspace } = useSession();
	const recent = useQuery(certificateListQueryOptions(activeWorkspace.id, RECENT_PARAMS));

	// undefined shows the "issue your first certificates" empty state
	let recentTable: ReactNode;
	if (recent.isPending) {
		recentTable = (
			<div className="flex flex-col gap-2 p-4" aria-busy>
				{Array.from({ length: 4 }, (_, i) => (
					<Skeleton key={i} className="h-10 rounded-md" />
				))}
			</div>
		);
	} else if (recent.isError) {
		recentTable = (
			<div role="alert" className="flex min-h-40 items-center justify-center gap-3 text-sm text-muted-foreground">
				Couldn't load recent certificates.
				<Button variant="outline" size="sm" onClick={() => void recent.refetch()}>
					Try again
				</Button>
			</div>
		);
	} else if (recent.data.data.length > 0) {
		recentTable = <RecentCertificateTable certificates={recent.data.data.map(toIssuedCertificate)} />;
	}

	return (
		<>
			<header className="flex h-14 shrink-0 items-center gap-2 border-b px-4">
				<SidebarTrigger />
				<Separator orientation="vertical" className="h-4" />
				<span className="font-medium">Dashboard</span>
				<div className="ml-auto flex items-center overflow-hidden rounded-md border text-sm">
					<span className="bg-muted px-3 py-1.5 text-muted-foreground">
						Starter Plan (Free) 250 certificates / yr.
					</span>
					<button type="button" className="px-3 py-1.5 font-medium">
						Upgrade
					</button>
				</div>
			</header>
			<div className="flex-1 overflow-y-auto">
				<DashboardEmptyState recentCertificatesTable={recentTable} />
			</div>
		</>
	);
}
