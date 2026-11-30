import { ChartColumnIcon, PlusIcon } from "lucide-react";
import type { ReactNode } from "react";
import { IssueCertificatesButton } from "@/components/shared/issue-certificates-button";
import { Card, CardContent } from "@/components/ui/card";

import { CertificateStats } from "@/features/dashboard/components/certificate-stats";
import { RecentCertificates } from "@/features/dashboard/components/recent-certificates";
import { ValueDelivered } from "@/features/dashboard/components/value-delivered";

type DashboardEmptyStateProps = { recentCertificatesTable?: ReactNode };

export function DashboardEmptyState({ recentCertificatesTable }: DashboardEmptyStateProps) {
	return (
		<div className="flex flex-col gap-6 p-6">
			<div className="flex items-start justify-between">
				<div>
					<h1 className="text-lg font-semibold">Issuing Overview</h1>
					<p className="text-sm text-muted-foreground">Data updates every 24 hours</p>
				</div>
				<IssueCertificatesButton>
					<PlusIcon /> Issue Certificates
				</IssueCertificatesButton>
			</div>

			<div className="grid gap-6 lg:grid-cols-[1fr_320px]">
				<Card>
					<CardContent className="flex h-full min-h-72 flex-col items-center justify-center gap-4 text-center">
						<ChartColumnIcon className="size-12 text-muted-foreground/50" />
						<p className="max-w-sm text-sm text-muted-foreground">
							Certificates delivery summary analytics will be available once you issue your first certificates.
						</p>
						<IssueCertificatesButton variant="outline">Issue Certificates</IssueCertificatesButton>
					</CardContent>
				</Card>
				<CertificateStats />
			</div>
			<RecentCertificates table={recentCertificatesTable} />
			<ValueDelivered />
		</div>
	);
}
