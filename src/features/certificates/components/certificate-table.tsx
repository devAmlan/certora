import { Link } from "@tanstack/react-router";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { CertificateStatusIcons } from "@/features/certificates/components/certificate-status-icons";
import { formatDate } from "@/lib/format-date";
import type { IssuedCertificate } from "@/lib/certificate-types";

export function CertificateTable({ certificates }: { certificates: IssuedCertificate[] }) {
	const [selectedIds, setSelectedIds] = useState<ReadonlySet<string>>(new Set());
	const isAllSelected = certificates.length > 0 && selectedIds.size === certificates.length;
	const isSomeSelected = selectedIds.size > 0 && !isAllSelected;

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
					<TableHead>Scheduled Date</TableHead>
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
							<TableCell className="text-muted-foreground">{formatDate(c.scheduledAt)}</TableCell>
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
	);
}
