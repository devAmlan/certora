import { BanIcon, CheckIcon, DownloadIcon, LoaderCircleIcon, MailIcon, SendIcon, Trash2Icon, XIcon } from "lucide-react";
import { motion } from "motion/react";
import { ConfirmDeleteDialog } from "@/components/shared/confirm-delete-dialog";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import type { ReviewAction } from "@/features/certificates/api/certificate-mutations";
import { ExportCertificatesDialog } from "@/features/certificates/components/export-certificates-dialog";
import { RejectCertificatesDialog } from "@/features/certificates/components/reject-certificates-dialog";

type CertificateBulkActionsProps = {
	selectedIds: readonly string[];
	isAllSelected: boolean;
	/** selected certificates waiting for an owner's approval */
	pendingIds: readonly string[];
	/** selected certificates an owner rejected (can be sent for approval again) */
	rejectedIds: readonly string[];
	/** owners only */
	canApprove: boolean;
	reviewing: ReviewAction | null;
	onReview: (action: ReviewAction, ids: readonly string[], reason?: string) => Promise<unknown>;
	/** owners and admins only */
	canDelete: boolean;
	isDeleting: boolean;
	onClear: () => void;
	onDelete: () => void;
};

export function CertificateBulkActions({
	selectedIds,
	isAllSelected,
	pendingIds,
	rejectedIds,
	canApprove,
	reviewing,
	onReview,
	canDelete,
	isDeleting,
	onClear,
	onDelete,
}: CertificateBulkActionsProps) {
	const selectedCount = selectedIds.length;
	const noun = selectedCount === 1 ? "1 certificate" : `${selectedCount} certificates`;
	return (
		<motion.div
			role="toolbar"
			aria-label="Selected certificates actions"
			initial={{ opacity: 0, y: 16 }}
			animate={{ opacity: 1, y: 0 }}
			exit={{ opacity: 0, y: 16 }}
			transition={{ type: "spring", bounce: 0.1, duration: 0.25 }}
			className="flex max-w-full items-center gap-1 overflow-x-auto rounded-xl border bg-popover p-1.5 text-popover-foreground shadow-lg"
		>
			<span role="status" className="whitespace-nowrap px-2.5 text-sm">
				<span className="font-semibold">{isAllSelected ? `All (${selectedCount})` : selectedCount}</span>{" "}
				selected
			</span>
			<Separator orientation="vertical" className="mx-1 h-5" />
			{/* ponytail: Resend Email is inert until emails are sent */}
			<ExportCertificatesDialog
				ids={selectedIds}
				trigger={
					<Button variant="ghost" size="sm" aria-label="Export">
						<DownloadIcon /> <span className="hidden sm:inline">Export</span>
					</Button>
				}
			/>
			<Button variant="ghost" size="sm" aria-label="Resend Email">
				<MailIcon /> <span className="hidden sm:inline">Resend Email</span>
			</Button>
			{canApprove && pendingIds.length > 0 && (
				<>
					<Button
						variant="ghost"
						size="sm"
						aria-label={`Approve ${pendingIds.length}`}
						disabled={reviewing !== null}
						className="text-success hover:bg-success/10 hover:text-success"
						onClick={() => void onReview("approve", pendingIds).catch(() => undefined)}
					>
						{reviewing === "approve" ? <LoaderCircleIcon className="animate-spin" /> : <CheckIcon />}{" "}
						<span className="hidden sm:inline">Approve ({pendingIds.length})</span>
					</Button>
					<RejectCertificatesDialog
						count={pendingIds.length}
						isPending={reviewing === "reject"}
						onReject={(reason) => onReview("reject", pendingIds, reason)}
						trigger={
							<Button variant="ghost" size="sm" aria-label={`Reject ${pendingIds.length}`} disabled={reviewing !== null}>
								<BanIcon /> <span className="hidden sm:inline">Reject ({pendingIds.length})</span>
							</Button>
						}
					/>
				</>
			)}
			<Button
				variant="ghost"
				size="sm"
				aria-label="Send for Approval"
				title={rejectedIds.length === 0 ? "Select rejected certificates to send them for approval again" : undefined}
				disabled={rejectedIds.length === 0 || reviewing !== null}
				onClick={() => void onReview("submit", rejectedIds).catch(() => undefined)}
			>
				{reviewing === "submit" ? <LoaderCircleIcon className="animate-spin" /> : <SendIcon />}{" "}
				<span className="hidden sm:inline">
					Send for Approval{rejectedIds.length > 0 ? ` (${rejectedIds.length})` : ""}
				</span>
			</Button>
			{canDelete && (
				<ConfirmDeleteDialog
					title={`Delete ${noun}?`}
					description={`${selectedCount === 1 ? "This certificate" : "These certificates"} will be deleted and recipients will lose access to ${selectedCount === 1 ? "its" : "their"} verification page. Deleted certificates still count toward your plan's usage. This can't be undone.`}
					onConfirm={onDelete}
					trigger={
						<Button
							variant="ghost"
							size="sm"
							aria-label="Delete"
							disabled={isDeleting}
							className="text-destructive hover:bg-destructive/10 hover:text-destructive"
						>
							{isDeleting ? <LoaderCircleIcon className="animate-spin" /> : <Trash2Icon />}{" "}
							<span className="hidden sm:inline">{isDeleting ? "Deleting…" : "Delete"}</span>
						</Button>
					}
				/>
			)}
			<Separator orientation="vertical" className="mx-1 h-5" />
			<Button variant="ghost" size="icon-sm" aria-label="Clear selection" onClick={onClear}>
				<XIcon />
			</Button>
		</motion.div>
	);
}
