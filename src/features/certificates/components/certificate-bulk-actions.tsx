import { DownloadIcon, LoaderCircleIcon, MailIcon, SendIcon, Trash2Icon, XIcon } from "lucide-react";
import { motion } from "motion/react";
import { ConfirmDeleteDialog } from "@/components/shared/confirm-delete-dialog";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { ExportCertificatesDialog } from "@/features/certificates/components/export-certificates-dialog";

type CertificateBulkActionsProps = {
	selectedCount: number;
	isAllSelected: boolean;
	canSendForApproval: boolean;
	/** owners and admins only */
	canDelete: boolean;
	isDeleting: boolean;
	onClear: () => void;
	onDelete: () => void;
};

export function CertificateBulkActions({
	selectedCount,
	isAllSelected,
	canSendForApproval,
	canDelete,
	isDeleting,
	onClear,
	onDelete,
}: CertificateBulkActionsProps) {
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
			{/* ponytail: export, resend and approval are inert until their APIs exist; delete is live */}
			<ExportCertificatesDialog
				count={selectedCount}
				trigger={
					<Button variant="ghost" size="sm" aria-label="Export">
						<DownloadIcon /> <span className="hidden sm:inline">Export</span>
					</Button>
				}
			/>
			<Button variant="ghost" size="sm" aria-label="Resend Email">
				<MailIcon /> <span className="hidden sm:inline">Resend Email</span>
			</Button>
			<Button
				variant="ghost"
				size="sm"
				aria-label="Send for Approval"
				disabled={!canSendForApproval}
			>
				<SendIcon /> <span className="hidden sm:inline">Send for Approval</span>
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
