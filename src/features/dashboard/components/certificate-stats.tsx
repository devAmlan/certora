import { InfoIcon, MailOpenIcon, SendIcon, Share2Icon } from "lucide-react";
import type { ReactNode } from "react";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";

// ponytail: static zeros until stats come from the API
const STATS: { label: string; hint: string; icon: ReactNode; iconClass: string }[] = [
	{ label: "Issued", hint: "Certificates issued in the last 12 months", icon: <SendIcon />, iconClass: "text-primary" },
	{ label: "Opened", hint: "Certificates opened by recipients", icon: <MailOpenIcon />, iconClass: "text-emerald-500" },
	{ label: "Shared", hint: "Certificates shared by recipients", icon: <Share2Icon />, iconClass: "text-orange-500" },
];

export function CertificateStats() {
	return (
		<div className="flex flex-col gap-4">
			{STATS.map((s) => (
				<div key={s.label} className="flex flex-col gap-2 rounded-xl border bg-card p-5">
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
						<span className="text-2xl font-semibold">0</span>
						<span className="font-mono text-xs text-muted-foreground">last 12 months</span>
					</span>
				</div>
			))}
		</div>
	);
}
