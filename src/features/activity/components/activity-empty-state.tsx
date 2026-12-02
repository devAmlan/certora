import { BadgeCheckIcon, ClockIcon, DownloadIcon, PlusIcon } from "lucide-react";
import type { ReactNode } from "react";
import { IssueCertificatesButton } from "@/features/certificate-templates";
import { cn } from "@/lib/utils";

/** faded sample rows hinting at what the feed will hold */
const SAMPLE_ROWS: { icon: ReactNode; iconClass: string; width: string }[] = [
	{ icon: <ClockIcon />, iconClass: "bg-warning/15 text-warning", width: "w-56" },
	{ icon: <BadgeCheckIcon />, iconClass: "bg-success/15 text-success", width: "w-44" },
	{ icon: <DownloadIcon />, iconClass: "bg-primary/10 text-primary", width: "w-64" },
];

/** Recent Activity before anything has happened in the workspace. */
export function ActivityEmptyState() {
	return (
		<div className="grid items-center gap-8 px-6 py-8 md:grid-cols-[1fr_minmax(0,22rem)] md:px-10">
			<div className="flex flex-col items-start gap-3">
				<h3 className="font-semibold">No activity yet</h3>
				<p className="max-w-md text-sm text-muted-foreground">
					Certificates your team issues, approvals waiting for you and recipient downloads will
					show up here, so you can approve or follow up straight away.
				</p>
				<IssueCertificatesButton variant="outline" className="mt-1">
					<PlusIcon /> Issue Certificates
				</IssueCertificatesButton>
			</div>
			<ul
				aria-hidden
				className="flex flex-col gap-3 mask-b-from-40% select-none max-md:hidden"
			>
				{SAMPLE_ROWS.map((row) => (
					<li
						key={row.width}
						className="flex items-center gap-3 rounded-lg border bg-background px-3 py-2.5 shadow-xs"
					>
						<span
							className={cn(
								"flex size-7 shrink-0 items-center justify-center rounded-full [&_svg]:size-3.5",
								row.iconClass,
							)}
						>
							{row.icon}
						</span>
						<span className="flex flex-1 flex-col gap-1.5">
							<span className={cn("h-2 max-w-full rounded-full bg-muted-foreground/20", row.width)} />
							<span className="h-1.5 w-20 rounded-full bg-muted-foreground/10" />
						</span>
					</li>
				))}
			</ul>
		</div>
	);
}
