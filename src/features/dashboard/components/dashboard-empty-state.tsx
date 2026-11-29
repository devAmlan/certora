import { ChartColumnIcon, PlusIcon } from "lucide-react";
import { IssueCredentialsButton } from "@/features/dashboard/components/issue-credentials-button";
import { Card, CardContent } from "@/components/ui/card";

import { CredentialStats } from "@/features/dashboard/components/credential-stats";
import { RecentCredentials } from "@/features/dashboard/components/recent-credentials";
import { ValueDelivered } from "@/features/dashboard/components/value-delivered";

export function DashboardEmptyState() {
	return (
		<div className="flex flex-col gap-6 p-6">
			<div className="flex items-start justify-between">
				<div>
					<h1 className="text-lg font-semibold">Issuing Overview</h1>
					<p className="text-sm text-muted-foreground">Data updates every 24 hours</p>
				</div>
				<IssueCredentialsButton>
					<PlusIcon /> Issue Credentials
				</IssueCredentialsButton>
			</div>

			<div className="grid gap-6 lg:grid-cols-[1fr_320px]">
				<Card>
					<CardContent className="flex h-full min-h-72 flex-col items-center justify-center gap-4 text-center">
						<ChartColumnIcon className="size-12 text-muted-foreground/50" />
						<p className="max-w-sm text-sm text-muted-foreground">
							Credentials delivery summary analytics will be available once you issue your first credentials.
						</p>
						<IssueCredentialsButton variant="outline">Issue Credentials</IssueCredentialsButton>
					</CardContent>
				</Card>
				<CredentialStats />
			</div>
			<RecentCredentials />
			<ValueDelivered />
		</div>
	);
}
