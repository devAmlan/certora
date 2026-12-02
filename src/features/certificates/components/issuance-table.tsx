import { useQuery } from "@tanstack/react-query";
import {
	BanIcon,
	ChevronLeftIcon,
	ChevronRightIcon,
	CircleCheckIcon,
	LockIcon,
	PlusIcon,
	Trash2Icon,
	TriangleAlertIcon,
	UsersIcon,
} from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { ConfirmDeleteDialog } from "@/components/shared/confirm-delete-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuSeparator,
	DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectSeparator, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { useIssuanceMutations } from "@/features/certificates/api/issuance-mutations";
import { ISSUANCE_PAGE_SIZE, issuanceRowsQueryOptions } from "@/features/certificates/api/issuance-queries";
import type { Issuance, IssuanceColumn, IssuanceRow } from "@/features/certificates/schemas";
import { isApiError } from "@/lib/api-client";
import { cn } from "@/lib/utils";

const SKIP = "__skip__";
// opaque version of bg-muted/30 so sticky cells hide what scrolls under them
const HEAD_BG = "bg-[color-mix(in_oklab,var(--muted)_30%,var(--background))]";

function showError(error: Error, fallback: string) {
	toast.error(isApiError(error) ? error.message : fallback);
}

type ColumnHeadProps = {
	column: IssuanceColumn;
	issuance: Issuance;
	onMap: (attribute: string | null) => void;
	onRemove: () => void;
};

function ColumnHead({ column, issuance, onMap, onRemove }: ColumnHeadProps) {
	const labelOf = (placeholder: string) =>
		issuance.availableAttributes.find((a) => a.placeholder === placeholder)?.label ?? placeholder;
	// attributes another column already uses can't be picked again
	const taken = new Set(issuance.columns.filter((c) => c.id !== column.id).map((c) => c.attribute));
	const options = issuance.availableAttributes.filter((a) => !taken.has(a.placeholder));

	return (
		<TableHead className="h-auto min-w-64 px-4 py-4 align-top">
			<div className="mb-3 flex items-center gap-2 text-sm font-semibold text-foreground">
				{column.attribute === null ? "Skipped" : column.title}
				{column.isRequired ? (
					<LockIcon className="size-3.5 text-muted-foreground" aria-label="Required" />
				) : column.attribute ? (
					<CircleCheckIcon className="size-4 text-emerald-500" />
				) : (
					<BanIcon className="size-4 text-muted-foreground" />
				)}
				{!column.isRequired && (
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
			{column.isRequired ? (
				<p className="flex h-9 items-center rounded-lg border bg-muted/40 px-2.5 text-sm font-normal text-muted-foreground">
					{column.attribute && labelOf(column.attribute)}
				</p>
			) : (
				<Select
					value={column.attribute ?? SKIP}
					onValueChange={(v) => {
						if (typeof v === "string") onMap(v === SKIP ? null : v);
					}}
				>
					<SelectTrigger aria-label={`Attribute for ${column.title}`} className="w-full font-normal">
						<SelectValue>{(v: string) => (v === SKIP ? "Skipped column" : labelOf(v))}</SelectValue>
					</SelectTrigger>
					<SelectContent>
						{options.map((a) => (
							<SelectItem key={a.placeholder} value={a.placeholder}>
								{a.label}
								<span className="ml-auto text-xs text-muted-foreground">{a.placeholder}</span>
							</SelectItem>
						))}
						<SelectSeparator />
						<SelectItem value={SKIP}>
							<BanIcon className="text-muted-foreground" />
							Skip this column
						</SelectItem>
					</SelectContent>
				</Select>
			)}
		</TableHead>
	);
}

type CellProps = { label: string; value: string; disabled: boolean; onSave: (value: string) => void };

/** A cell that saves when it loses focus (only if it changed). Keyed by its saved value upstream. */
function Cell({ label, value, disabled, onSave }: CellProps) {
	const [draft, setDraft] = useState(value);
	return (
		<Input
			aria-label={label}
			disabled={disabled}
			value={draft}
			onChange={(e) => setDraft(e.target.value)}
			// Enter saves too (through blur, so the value is saved only once)
			onKeyDown={(e) => {
				if (e.key === "Enter") e.currentTarget.blur();
			}}
			onBlur={() => {
				if (draft !== value) onSave(draft);
			}}
		/>
	);
}

function RowStatus({ row, columns }: { row: IssuanceRow; columns: IssuanceColumn[] }) {
	if (row.isValid) {
		return (
			<Badge variant="outline" className="border-emerald-300 text-emerald-700">
				<CircleCheckIcon /> Valid
			</Badge>
		);
	}
	const titleOf = (attribute: string) => columns.find((c) => c.attribute === attribute)?.title ?? attribute;
	return (
		<Tooltip>
			<TooltipTrigger
				render={
					<Badge variant="outline" className="cursor-help border-amber-300 text-amber-700">
						<TriangleAlertIcon /> {row.errors.length} {row.errors.length === 1 ? "issue" : "issues"}
					</Badge>
				}
			/>
			<TooltipContent>
				<ul className="flex flex-col gap-1">
					{row.errors.map((e) => (
						<li key={`${e.attribute}-${e.message}`}>
							<strong>{titleOf(e.attribute)}:</strong> {e.message}
						</li>
					))}
				</ul>
			</TooltipContent>
		</Tooltip>
	);
}

type IssuanceTableProps = { issuance: Issuance; workspaceId: string };

/** The recipients of a draft issuance: columns map to attributes; every edit is saved and validated by the server. */
export function IssuanceTable({ issuance, workspaceId }: IssuanceTableProps) {
	const [offset, setOffset] = useState(0);
	const rows = useQuery(issuanceRowsQueryOptions(workspaceId, issuance.id, offset));
	const m = useIssuanceMutations(workspaceId, issuance.id);
	const isDraft = issuance.status === "draft";
	const unmapped = issuance.availableAttributes.filter(
		(a) => !issuance.columns.some((c) => c.attribute === a.placeholder),
	);
	// required attributes no column is mapped to: every row fails until one is
	const missingRequired = unmapped.filter((a) => a.isRequired);
	const total = rows.data?.pagination.total ?? issuance.rowCount;
	const invalid = issuance.rowCount - issuance.validRowCount;

	function addRecipient() {
		m.addRows.mutate([{ values: {} }], {
			// jump to the page holding the new (last) row
			onSuccess: () => setOffset(Math.floor(issuance.rowCount / ISSUANCE_PAGE_SIZE) * ISSUANCE_PAGE_SIZE),
			onError: (e) => showError(e, "Couldn't add a recipient."),
		});
	}

	function addColumn(attribute: { placeholder: string; label: string } | null) {
		m.addColumn.mutate(
			{ title: attribute?.label ?? `Column ${issuance.columns.length + 1}`, attribute: attribute?.placeholder ?? null },
			{ onError: (e) => showError(e, "Couldn't add the column.") },
		);
	}

	return (
		<div className="min-h-0 flex-1 overflow-y-auto">
			<div className="flex flex-wrap items-center gap-3 border-b px-6 py-3">
				<span className="text-sm">
					<strong>{issuance.rowCount}</strong> {issuance.rowCount === 1 ? "recipient" : "recipients"}
					{issuance.rowCount > 0 && (
						<span className="text-muted-foreground">
							{" "}
							· {issuance.validRowCount} ready
							{invalid > 0 && <span className="text-amber-700"> · {invalid} need attention</span>}
						</span>
					)}
				</span>
				<div className="ml-auto flex gap-2">
					<Button
						variant="outline"
						className="text-primary"
						onClick={addRecipient}
						disabled={!isDraft || m.addRows.isPending}
					>
						<PlusIcon /> Add Recipient
					</Button>
					<DropdownMenu>
						<DropdownMenuTrigger render={<Button variant="outline" disabled={!isDraft} />}>
							<PlusIcon /> Add Attribute
						</DropdownMenuTrigger>
						<DropdownMenuContent align="end" className="w-auto min-w-56">
							{unmapped.map((a) => (
								<DropdownMenuItem key={a.placeholder} onClick={() => addColumn(a)}>
									{a.label}
									<span className="ml-auto pl-4 text-xs text-muted-foreground">{a.placeholder}</span>
								</DropdownMenuItem>
							))}
							{unmapped.length > 0 && <DropdownMenuSeparator />}
							<DropdownMenuItem onClick={() => addColumn(null)}>Empty column (map it later)</DropdownMenuItem>
						</DropdownMenuContent>
					</DropdownMenu>
				</div>
			</div>
			<div className="flex flex-col gap-4 p-6">
				{missingRequired.length > 0 && (
					<p
						role="status"
						className="flex items-center gap-2 rounded-lg border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-900 dark:border-amber-500/40 dark:bg-amber-500/10 dark:text-amber-200"
					>
						<TriangleAlertIcon className="size-4 shrink-0" />
						Map a column to {missingRequired.map((a) => a.label).join(", ")} using the dropdown under its title, or add
						it with Add Attribute.
					</p>
				)}
				<Card className="gap-0 overflow-hidden py-0">
					<Table>
						<TableHeader className={HEAD_BG}>
							<TableRow>
								{issuance.columns.map((c) => (
									<ColumnHead
										key={c.id}
										column={c}
										issuance={issuance}
										onMap={(attribute) =>
											m.updateColumn.mutate(
												{ columnId: c.id, attribute },
												{ onError: (e) => showError(e, "Couldn't map the column.") },
											)
										}
										onRemove={() =>
											m.deleteColumn.mutate(c.id, { onError: (e) => showError(e, "Couldn't delete the column.") })
										}
									/>
								))}
								<TableHead
									className={cn(
										HEAD_BG,
										"sticky right-32 z-10 h-auto w-40 border-l px-4 py-4 align-top text-sm font-semibold text-foreground",
									)}
								>
									Status
								</TableHead>
								<TableHead
									className={cn(
										HEAD_BG,
										"sticky right-0 z-10 h-auto w-32 px-4 py-4 align-top text-sm font-semibold text-foreground",
									)}
								>
									Actions
								</TableHead>
							</TableRow>
						</TableHeader>
						<TableBody aria-busy={rows.isFetching}>
							{(rows.data?.data ?? []).map((r, index) => (
								<TableRow key={r.id} className="hover:bg-transparent">
									{issuance.columns.map((c) => {
										const value = r.values[c.id] ?? "";
										return (
											<TableCell key={c.id} className="min-w-64 px-4 py-4">
												<Cell
													// re-mounts when the saved value changes, so the draft starts from it
													key={value}
													label={`${c.title}, recipient ${offset + index + 1}`}
													value={value}
													disabled={!isDraft || c.attribute === null}
													onSave={(next) =>
														m.updateRow.mutate(
															{ rowId: r.id, values: { [c.id]: next } },
															{ onError: (e) => showError(e, "Couldn't save the cell.") },
														)
													}
												/>
											</TableCell>
										);
									})}
									<TableCell className="sticky right-32 z-10 w-40 border-l bg-background px-4 py-4">
										<RowStatus row={r} columns={issuance.columns} />
									</TableCell>
									<TableCell className="sticky right-0 z-10 w-32 bg-background px-4 py-4">
										<ConfirmDeleteDialog
											title="Delete recipient?"
											description="This recipient will be removed from the list."
											onConfirm={() =>
												m.deleteRow.mutate(r.id, { onError: (e) => showError(e, "Couldn't delete the recipient.") })
											}
											trigger={
												<Button variant="link" className="px-0" disabled={!isDraft}>
													Delete
												</Button>
											}
										/>
									</TableCell>
								</TableRow>
							))}
						</TableBody>
					</Table>
					{rows.isError && (
						<div role="alert" className="flex items-center justify-center gap-3 border-t p-6 text-sm">
							Couldn't load the recipients.
							<Button variant="outline" size="sm" onClick={() => void rows.refetch()}>
								Try again
							</Button>
						</div>
					)}
					{rows.isSuccess && total === 0 && (
						<div className="flex min-h-80 flex-col items-center justify-center gap-4 border-t p-8 text-center">
							<UsersIcon className="size-16 text-muted-foreground/40" strokeWidth={1} />
							<p className="text-muted-foreground">Add at least one recipient to issue certificates</p>
							<Button variant="outline" onClick={addRecipient} disabled={!isDraft}>
								<PlusIcon /> Add Recipient
							</Button>
						</div>
					)}
				</Card>
				{total > ISSUANCE_PAGE_SIZE && (
					<div className="flex items-center justify-end gap-2 text-sm text-muted-foreground">
						{offset + 1}–{Math.min(offset + ISSUANCE_PAGE_SIZE, total)} of {total}
						<Button
							variant="ghost"
							size="icon-sm"
							aria-label="Previous page"
							disabled={offset === 0}
							onClick={() => setOffset(Math.max(0, offset - ISSUANCE_PAGE_SIZE))}
						>
							<ChevronLeftIcon />
						</Button>
						<Button
							variant="ghost"
							size="icon-sm"
							aria-label="Next page"
							disabled={offset + ISSUANCE_PAGE_SIZE >= total}
							onClick={() => setOffset(offset + ISSUANCE_PAGE_SIZE)}
						>
							<ChevronRightIcon />
						</Button>
					</div>
				)}
			</div>
		</div>
	);
}
