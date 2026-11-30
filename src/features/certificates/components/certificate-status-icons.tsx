import { AwardIcon, EyeIcon, FileCheckIcon, MailIcon, Share2Icon } from "lucide-react";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import type { CertificateStatus } from "@/lib/certificate-types";
import { cn } from "@/lib/utils";

const STATUS_STEPS = [
	{ key: "isIssued", label: "Issued", icon: FileCheckIcon },
	{ key: "isEmailed", label: "Emailed", icon: MailIcon },
	{ key: "isViewed", label: "Viewed", icon: EyeIcon },
	{ key: "isShared", label: "Shared", icon: Share2Icon },
	{ key: "isAddedToProfile", label: "Added to profile", icon: AwardIcon },
] as const;

export function CertificateStatusIcons({ status }: { status: CertificateStatus }) {
	return (
		<div className="flex items-center gap-2">
			{STATUS_STEPS.map(({ key, label, icon: Icon }) => {
				const isDone = status[key];
				return (
					<Tooltip key={key}>
						<TooltipTrigger
							render={<span />}
							aria-label={`${label}: ${isDone ? "yes" : "not yet"}`}
							className="rounded-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
							tabIndex={0}
						>
							<Icon className={cn("size-4", isDone ? "text-primary" : "text-muted-foreground/40")} />
						</TooltipTrigger>
						<TooltipContent>
							{label}
							{isDone ? "" : " — not yet"}
						</TooltipContent>
					</Tooltip>
				);
			})}
		</div>
	);
}
