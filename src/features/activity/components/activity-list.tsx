import { useQuery } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { ListPagination } from "@/components/shared/list-pagination";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import {
	activityListQueryOptions,
	unreadActivityQueryOptions,
	useMarkActivitySeen,
} from "@/features/activity/api/activity-queries";
import { ActivityEmptyState } from "@/features/activity/components/activity-empty-state";
import { ActivityFeed } from "@/features/activity/components/activity-feed";
import { useSession } from "@/hooks/use-session";
import type { PageSize } from "@/lib/pagination";

/** the API pages through the newest ~1,100 items */
const MAX_PAGEABLE = 1100;

type ActivityListProps = {
	page: number;
	pageSize: PageSize;
	onPageChange: (page: number) => void;
	onPageSizeChange: (pageSize: PageSize) => void;
};

/**
 * The notification centre: all activity, paged, with what's new since the last visit highlighted.
 * Opening it (and new activity arriving while it's open) marks everything as seen.
 */
export function ActivityList({ page, pageSize, onPageChange, onPageSizeChange }: ActivityListProps) {
	const { activeWorkspace } = useSession();
	const activity = useQuery(
		activityListQueryOptions(activeWorkspace.id, { limit: pageSize, offset: (page - 1) * pageSize }),
	);
	const unread = useQuery(unreadActivityQueryOptions(activeWorkspace.id));
	const { mutate: markSeen } = useMarkActivitySeen(activeWorkspace.id);

	// what was new when the page opened stays highlighted while the visit lasts
	const [unreadSince, setUnreadSince] = useState<Date | null | undefined>(undefined);
	if (unreadSince === undefined && unread.data) setUnreadSince(unread.data.seenAt);

	// sync with the server: the user has now seen everything (again when more arrives while open)
	const hasLoadedUnread = unread.data !== undefined;
	const unreadCount = unread.data?.count ?? 0;
	useEffect(() => {
		if (hasLoadedUnread && (unreadCount > 0 || unreadSince === null)) markSeen();
	}, [hasLoadedUnread, unreadCount, unreadSince, markSeen]);

	if (activity.isPending) {
		return (
			<div className="flex flex-col gap-2 p-6" aria-busy>
				{Array.from({ length: 6 }, (_, i) => (
					<Skeleton key={i} className="h-14 rounded-md" />
				))}
			</div>
		);
	}
	if (activity.isError) {
		return (
			<div role="alert" className="flex flex-col items-center gap-3 p-24 text-center text-sm text-muted-foreground">
				Couldn't load the activity.
				<Button variant="outline" size="sm" onClick={() => void activity.refetch()}>
					Try again
				</Button>
			</div>
		);
	}
	const { data, pagination } = activity.data;

	return (
		<div className="flex flex-col gap-4 p-6">
			<div className="flex flex-wrap items-center gap-2">
				<span className="text-sm">
					<strong>{pagination.total}</strong> {pagination.total === 1 ? "item" : "items"}
					{unreadCount > 0 && unreadSince !== undefined && (
						<span className="text-muted-foreground"> · new ones are highlighted</span>
					)}
				</span>
				{pagination.total > 0 && (
					<div className="ml-auto flex items-center gap-2">
						<ListPagination
							page={page}
							pageSize={pageSize}
							total={Math.min(pagination.total, MAX_PAGEABLE)}
							onPageChange={onPageChange}
							onPageSizeChange={onPageSizeChange}
						/>
					</div>
				)}
			</div>
			<Card className="overflow-hidden py-0">
				{data.length === 0 ? <ActivityEmptyState /> : <ActivityFeed items={data} unreadSince={unreadSince} />}
			</Card>
		</div>
	);
}
