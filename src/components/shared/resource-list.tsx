import {
	ArrowDownUpIcon,
	CalendarIcon,
	ChevronLeftIcon,
	ChevronRightIcon,
	FilterIcon,
	LayoutGridIcon,
	ListIcon,
	SearchIcon,
} from "lucide-react";
import { type ReactNode, useState } from "react";
import { SPLIT_FOOTER } from "@/lib/split-footer";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";

type ResourceItem = { id: string; name: string; createdAt: Date };

const PAGE_SIZES = ["10", "25", "50", "100"];

// ponytail: sort/filter/search/paging controls are visual only until the list comes from the API
export function ResourceList<T extends ResourceItem>({
	noun,
	filters,
	items,
	columns = [],
	renderDetails,
	renderActions,
	renderMenu,
}: {
	/** singular, lowercase: "design", "credential template" */
	noun: string;
	filters: string[];
	items: T[];
	/** extra table columns between Name and Created */
	columns?: { header: string; cell: (item: T) => ReactNode }[];
	/** extra content under the name/date in card view */
	renderDetails?: (item: T) => ReactNode;
	/** two short action buttons: in card view they fill an edge-to-edge split footer */
	renderActions: (item: T) => ReactNode;
	/** overflow menu: top-right of the card, last cell in table view */
	renderMenu: (item: T) => ReactNode;
}) {
	const [view, setView] = useState<"card" | "table">("card");
	const plural = `${noun}s`;
	const toggleLabel = view === "card" ? "Switch to table view" : "Switch to card view";

	return (
		<div className="min-h-0 flex-1 overflow-y-auto">
			<div className="flex items-center gap-2 border-b px-6 py-4">
				<Button variant="outline">
					<ArrowDownUpIcon /> Newest Created
				</Button>
				<Separator orientation="vertical" className="h-4" />
				<DropdownMenu>
					<DropdownMenuTrigger render={<Button variant="outline" />}>
						<FilterIcon /> Filter
					</DropdownMenuTrigger>
					<DropdownMenuContent align="start" className="w-64">
						{filters.map((f) => (
							<DropdownMenuItem key={f}>{f}</DropdownMenuItem>
						))}
					</DropdownMenuContent>
				</DropdownMenu>
			</div>
			<div className="flex items-center gap-3 border-b px-6 py-3">
				<span className="text-sm">
					<strong>{items.length}</strong> {items.length === 1 ? noun : plural}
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
					<span className="text-sm text-muted-foreground">/ 1</span>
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
				</div>
			</div>
			{view === "card" ? (
				<ul className="grid grid-cols-1 gap-6 p-6 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
					{items.map((item) => (
						<li key={item.id}>
							<Card className="group relative h-full gap-0 overflow-hidden py-0 transition-all hover:border-primary/40 hover:shadow-md">
								{/* thumbnail placeholder: preview images come later */}
								<div className="aspect-[4/3] w-full border-b bg-muted/40 transition-colors group-hover:bg-muted/60" />
								<div className="absolute top-3 right-3 rounded-lg bg-background/90 shadow-sm backdrop-blur">
									{renderMenu(item)}
								</div>
								<div className="flex flex-1 flex-col gap-4 p-5">
									<div className="flex flex-col gap-1.5">
										<h2 className="truncate text-lg font-semibold">{item.name}</h2>
										<span className="flex items-center gap-2 text-sm text-muted-foreground">
											<CalendarIcon className="size-4" /> Created {item.createdAt.toLocaleDateString("de-DE")}
										</span>
									</div>
									{renderDetails?.(item)}
								</div>
								<div className={SPLIT_FOOTER}>{renderActions(item)}</div>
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
								{items.map((item) => (
									<TableRow key={item.id}>
										<TableCell className="px-6 font-medium">{item.name}</TableCell>
										{columns.map((c) => (
											<TableCell key={c.header}>{c.cell(item)}</TableCell>
										))}
										<TableCell>{item.createdAt.toLocaleDateString("de-DE")}</TableCell>
										<TableCell className="px-6">
											<div className="flex justify-end gap-2">
												{renderActions(item)}
												{renderMenu(item)}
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
