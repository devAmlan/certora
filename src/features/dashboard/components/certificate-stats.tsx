import { useQuery } from "@tanstack/react-query";
import { DownloadIcon, InfoIcon, SendIcon } from "lucide-react";
import type { ReactNode } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { useSession } from "@/hooks/use-session";
import { cn } from "@/lib/utils";
import { type DashboardStats, dashboardStatsQueryOptions } from "@/lib/workspace";

// ponytail: Viewed, Shared and Email opened come back once they're tracked
const STATS: {
	key: keyof Pick<DashboardStats, "issued" | "downloaded">;
	label: string;
	hint: string;
	icon: ReactNode;
	iconClass: string;
}[] = [
	{
		key: "issued",
		label: "Issued",
		hint: "Certificates issued in the last 12 months",
		icon: <SendIcon />,
		iconClass: "text-primary",
	},
	{
		key: "downloaded",
		label: "Downloaded",
		hint: "Certificates recipients downloaded from their verification page (each counted once)",
		icon: <DownloadIcon />,
		iconClass: "text-emerald-500",
	},
];

const NUMBER = new Intl.NumberFormat();

export function CertificateStats() {
	const { activeWorkspace } = useSession();
	const stats = useQuery(dashboardStatsQueryOptions(activeWorkspace.id));

	return (
		<div className="flex flex-col gap-4">
			{STATS.map((s) => (
				<div key={s.key} className="flex flex-col gap-2 rounded-xl border bg-card p-5">
					<div className="flex items-center justify-between gap-2">
						<span className="flex items-center gap-2 font-mono text-xs font-medium tracking-wide uppercase">
							<span className={cn("[&_svg]:size-4", s.iconClass)}>{s.icon}</span>
							{s.label}
						</span>
						<Tooltip>
							<TooltipTrigger render={<InfoIcon className="size-4 text-muted-foreground" aria-label={s.hint} />} />
							<TooltipContent>{s.hint}</TooltipContent>
						</Tooltip>
					</div>
					<span className="flex items-baseline gap-2">
						{stats.isPending ? (
							<Skeleton className="h-8 w-12" />
						) : (
							<span className="text-2xl font-semibold tabular-nums">
								{stats.isError ? "—" : NUMBER.format(stats.data[s.key])}
							</span>
						)}
						<span className="font-mono text-xs text-muted-foreground">last 12 months</span>
					</span>
					{s.key === "downloaded" && stats.data && stats.data.issued > 0 && (
						<span className="text-xs text-muted-foreground">
							{Math.round((stats.data.downloaded / stats.data.issued) * 100)}% of issued certificates
						</span>
					)}
				</div>
			))}
		</div>
	);
}
