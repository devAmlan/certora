import { createFileRoute } from "@tanstack/react-router";
import { PlusIcon } from "lucide-react";
import { Separator } from "@/components/ui/separator";
import { SidebarTrigger } from "@/components/ui/sidebar";
import { AnalyticsEmptyState } from "@/features/analytics/components/analytics-empty-state";
import { IssueCertificatesButton } from "@/components/shared/issue-certificates-button";

export const Route = createFileRoute("/_app/analytics")({ component: AnalyticsPage });

function AnalyticsPage() {
	return (
		<>
			<header className="flex h-14 shrink-0 items-center gap-2 border-b px-4">
				<SidebarTrigger />
				<Separator orientation="vertical" className="h-4" />
				<span className="font-medium">Analytics</span>
			</header>
			<div className="min-h-0 flex-1 overflow-y-auto p-6">
				<AnalyticsEmptyState
					action={
						<IssueCertificatesButton>
							<PlusIcon /> Issue Certificates
						</IssueCertificatesButton>
					}
				/>
			</div>
		</>
	);
}
