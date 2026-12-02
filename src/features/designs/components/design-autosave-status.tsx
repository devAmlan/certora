import { CircleAlertIcon, CircleCheckIcon, CircleDotIcon, LoaderCircleIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useDesignAutosave } from "@/features/designs/hooks/use-design-autosave";
import { isApiError } from "@/lib/api-client";
import { cn } from "@/lib/utils";
import type { DesignDocument } from "@/shared/design-document";

type DesignAutosaveStatusProps = {
	workspaceId: string;
	designId: string;
	name: string;
	document: DesignDocument;
};

/** saves the design as it is edited and shows whether the server has the latest changes */
export function DesignAutosaveStatus({ workspaceId, designId, name, document }: DesignAutosaveStatusProps) {
	const { status, error, retry } = useDesignAutosave(workspaceId, designId, { name, document });

	return (
		<div className="flex shrink-0 items-center gap-2 text-sm">
			<span
				role="status"
				className={cn(
					"flex items-center gap-1.5 text-muted-foreground [&_svg]:size-4",
					(status === "error" || status === "invalid") && "text-destructive",
				)}
			>
				{status === "saved" && (
					<>
						<CircleCheckIcon aria-hidden /> Saved
					</>
				)}
				{status === "unsaved" && (
					<>
						<CircleDotIcon aria-hidden /> Unsaved changes
					</>
				)}
				{status === "saving" && (
					<>
						<LoaderCircleIcon aria-hidden className="animate-spin" /> Saving…
					</>
				)}
				{status === "invalid" && (
					<>
						<CircleAlertIcon aria-hidden /> Add a name to save
					</>
				)}
				{status === "error" && (
					<>
						<CircleAlertIcon aria-hidden />
						{isApiError(error) ? error.message : "Couldn't save"}
					</>
				)}
			</span>
			{status === "error" && (
				<Button variant="outline" size="sm" onClick={retry}>
					Retry
				</Button>
			)}
		</div>
	);
}
