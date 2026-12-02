import {
	AwardIcon,
	CalendarClockIcon,
	CalendarXIcon,
	ClockIcon,
	EyeIcon,
	FileCheckIcon,
	FilePenIcon,
	FileXIcon,
	type LucideIcon,
	MailIcon,
	Share2Icon,
} from "lucide-react";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import type { CertificateState, CertificateStatus } from "@/lib/certificate-types";
import { cn } from "@/lib/utils";

const STATE: Record<CertificateState, { label: string; icon: LucideIcon; className: string }> = {
	draft: { label: "Draft", icon: FilePenIcon, className: "text-muted-foreground" },
	scheduled: { label: "Scheduled", icon: CalendarClockIcon, className: "text-muted-foreground" },
	pending_approval: { label: "Pending approval", icon: ClockIcon, className: "text-warning" },
	rejected: { label: "Rejected", icon: FileXIcon, className: "text-destructive" },
	issued: { label: "Issued", icon: FileCheckIcon, className: "text-success" },
	expired: { label: "Expired", icon: CalendarXIcon, className: "text-muted-foreground" },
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
	const state = STATE[status.state];
	const StateIcon = state.icon;
	const stateLabel =
		status.state === "rejected" && status.rejectionReason ? `Rejected: ${status.rejectionReason}` : state.label;
	return (
		<div className="flex items-center gap-2">
			<Tooltip>
				<TooltipTrigger
					render={<span />}
					aria-label={stateLabel}
					className={TRIGGER_CLASS}
					tabIndex={0}
				>
					<StateIcon className={cn("size-4", state.className)} />
				</TooltipTrigger>
				<TooltipContent>{stateLabel}</TooltipContent>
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
