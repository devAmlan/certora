import {
	AwardIcon,
	ClockIcon,
	EyeIcon,
	FileCheckIcon,
	FileXIcon,
	type LucideIcon,
	MailIcon,
	Share2Icon,
} from "lucide-react";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import type { ApprovalStatus, CertificateStatus } from "@/lib/certificate-types";
import { cn } from "@/lib/utils";

const APPROVAL: Record<ApprovalStatus, { label: string; icon: LucideIcon; className: string }> = {
	pending: { label: "Pending", icon: ClockIcon, className: "text-warning" },
	approved: { label: "Approved", icon: FileCheckIcon, className: "text-success" },
	rejected: { label: "Rejected", icon: FileXIcon, className: "text-destructive" },
};

const STATUS_STEPS = [
	{ key: "isEmailed", done: "Email sent", notDone: "Email not sent", icon: MailIcon },
	{ key: "isViewed", done: "Viewed", notDone: "Viewed — not yet", icon: EyeIcon },
	{ key: "isShared", done: "Shared", notDone: "Shared — not yet", icon: Share2Icon },
	{
		key: "isAddedToProfile",
		done: "Added to profile",
		notDone: "Added to profile — not yet",
		icon: AwardIcon,
	},
] as const;

const TRIGGER_CLASS = "rounded-sm outline-none focus-visible:ring-2 focus-visible:ring-ring";

export function CertificateStatusIcons({ status }: { status: CertificateStatus }) {
	const approval = APPROVAL[status.approvalStatus];
	const ApprovalIcon = approval.icon;
	return (
		<div className="flex items-center gap-2">
			<Tooltip>
				<TooltipTrigger
					render={<span />}
					aria-label={`Approval status: ${approval.label}`}
					className={TRIGGER_CLASS}
					tabIndex={0}
				>
					<ApprovalIcon className={cn("size-4", approval.className)} />
				</TooltipTrigger>
				<TooltipContent>Approval status: {approval.label}</TooltipContent>
			</Tooltip>
			{STATUS_STEPS.map(({ key, done, notDone, icon: Icon }) => {
				const isDone = status[key];
				const label = isDone ? done : notDone;
				return (
					<Tooltip key={key}>
						<TooltipTrigger
							render={<span />}
							aria-label={label}
							className={TRIGGER_CLASS}
							tabIndex={0}
						>
							<Icon className={cn("size-4", isDone ? "text-primary" : "text-muted-foreground/40")} />
						</TooltipTrigger>
						<TooltipContent>{label}</TooltipContent>
					</Tooltip>
				);
			})}
		</div>
	);
}
