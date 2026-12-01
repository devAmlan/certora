import { Link, useNavigate } from "@tanstack/react-router";
import {
	ArrowLeftIcon,
	BanIcon,
	CheckIcon,
	ClockIcon,
	DownloadIcon,
	EyeIcon,
	FileImageIcon,
	FileTextIcon,
	InfoIcon,
	LoaderCircleIcon,
	MailIcon,
	SendIcon,
	Trash2Icon,
} from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { CertificateImage } from "@/components/shared/certificate-image";
import { ConfirmDeleteDialog } from "@/components/shared/confirm-delete-dialog";
import { LoadingButton } from "@/components/shared/loading-button";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Separator } from "@/components/ui/separator";
import { SidebarTrigger } from "@/components/ui/sidebar";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
	type ReviewAction,
	useDeleteCertificates,
	useReviewCertificates,
} from "@/features/certificates/api/certificate-mutations";
import { certificateFilePath } from "@/features/certificates/api/certificate-queries";
import { CertificateInfoForm } from "@/features/certificates/components/certificate-info-form";
import { RejectCertificatesDialog } from "@/features/certificates/components/reject-certificates-dialog";
import { useSession } from "@/hooks/use-session";
import { apiDownload, apiUrl, isApiError } from "@/lib/api-client";
import type { IssuedCertificate } from "@/lib/certificate-types";

type CertificateDetailProps = {
	certificate: IssuedCertificate;
	/** public code, for the recipient's verification page */
	code: string;
	/** changes whenever the certificate does, so the rendered image refreshes */
	version: number;
};

export function CertificateDetail({ certificate, code, version }: CertificateDetailProps) {
	const { activeWorkspace } = useSession();
	const navigate = useNavigate();
	const canDelete = activeWorkspace.role === "owner" || activeWorkspace.role === "admin";
	const deleteCertificates = useDeleteCertificates(activeWorkspace.id);
	const [downloading, setDownloading] = useState<"pdf" | "png" | null>(null);
	const canApprove = activeWorkspace.role === "owner";
	const review = useReviewCertificates(activeWorkspace.id);
	const state = certificate.status.state;
	const isPublic = state === "issued" || state === "expired";

	async function handleReview(action: ReviewAction, reason?: string) {
		try {
			await review.mutateAsync({ action, ids: [certificate.id], reason });
			toast.success(
				action === "approve"
					? "Certificate approved and issued"
					: action === "reject"
						? "Certificate rejected"
						: "Sent for approval",
			);
		} catch (e) {
			toast.error(isApiError(e) ? e.message : "Couldn't update the certificate. Please try again.");
			throw e;
		}
	}

	function handleDelete() {
		deleteCertificates.mutate([certificate.id], {
			onSuccess: () => {
				toast.success("Certificate deleted");
				void navigate({ to: "/certificates" });
			},
			onError: (e) => toast.error(isApiError(e) ? e.message : "Couldn't delete the certificate. Please try again."),
		});
	}

	async function handleDownload(format: "pdf" | "png") {
		setDownloading(format);
		try {
			await apiDownload(certificateFilePath(certificate.id, format), `certificate.${format}`);
		} catch (e) {
			toast.error(isApiError(e) ? e.message : "Couldn't download the certificate. Please try again.");
		} finally {
			setDownloading(null);
		}
	}

	return (
		<>
			<header className="flex h-14 shrink-0 items-center gap-2 border-b px-4">
				<SidebarTrigger />
				<Separator orientation="vertical" className="h-4" />
				<Button variant="ghost" size="sm" nativeButton={false} render={<Link to="/certificates" />}>
					<ArrowLeftIcon /> Back
				</Button>
				<Separator orientation="vertical" className="h-4" />
				<h1 className="min-w-0 shrink-0 truncate font-medium font-sans text-base">{certificate.name}</h1>
				{/* ponytail: Resend Email is inert until emails are sent */}
				<div className="ml-auto flex items-center gap-2">
					{canDelete && (
						<ConfirmDeleteDialog
							title="Delete this certificate?"
							description="The recipient will lose access to its verification page. Deleted certificates still count toward your plan's usage. This can't be undone."
							onConfirm={handleDelete}
							trigger={
								<Button variant="outline" size="sm" aria-label="Delete" disabled={deleteCertificates.isPending}>
									<Trash2Icon /> <span className="hidden xl:inline">Delete</span>
								</Button>
							}
						/>
					)}
					{isPublic ? (
						<Button
							variant="outline"
							size="sm"
							aria-label="Recipient View"
							nativeButton={false}
							render={<a href={`/verify/${code}`} target="_blank" rel="noreferrer" />}
						>
							<EyeIcon /> <span className="hidden xl:inline">Recipient View</span>
						</Button>
					) : (
						<Button
							variant="outline"
							size="sm"
							aria-label="Recipient View"
							disabled
							title="Recipients can only see issued certificates"
						>
							<EyeIcon /> <span className="hidden xl:inline">Recipient View</span>
						</Button>
					)}
					<DropdownMenu>
						<DropdownMenuTrigger
							render={<Button variant="outline" size="sm" aria-label="Export" disabled={downloading !== null} />}
						>
							{downloading ? <LoaderCircleIcon className="animate-spin" /> : <DownloadIcon />}{" "}
							<span className="hidden xl:inline">Export</span>
						</DropdownMenuTrigger>
						<DropdownMenuContent align="end" className="w-auto min-w-44">
							<DropdownMenuItem onClick={() => void handleDownload("pdf")}>
								<FileTextIcon /> PDF
							</DropdownMenuItem>
							<DropdownMenuItem onClick={() => void handleDownload("png")}>
								<FileImageIcon /> PNG image (300 dpi)
							</DropdownMenuItem>
						</DropdownMenuContent>
					</DropdownMenu>
					<Button variant="outline" size="sm" aria-label="Resend Email">
						<MailIcon /> <span className="hidden xl:inline">Resend Email</span>
					</Button>
					{state === "pending_approval" && canApprove && (
						<>
							<RejectCertificatesDialog
								count={1}
								isPending={review.isPending && review.variables.action === "reject"}
								onReject={(reason) => handleReview("reject", reason)}
								trigger={
									<Button variant="outline" size="sm" aria-label="Reject" disabled={review.isPending}>
										<BanIcon /> <span className="hidden xl:inline">Reject</span>
									</Button>
								}
							/>
							<LoadingButton
								size="sm"
								isLoading={review.isPending && review.variables.action === "approve"}
								loadingText="Approving…"
								disabled={review.isPending}
								onClick={() => void handleReview("approve").catch(() => undefined)}
							>
								<CheckIcon /> Approve
							</LoadingButton>
						</>
					)}
					{state === "rejected" && (
						<LoadingButton
							size="sm"
							isLoading={review.isPending}
							loadingText="Sending…"
							onClick={() => void handleReview("submit").catch(() => undefined)}
						>
							<SendIcon /> Send for Approval
						</LoadingButton>
					)}
				</div>
			</header>
			<div className="flex min-h-0 flex-1 flex-col overflow-auto md:flex-row md:overflow-hidden">
				<section
					aria-label="Certificate preview"
					className="flex flex-col gap-6 bg-muted/30 p-6 md:min-h-0 md:flex-1 md:overflow-auto"
				>
					{state === "issued" && (
						<p
							role="status"
							className="flex items-center gap-2 self-start rounded-md border border-primary/30 bg-primary/5 px-3 py-2 text-sm"
						>
							<InfoIcon className="size-4 shrink-0 text-primary" />
							This certificate is issued. Changes will be live upon saving.
						</p>
					)}
					{state === "pending_approval" && (
						<p
							role="status"
							className="flex items-center gap-2 self-start rounded-md border border-amber-300 bg-amber-50 px-3 py-2 text-sm text-amber-900 dark:border-amber-500/40 dark:bg-amber-500/10 dark:text-amber-200"
						>
							<ClockIcon className="size-4 shrink-0" />
							{canApprove
								? "Issued by a team member and waiting for your approval. It isn't public until you approve it."
								: "Waiting for the workspace owner's approval. It isn't public until it's approved."}
						</p>
					)}
					{state === "rejected" && (
						<p
							role="status"
							className="flex items-start gap-2 self-start rounded-md border border-destructive/30 bg-destructive/5 px-3 py-2 text-sm"
						>
							<BanIcon className="mt-0.5 size-4 shrink-0 text-destructive" />
							<span>
								Rejected by the owner{certificate.status.rejectionReason ? `: “${certificate.status.rejectionReason}”` : "."}{" "}
								Fix it and send it for approval again.
							</span>
						</p>
					)}
					<CertificateImage
						key={version}
						src={`${apiUrl(certificateFilePath(certificate.id, "png", 150))}&v=${version}`}
						alt={`Certificate for ${certificate.name}`}
						className="mx-auto w-full max-w-4xl"
					/>
				</section>
				<Tabs defaultValue="info" className="shrink-0 gap-0 border-t md:w-96 md:overflow-auto md:border-t-0 md:border-l">
					<TabsList variant="line" className="w-full shrink-0 border-b px-4">
						<TabsTrigger value="info">Information</TabsTrigger>
						<TabsTrigger value="history">History</TabsTrigger>
						<TabsTrigger value="engagement">Engagement</TabsTrigger>
					</TabsList>
					<TabsContent value="info">
						<CertificateInfoForm certificate={certificate} />
					</TabsContent>
					{/* ponytail: history and engagement have no spec yet */}
					<TabsContent value="history" className="p-6 text-muted-foreground text-sm">
						Certificate history coming soon.
					</TabsContent>
					<TabsContent value="engagement" className="p-6 text-muted-foreground text-sm">
						Engagement tracking coming soon.
					</TabsContent>
				</Tabs>
			</div>
		</>
	);
}
