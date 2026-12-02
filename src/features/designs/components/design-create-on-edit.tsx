import { LoaderCircleIcon } from "lucide-react";
import { LoadingButton } from "@/components/shared/loading-button";
import {
	type CreatedBy,
	useCreateOnFirstChange,
} from "@/features/designs/hooks/use-create-on-first-change";
import type { Design } from "@/features/designs/schemas";
import { isApiError } from "@/lib/api-client";
import type { DesignDocument } from "@/shared/design-document";

type DesignCreateOnEditProps = {
	workspaceId: string;
	name: string;
	document: DesignDocument;
	onCreated: (design: Design, createdBy: CreatedBy) => void;
};

/**
 * The new-design header's save controls: the design is created as soon as it's edited (then the
 * edit page autosaves), or right away with the Create button.
 */
export function DesignCreateOnEdit({ workspaceId, name, document, onCreated }: DesignCreateOnEditProps) {
	const { isCreating, error, createNow } = useCreateOnFirstChange(workspaceId, { name, document }, onCreated);
	return (
		<>
			{isCreating && (
				<span role="status" className="flex shrink-0 items-center gap-1.5 text-sm text-muted-foreground">
					<LoaderCircleIcon className="size-4 animate-spin" /> Saving…
				</span>
			)}
			{error && !isCreating && (
				<span role="alert" className="shrink-0 text-sm text-destructive">
					{isApiError(error) ? error.message : "Couldn't save the design."}
				</span>
			)}
			<LoadingButton
				isLoading={isCreating}
				loadingText="Creating…"
				disabled={name.trim() === ""}
				onClick={createNow}
			>
				{error ? "Try Again" : "Create Design Template"}
			</LoadingButton>
		</>
	);
}
