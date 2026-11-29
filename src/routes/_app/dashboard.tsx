import { createFileRoute } from "@tanstack/react-router";
import { DashboardEmptyState } from "@/features/dashboard/components/dashboard-empty-state";
import { Separator } from "@/components/ui/separator";
import { SidebarTrigger } from "@/components/ui/sidebar";

export const Route = createFileRoute("/_app/dashboard")({ component: DashboardPage });

function DashboardPage() {
	return (
		<>
			<header className="flex h-14 shrink-0 items-center gap-2 border-b px-4">
				<SidebarTrigger />
				<Separator orientation="vertical" className="h-4" />
				<span className="font-medium">Dashboard</span>
				<div className="ml-auto flex items-center overflow-hidden rounded-md border text-sm">
					<span className="bg-muted px-3 py-1.5 text-muted-foreground">
						Starter Plan (Free) 250 credentials / yr.
					</span>
					<button type="button" className="px-3 py-1.5 font-medium">
						Upgrade
					</button>
				</div>
			</header>
			<div className="flex-1 overflow-y-auto">
				<DashboardEmptyState />
			</div>
		</>
	);
}
