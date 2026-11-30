import {
	ArrowDownUpIcon,
	CalendarIcon,
	ChevronLeftIcon,
	ChevronRightIcon,
	LayoutGridIcon,
	ListIcon,
	SearchIcon,
} from "lucide-react";
import { type ReactNode, useState } from "react";
import { FilterBar } from "@/components/shared/filter-bar";
import { type ActiveFilter, type FilterGroup, matchesFilters } from "@/lib/filters";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";

type ResourceItem = { id: string; name: string; createdAt: Date };

const PAGE_SIZES = ["10", "25", "50", "100"];

// ponytail: sort/search/paging are visual only until the list comes from the API
export function ResourceList<T extends ResourceItem>({
	noun,
	filters,
	items,
	columns = [],
	renderDetails,
	renderActions,
	renderMenu,
	renderNameLink,
	emptyState,
	initialFilters = [],
	renderTable,
}: {
	/** singular, lowercase: "design", "certificate template" */
	noun: string;
	/** filter menu sections; a label renders as a section heading */
	filters: readonly FilterGroup<T>[];
	items: T[];
	/** extra table columns between Name and Created */
	columns?: { header: string; cell: (item: T) => ReactNode }[];
	/** extra content under the name/date in card view */
	renderDetails?: (item: T) => ReactNode;
	/** two short action buttons: bottom of the card's text column, last cell in table view */
	renderActions?: (item: T) => ReactNode;
	/** overflow menu: top-right of the card, last cell in table view */
	renderMenu?: (item: T) => ReactNode;
	/** wraps the name in a link; in card view it stretches so the whole card opens it */
	renderNameLink?: (item: T, name: string) => ReactNode;
	/** shown instead of the card/table view when there are no items */
	emptyState?: ReactNode;
	/** filters already applied on mount, e.g. from URL search params */
	initialFilters?: ActiveFilter<T>[];
	/** table-only list with its own columns/layout: hides the card/table toggle */
	renderTable?: (items: T[]) => ReactNode;
}) {
	const [view, setView] = useState<"card" | "table">("card");
	const plural = `${noun}s`;
	const toggleLabel = view === "card" ? "Switch to table view" : "Switch to card view";
	const [activeFilters, setActiveFilters] = useState<ActiveFilter<T>[]>(initialFilters);
	const visibleItems = items.filter((item) => matchesFilters(item, activeFilters));

	return (
		<div className="min-h-0 flex-1 overflow-y-auto">
			<div className="flex items-center gap-2 border-b px-6 py-4">
				<Button variant="outline">
					<ArrowDownUpIcon /> Newest Created
				</Button>
				<Separator orientation="vertical" className="h-4" />
				<FilterBar
					groups={filters}
					items={items}
					active={activeFilters}
					onActiveChange={setActiveFilters}
				/>
			</div>
			<div className="flex items-center gap-3 border-b px-6 py-3">
				<span className="text-sm">
					<strong>{visibleItems.length}</strong> {visibleItems.length === 1 ? noun : plural}
				</span>
				<div className="ml-auto flex items-center gap-2">
					<div className="flex">
						<Input
							placeholder={`Search ${plural}`}
							aria-label={`Search ${plural}`}
							className="w-64 rounded-r-none"
						/>
						<Button variant="outline" size="icon" aria-label="Search" className="rounded-l-none border-l-0">
							<SearchIcon />
						</Button>
					</div>
					<Button variant="ghost" size="icon-sm" aria-label="Previous page" disabled>
						<ChevronLeftIcon />
					</Button>
					<Input aria-label="Page" defaultValue="1" className="w-12 text-center" />
					<span className="text-sm text-muted-foreground">/ {visibleItems.length === 0 ? 0 : 1}</span>
					<Button variant="ghost" size="icon-sm" aria-label="Next page" disabled>
						<ChevronRightIcon />
					</Button>
					<Select defaultValue="100">
						<SelectTrigger>
							<SelectValue />
						</SelectTrigger>
						<SelectContent>
							{PAGE_SIZES.map((n) => (
								<SelectItem key={n} value={n}>
									{n} / page
								</SelectItem>
							))}
						</SelectContent>
					</Select>
					{!renderTable && (
					<Tooltip>
						<TooltipTrigger
							render={
								<Button
									variant="outline"
									size="icon"
									aria-label={toggleLabel}
									onClick={() => setView(view === "card" ? "table" : "card")}
								/>
							}
						>
							{view === "card" ? <ListIcon /> : <LayoutGridIcon />}
						</TooltipTrigger>
						<TooltipContent>{toggleLabel}</TooltipContent>
					</Tooltip>
					)}
				</div>
			</div>
			{items.length === 0 && emptyState ? (
				emptyState
			) : visibleItems.length === 0 ? (
				<p className="p-12 text-center text-sm text-muted-foreground">
					No {plural} match the current filter.
				</p>
			) : renderTable ? (
				renderTable(visibleItems)
			) : view === "card" ? (
				<ul className="grid grid-cols-1 gap-6 p-6 lg:grid-cols-2">
					{visibleItems.map((item) => (
						<li key={item.id}>
							<Card className="group relative h-full gap-5 rounded-2xl p-4 transition-shadow hover:shadow-md sm:flex-row">
								{/* thumbnail placeholder: preview images come later */}
								<div className="aspect-[4/3] w-full shrink-0 rounded-xl border bg-muted/40 transition-colors group-hover:bg-muted/60 sm:w-2/5" />
								<div className="absolute top-3 right-3 z-10 rounded-lg bg-background/90 backdrop-blur">
									{renderMenu?.(item)}
								</div>
								<div className="flex min-w-0 flex-1 flex-col gap-3">
									<div className="flex flex-col gap-1.5 sm:pr-10">
										<h2 className="truncate text-lg font-semibold [&>a]:outline-none [&>a]:after:absolute [&>a]:after:inset-0 [&>a]:after:rounded-2xl [&>a]:after:content-[''] [&>a:focus-visible]:after:ring-2 [&>a:focus-visible]:after:ring-ring">
											{renderNameLink ? renderNameLink(item, item.name) : item.name}
										</h2>
										<span className="flex items-center gap-2 text-sm text-muted-foreground">
											<CalendarIcon className="size-4" /> Created {item.createdAt.toLocaleDateString("de-DE")}
										</span>
									</div>
									{renderDetails && (
										<div className="relative z-10 flex flex-col gap-3">{renderDetails(item)}</div>
									)}
									{renderActions && (
										<div className="relative z-10 mt-auto flex flex-wrap gap-2 border-t pt-3">
											{renderActions(item)}
										</div>
									)}
								</div>
							</Card>
						</li>
					))}
				</ul>
			) : (
				<div className="p-6">
					<Card className="py-0">
						<Table>
							<TableHeader>
								<TableRow>
									<TableHead className="px-6">Name</TableHead>
									{columns.map((c) => (
										<TableHead key={c.header}>{c.header}</TableHead>
									))}
									<TableHead>Created</TableHead>
									<TableHead className="px-6 text-right">Actions</TableHead>
								</TableRow>
							</TableHeader>
							<TableBody>
								{visibleItems.map((item) => (
									<TableRow key={item.id}>
										<TableCell className="px-6 font-medium">
											{renderNameLink ? renderNameLink(item, item.name) : item.name}
										</TableCell>
										{columns.map((c) => (
											<TableCell key={c.header}>{c.cell(item)}</TableCell>
										))}
										<TableCell>{item.createdAt.toLocaleDateString("de-DE")}</TableCell>
										<TableCell className="px-6">
											<div className="flex justify-end gap-2">
												{renderActions?.(item)}
												{renderMenu?.(item)}
											</div>
										</TableCell>
									</TableRow>
								))}
							</TableBody>
						</Table>
					</Card>
				</div>
			)}
		</div>
	);
}
