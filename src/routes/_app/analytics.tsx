import { createFileRoute } from "@tanstack/react-router";
import { ChartColumnIcon } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { SidebarTrigger } from "@/components/ui/sidebar";
import { IssueCredentialsButton } from "@/features/dashboard/components/issue-credentials-button";

export const Route = createFileRoute("/_app/analytics")({ component: AnalyticsPage });

// ponytail: placeholder page; real charts come once there is data and a design
function AnalyticsPage() {
	return (
		<>
			<header className="flex h-14 shrink-0 items-center gap-2 border-b px-4">
				<SidebarTrigger />
				<Separator orientation="vertical" className="h-4" />
				<span className="font-medium">Analytics</span>
			</header>
			<div className="min-h-0 flex-1 overflow-y-auto p-6">
				<Card>
					<CardContent className="flex min-h-96 flex-col items-center justify-center gap-4 text-center">
						<ChartColumnIcon className="size-12 text-muted-foreground/50" />
						<p className="max-w-sm text-sm text-muted-foreground">
							Analytics will be available once you issue your first credentials.
						</p>
						<IssueCredentialsButton variant="outline">Issue Credentials</IssueCredentialsButton>
					</CardContent>
				</Card>
			</div>
		</>
	);
}
