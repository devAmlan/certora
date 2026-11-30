import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import type { Recipient } from "@/features/recipients/types";
import { formatDate } from "@/lib/format-date";

export function RecipientTable({ recipients }: { recipients: Recipient[] }) {
	const [selectedIds, setSelectedIds] = useState<ReadonlySet<string>>(new Set());
	const isAllSelected = recipients.length > 0 && selectedIds.size === recipients.length;
	const isSomeSelected = selectedIds.size > 0 && !isAllSelected;

	function handleToggleAll(checked: boolean) {
		setSelectedIds(checked ? new Set(recipients.map((r) => r.id)) : new Set());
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
					<TableHeader className="bg-muted/40">
						<TableRow>
							<TableHead className="w-12 px-6">
								<Checkbox
									aria-label="Select all recipients"
									checked={isAllSelected}
									indeterminate={isSomeSelected}
									onCheckedChange={handleToggleAll}
								/>
							</TableHead>
							<TableHead>Recipient Name</TableHead>
							<TableHead>Email</TableHead>
							<TableHead>Created At</TableHead>
							<TableHead>Certificates</TableHead>
							<TableHead className="px-6 text-right">Action</TableHead>
						</TableRow>
					</TableHeader>
					<TableBody>
						{recipients.map((r) => {
							const isSelected = selectedIds.has(r.id);
							return (
								<TableRow key={r.id} data-state={isSelected ? "selected" : undefined}>
									<TableCell className="px-6">
										<Checkbox
											aria-label={`Select ${r.name}`}
											checked={isSelected}
											onCheckedChange={(checked) => handleToggle(r.id, checked)}
										/>
									</TableCell>
									<TableCell className="font-medium">{r.name}</TableCell>
									<TableCell className="text-muted-foreground">{r.email}</TableCell>
									<TableCell>{formatDate(r.createdAt)}</TableCell>
									<TableCell className="tabular-nums">{r.certificates.length}</TableCell>
									<TableCell className="px-6 text-right">
										{/* ponytail: links to the recipient detail page once it exists */}
										<Button variant="link" className="h-auto px-0" aria-label={`View ${r.name}`}>
											View
										</Button>
									</TableCell>
								</TableRow>
							);
						})}
					</TableBody>
				</Table>
			</Card>
		</div>
	);
}
