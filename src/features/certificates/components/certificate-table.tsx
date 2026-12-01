import { Link } from "@tanstack/react-router";
import { AnimatePresence } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useDeleteCertificates } from "@/features/certificates/api/certificate-mutations";
import { CertificateBulkActions } from "@/features/certificates/components/certificate-bulk-actions";
import { CertificateStatusIcons } from "@/features/certificates/components/certificate-status-icons";
import { useSession } from "@/hooks/use-session";
import { isApiError } from "@/lib/api-client";
import { formatDate } from "@/lib/format-date";
import type { IssuedCertificate } from "@/lib/certificate-types";

export function CertificateTable({ certificates }: { certificates: IssuedCertificate[] }) {
	const [selectedIds, setSelectedIds] = useState<ReadonlySet<string>>(new Set());
	// only rows still visible count: a filter change can hide selected rows
	const selected = certificates.filter((c) => selectedIds.has(c.id));
	const isAllSelected = certificates.length > 0 && selected.length === certificates.length;
	const isSomeSelected = selected.length > 0 && !isAllSelected;
	const canSendForApproval = selected.some((c) => c.status.approvalStatus !== "approved");
	const { activeWorkspace } = useSession();
	const canDelete = activeWorkspace.role === "owner" || activeWorkspace.role === "admin";
	const deleteCertificates = useDeleteCertificates(activeWorkspace.id);

	function handleDelete() {
		const ids = selected.map((c) => c.id);
		deleteCertificates.mutate(ids, {
			onSuccess: ({ deleted }) => {
				setSelectedIds(new Set());
				toast.success(deleted === 1 ? "Certificate deleted" : `${deleted} certificates deleted`);
			},
			onError: (e) => toast.error(isApiError(e) ? e.message : "Couldn't delete the certificates. Please try again."),
		});
	}

	function handleToggleAll(checked: boolean) {
		setSelectedIds(checked ? new Set(certificates.map((c) => c.id)) : new Set());
	}

	function handleToggle(id: string, checked: boolean) {
		setSelectedIds((prev) => {
			const next = new Set(prev);
			if (checked) next.add(id);
			else next.delete(id);
			return next;
		});
	}

	return (
		<div className="p-6">
			<Card className="py-0">
				<Table>
					<TableHeader>
						<TableRow>
							<TableHead className="w-12 px-6">
								<Checkbox
									aria-label="Select all certificates"
									checked={isAllSelected}
									indeterminate={isSomeSelected}
									onCheckedChange={handleToggleAll}
								/>
							</TableHead>
							<TableHead>Name</TableHead>
							<TableHead>Email</TableHead>
							<TableHead>Certificate Template</TableHead>
							<TableHead>Issue Date</TableHead>
							<TableHead>Status</TableHead>
							<TableHead>Expiration Date</TableHead>
							<TableHead className="px-6 text-right">Actions</TableHead>
						</TableRow>
					</TableHeader>
					<TableBody>
						{certificates.map((c) => {
							const isSelected = selectedIds.has(c.id);
							return (
								<TableRow key={c.id} data-state={isSelected ? "selected" : undefined}>
									<TableCell className="px-6">
										<Checkbox
											aria-label={`Select ${c.name}`}
											checked={isSelected}
											onCheckedChange={(checked) => handleToggle(c.id, checked)}
										/>
									</TableCell>
									<TableCell className="font-medium">{c.name}</TableCell>
									<TableCell className="text-muted-foreground">{c.recipientEmail}</TableCell>
									<TableCell>{c.templateName}</TableCell>
									<TableCell>{formatDate(c.createdAt)}</TableCell>
									<TableCell>
										<CertificateStatusIcons status={c.status} />
									</TableCell>
									<TableCell className="text-muted-foreground">{formatDate(c.expiresAt)}</TableCell>
									<TableCell className="px-6 text-right">
										<Button
											variant="link"
											className="h-auto px-0"
											nativeButton={false}
											render={<Link to="/certificates/$certificateId" params={{ certificateId: c.id }} />}
										>
											View
										</Button>
									</TableCell>
								</TableRow>
							);
						})}
					</TableBody>
				</Table>
			</Card>
			{/* sticky to the scroll area's bottom; its own height keeps the last row reachable */}
			<div className="sticky bottom-6 z-20 mt-4 flex justify-center">
				<AnimatePresence>
					{selected.length > 0 && (
						<CertificateBulkActions
							selectedCount={selected.length}
							isAllSelected={isAllSelected}
							canSendForApproval={canSendForApproval}
							onClear={() => setSelectedIds(new Set())}
							canDelete={canDelete}
							isDeleting={deleteCertificates.isPending}
							onDelete={handleDelete}
						/>
					)}
				</AnimatePresence>
			</div>
		</div>
	);
}
