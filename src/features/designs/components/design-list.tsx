import { useQuery } from "@tanstack/react-query";
import { Link, useNavigate } from "@tanstack/react-router";
import { CopyIcon, EyeIcon, LockIcon, LockOpenIcon, PencilIcon } from "lucide-react";
import { toast } from "@/lib/toast";
import { CertificateLightbox } from "@/components/shared/certificate-lightbox";
import { ItemMenu } from "@/components/shared/item-menu";
import { LoadingButton } from "@/components/shared/loading-button";
import { ResourceList } from "@/components/shared/resource-list";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { DropdownMenuItem } from "@/components/ui/dropdown-menu";
import { Skeleton } from "@/components/ui/skeleton";
import {
	useDeleteDesign,
	useDuplicateDesign,
	useSetDesignPrivacy,
} from "@/features/designs/api/design-mutations";
import { designListQueryOptions } from "@/features/designs/api/design-queries";
import { DesignPreview } from "@/features/designs/components/design-preview";
import { DesignsEmptyState } from "@/features/designs/components/designs-empty-state";
import { DesignsErrorState } from "@/features/designs/components/designs-error-state";
import {
	DESIGN_FILTERS,
	designFiltersFromSearch,
	resolveDesignListSearch,
	searchFromDesignFilters,
	toDesignListParams,
} from "@/features/designs/list-search";
import {
	DESIGN_KIND_LABELS,
	DESIGN_SORT_LABELS,
	DESIGN_SORTS,
	type DesignListSearch,
	type DesignSummary,
} from "@/features/designs/schemas";
import { useCan } from "@/hooks/use-can";
import { useSession } from "@/hooks/use-session";
import { isApiError } from "@/lib/api-client";
import type { DesignPage } from "@/shared/design-document";

const SORT_OPTIONS = DESIGN_SORTS.map((value) => ({ value, label: DESIGN_SORT_LABELS[value] }));

function formatPage(page: DesignPage): string {
	const size = page.size === "a4" ? "A4" : "Letter";
	const orientation = page.orientation === "landscape" ? "Landscape" : "Portrait";
	return `${size} · ${orientation}`;
}

type DesignActionsProps = { id: string; isCopying: boolean; onCopy: () => void };

function DesignActions({ id, isCopying, onCopy }: DesignActionsProps) {
	return (
		<>
			<LoadingButton variant="outline" isLoading={isCopying} loadingText="Copying…" onClick={onCopy}>
				<CopyIcon /> Copy
			</LoadingButton>
			<Button render={<Link to="/designs/$designId" params={{ designId: id }} />}>
				<PencilIcon /> Edit
			</Button>
		</>
	);
}

type DesignListProps = {
	/** URL search params of `/designs` */
	search: DesignListSearch;
	/** replaces the URL search params */
	onSearchChange: (search: DesignListSearch) => void;
};

export function DesignList({ search, onSearchChange }: DesignListProps) {
	const { activeWorkspace } = useSession();
	const resolved = resolveDesignListSearch(search);
	const designs = useQuery(
		designListQueryOptions(activeWorkspace.id, toDesignListParams(resolved, new Date())),
	);
	const navigate = useNavigate();
	const setPrivacy = useSetDesignPrivacy(activeWorkspace.id);
	const duplicate = useDuplicateDesign(activeWorkspace.id);
	const deleteDesign = useDeleteDesign(activeWorkspace.id);
	// UI hint only: the server enforces who may delete (owners and admins)
	const canDelete = useCan()("design.delete");

	if (designs.isPending) {
		return (
			<div className="flex flex-col gap-6 p-6" aria-busy>
				<Skeleton className="h-10 w-80" />
				<div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
					<Skeleton className="h-60 rounded-2xl" />
					<Skeleton className="h-60 rounded-2xl" />
				</div>
			</div>
		);
	}
	if (designs.isError) {
		return <DesignsErrorState error={designs.error} onRetry={() => void designs.refetch()} />;
	}

	const items = designs.data.data;

	// any change other than paging goes back to the first page
	function update(changes: DesignListSearch) {
		onSearchChange({ ...search, page: undefined, ...changes });
	}

	function handleTogglePrivate(design: DesignSummary) {
		setPrivacy.mutate(
			{ id: design.id, isPrivate: !design.isPrivate },
			{
				onSuccess: (updated) => {
					toast.success(
						updated.isPrivate
							? `“${updated.name}” is now private. Only its creator and workspace admins can see it.`
							: `“${updated.name}” is now visible to everyone in the workspace.`,
					);
				},
				onError: (error) => {
					toast.error(isApiError(error) ? error.message : "Couldn't change who can see this design.");
				},
			},
		);
	}

	function handleDelete(design: DesignSummary, isLastOnPage: boolean) {
		deleteDesign.mutate(design.id, {
			onSuccess: () => {
				toast.success(`“${design.name}” was deleted`);
				// don't leave the user on a page that no longer exists
				if (isLastOnPage && resolved.page > 1) onSearchChange({ ...search, page: resolved.page - 1 });
			},
			onError: (error) => {
				toast.error(isApiError(error) ? error.message : "Couldn't delete the design. Please try again.");
			},
		});
	}

	function handleCopy(design: DesignSummary) {
		duplicate.mutate(
			{ id: design.id },
			{
				onSuccess: (copy) => {
					toast.success(`Copied as “${copy.name}”`, {
						action: {
							label: "Edit",
							onClick: () =>
								void navigate({ to: "/designs/$designId", params: { designId: copy.id } }),
						},
					});
				},
				onError: (error) => {
					toast.error(isApiError(error) ? error.message : "Couldn't copy the design. Please try again.");
				},
			},
		);
	}

	return (
		<ResourceList
			noun="design"
			filters={DESIGN_FILTERS}
			items={items}
			remote={{
				total: designs.data.pagination.total,
				isFetching: designs.isPlaceholderData,
				activeFilters: designFiltersFromSearch(search),
				onActiveFiltersChange: (filters) =>
					update({
						kind: undefined,
						kindNot: undefined,
						created: undefined,
						createdNot: undefined,
						usedInTemplate: undefined,
						...searchFromDesignFilters(filters),
					}),
				sortOptions: SORT_OPTIONS,
				sort: resolved.sort,
				onSortChange: (sort) => {
					const next = DESIGN_SORTS.find((value) => value === sort);
					if (next) update({ sort: next });
				},
				search: resolved.search ?? "",
				onSearchChange: (value) => update({ search: value || undefined }),
				page: resolved.page,
				pageSize: resolved.pageSize,
				onPageChange: (page) => onSearchChange({ ...search, page }),
				onPageSizeChange: (pageSize) => update({ pageSize }),
			}}
			emptyState={<DesignsEmptyState />}
			columns={[
				{
					header: "Type",
					cell: (d) => <Badge variant="secondary">{DESIGN_KIND_LABELS[d.kind]}</Badge>,
				},
				{ header: "Format", cell: (d) => formatPage(d.page) },
			]}
			renderDetails={(d) => (
				<>
					<div className="flex items-center gap-2">
						<Badge variant="secondary">{DESIGN_KIND_LABELS[d.kind]}</Badge>
						<Badge variant="outline">{formatPage(d.page)}</Badge>
						{d.isPrivate && (
							<Badge variant="secondary">
								<LockIcon /> Private
							</Badge>
						)}
					</div>
					<CertificateLightbox
						title={`Preview of ${d.name}`}
						trigger={
							<Button variant="ghost" size="sm" className="-ml-2 w-fit text-primary hover:text-primary">
								<EyeIcon /> Preview
							</Button>
						}
					>
						<DesignPreview workspaceId={activeWorkspace.id} designId={d.id} />
					</CertificateLightbox>
				</>
			)}
			renderNameLink={(d, name) => (
				<Link to="/designs/$designId" params={{ designId: d.id }} className="hover:underline">
					{name}
				</Link>
			)}
			renderActions={(d) => (
				<DesignActions
					id={d.id}
					isCopying={duplicate.isPending && duplicate.variables?.id === d.id}
					onCopy={() => handleCopy(d)}
				/>
			)}
			renderMenu={(d) => (
				<ItemMenu
					noun="design"
					name={d.name}
					canDelete={canDelete}
					onDelete={() => handleDelete(d, items.length === 1)}
				>
					<DropdownMenuItem
						disabled={setPrivacy.isPending && setPrivacy.variables?.id === d.id}
						onClick={() => handleTogglePrivate(d)}
					>
						{d.isPrivate ? (
							<>
								<LockOpenIcon /> Make Public
							</>
						) : (
							<>
								<LockIcon /> Make Private
							</>
						)}
					</DropdownMenuItem>
				</ItemMenu>
			)}
		/>
	);
}
