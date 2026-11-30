import { useState } from "react";
import { BanIcon, CircleCheckIcon, CircleXIcon, MailIcon, TypeIcon, InfoIcon, TriangleAlertIcon, FilterIcon, PlusIcon, SearchIcon, Trash2Icon, UsersIcon } from "lucide-react";
import { ConfirmDeleteDialog } from "@/components/shared/confirm-delete-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectSeparator, SelectTrigger, SelectValue } from "@/components/ui/select";
import { cn } from "@/lib/utils";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

// ponytail: static attribute list; real attributes come from the template and "Add Attribute"
const ATTRIBUTES = [
	{ value: "[recipient.email]", icon: MailIcon },
	{ value: "[recipient.name]", icon: TypeIcon },
];
const SKIP = "__skip__";
// opaque version of bg-muted/30 so sticky cells hide what scrolls under them
const HEAD_BG = "bg-[color-mix(in_oklab,var(--muted)_30%,var(--background))]";

type Column = { id: number; title: string; value?: string; removable?: boolean };

function ColumnHead({
	column,
	onChange,
	onRemove,
}: {
	column: Column;
	onChange: (value: string) => void;
	onRemove: () => void;
}) {
	const skipped = column.value === SKIP;
	const mapped = column.value !== undefined && !skipped;
	return (
		<TableHead className="h-auto min-w-64 px-4 py-4 align-top">
			<div className="mb-3 flex items-center gap-2 text-sm font-semibold text-foreground">
				{skipped ? "Skipped" : column.title}
				{mapped && <CircleCheckIcon className="size-4 text-emerald-500" />}
				{skipped && <CircleXIcon className="size-4 text-muted-foreground" />}
				{column.value === undefined && <InfoIcon className="size-4 text-amber-500" />}
				{column.removable && (
					<ConfirmDeleteDialog
						title="Delete column?"
						description={`The “${column.title}” column and everything entered in it will be removed.`}
						onConfirm={onRemove}
						trigger={
							<Button
								variant="ghost"
								size="icon-sm"
								className="ml-auto text-muted-foreground hover:text-destructive"
								aria-label={`Delete ${column.title}`}
							>
								<Trash2Icon />
							</Button>
						}
					/>
				)}
			</div>
			<Select value={column.value ?? null} onValueChange={(v) => v && onChange(v)}>
				<SelectTrigger className={cn("w-full font-normal", column.value === undefined && "border-amber-400", skipped && "text-muted-foreground")}>
					<SelectValue placeholder="Map an attribute">
						{(v: string) => (v === SKIP ? "Skipped column" : v)}
					</SelectValue>
				</SelectTrigger>
				<SelectContent>
					{ATTRIBUTES.map((a) => (
						<SelectItem key={a.value} value={a.value}>
							{a.value}
							<a.icon className="ml-auto text-muted-foreground" />
						</SelectItem>
					))}
					<SelectSeparator />
					<SelectItem value={SKIP}>
						<BanIcon className="text-muted-foreground" />
						Skip this column
					</SelectItem>
				</SelectContent>
			</Select>
		</TableHead>
	);
}

type Recipient = { id: number; values: Record<number, string> };

export function IssuanceTable() {
	const [recipients, setRecipients] = useState<Recipient[]>([]);
	const [columns, setColumns] = useState<Column[]>([
		{ id: 1, title: "Recipient Name", value: "[recipient.name]" },
		{ id: 2, title: "Recipient Email", value: "[recipient.email]" },
	]);
	const unmapped = columns.filter((c) => c.value === undefined).length;

	function addColumn() {
		setColumns((cols) => [...cols, { id: Date.now(), title: `Column ${cols.length + 1}`, removable: true }]);
	}

	function addRecipient() {
		setRecipients((rs) => [...rs, { id: Date.now(), values: {} }]);
	}

	function removeRecipient(id: number) {
		setRecipients((rs) => rs.filter((r) => r.id !== id));
	}

	function setCell(recipientId: number, columnId: number, value: string) {
		setRecipients((rs) =>
			rs.map((r) => (r.id === recipientId ? { ...r, values: { ...r.values, [columnId]: value } } : r)),
		);
	}

	function removeColumn(id: number) {
		setColumns((cols) => cols.filter((c) => c.id !== id));
	}

	function mapColumn(id: number, value: string) {
		setColumns((cols) => cols.map((c) => (c.id === id ? { ...c, value } : c)));
	}

	return (
		<div className="min-h-0 flex-1 overflow-y-auto">
			<div className="flex items-center gap-2 border-b px-6 py-4">
				<Button variant="outline">
					<FilterIcon /> Filter
				</Button>
				<div className="ml-auto flex">
					<Input placeholder="Search recipients" aria-label="Search recipients" className="w-64 rounded-r-none" />
					<Button variant="outline" size="icon" aria-label="Search" className="rounded-l-none border-l-0">
						<SearchIcon />
					</Button>
				</div>
			</div>
			<div className="flex items-center gap-3 border-b px-6 py-3">
				<span className="text-sm">
					<strong>{recipients.length}</strong> records
				</span>
				<div className="ml-auto flex gap-2">
					<Button variant="outline" className="text-primary" onClick={addRecipient}>
						<PlusIcon /> Add Recipient
					</Button>
					<Button variant="outline" onClick={addColumn}>
						Add Attribute
					</Button>
				</div>
			</div>
			{unmapped > 0 && (
				<div className="mx-6 mt-6 flex items-center gap-3 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-950">
					<TriangleAlertIcon className="size-4 shrink-0 text-amber-500" />
					<span>
						Map your {unmapped} {unmapped === 1 ? "column" : "columns"} to the right attributes or skip them. Unmapped
						columns are marked with <InfoIcon className="inline size-4 text-amber-500" /> icon.
					</span>
				</div>
			)}
			<div className="p-6">
				<Card className="gap-0 overflow-hidden py-0">
					<Table>
						<TableHeader className={HEAD_BG}>
							<TableRow>
								{columns.map((c) => (
									<ColumnHead
										key={c.id}
										column={c}
										onChange={(v) => mapColumn(c.id, v)}
										onRemove={() => removeColumn(c.id)}
									/>
								))}
								<TableHead
									className={cn(HEAD_BG, "sticky right-40 z-10 h-auto w-40 border-l px-4 py-4 align-top text-sm font-semibold text-foreground")}
								>
									Status
								</TableHead>
								<TableHead
									className={cn(HEAD_BG, "sticky right-0 z-10 h-auto w-40 px-4 py-4 align-top text-sm font-semibold text-foreground")}
								>
									Actions
								</TableHead>
							</TableRow>
						</TableHeader>
						<TableBody>
							{recipients.map((r) => (
								<TableRow key={r.id} className="hover:bg-transparent">
									{columns.map((c) => (
										<TableCell key={c.id} className="min-w-64 px-4 py-4">
											<Input
												aria-label={c.title}
												disabled={c.value === SKIP}
												value={r.values[c.id] ?? ""}
												onChange={(e) => setCell(r.id, c.id, e.target.value)}
											/>
										</TableCell>
									))}
									<TableCell className="sticky right-40 z-10 w-40 border-l bg-background px-4 py-4">
										{/* ponytail: validation status comes with the issuing API */}
										<Badge variant="outline">N/A</Badge>
									</TableCell>
									<TableCell className="sticky right-0 z-10 w-40 bg-background px-4 py-4">
										<ConfirmDeleteDialog
											title="Delete recipient?"
											description="This recipient will be removed from the list."
											onConfirm={() => removeRecipient(r.id)}
											trigger={
												<Button variant="link" className="px-0">
													Delete
												</Button>
											}
										/>
									</TableCell>
								</TableRow>
							))}
						</TableBody>
					</Table>
					{recipients.length === 0 && (
						<div className="flex min-h-80 flex-col items-center justify-center gap-4 border-t p-8 text-center">
							<UsersIcon className="size-16 text-muted-foreground/40" strokeWidth={1} />
							<p className="text-muted-foreground">Add at least one recipient to issue certificates</p>
							<Button variant="outline" onClick={addRecipient}>
								<PlusIcon /> Add Recipient
							</Button>
						</div>
					)}
				</Card>
			</div>
		</div>
	);
}
