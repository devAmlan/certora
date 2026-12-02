import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { ArrowLeftIcon, SearchXIcon } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { z } from "zod";
import { RouteError } from "@/components/shared/route-error";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { DesignEditor } from "@/features/design-editor/components/design-editor";
import { DesignEditorHeader } from "@/features/design-editor/components/design-editor-header";
import { NextStepDialog } from "@/features/design-editor/components/next-step-dialog";
import {
	type EditorDocument,
	fromDesignDocument,
	hasSessionUploads,
	toDesignDocument,
} from "@/features/design-editor/design-document";
import { useUpdateDesign } from "@/features/designs/api/design-mutations";
import { designDetailQueryOptions } from "@/features/designs/api/design-queries";
import type { Design } from "@/features/designs/schemas";
import { useSession } from "@/hooks/use-session";
import { isApiError } from "@/lib/api-client";
import { getActiveWorkspace, sessionQueryOptions } from "@/lib/session";

export const Route = createFileRoute("/_app/designs/$designId")({
	/** `created` is set right after creating, to offer the next step once */
	validateSearch: z.object({ created: z.boolean().optional().catch(undefined) }),
	loader: async ({ context: { queryClient }, params }) => {
		const session = await queryClient.ensureQueryData(sessionQueryOptions);
		const workspace = session ? getActiveWorkspace(session) : undefined;
		if (!workspace) throw notFound();
		try {
			await queryClient.ensureQueryData(designDetailQueryOptions(workspace.id, params.designId));
		} catch (error) {
			// 404: missing, archived, in another workspace or someone else's private design; 400: not a UUID
			if (isApiError(error, 404) || isApiError(error, 400)) throw notFound();
			throw error;
		}
	},
	pendingComponent: EditDesignPending,
	errorComponent: RouteError,
	notFoundComponent: DesignNotFound,
	component: EditDesignPage,
});

// ponytail: no certificate templates exist yet; replace with real data once the API exists
const hasCertificateTemplates = false;

const UPLOADS_NOT_KEPT =
	"Images you uploaded are only kept in this browser session until image uploads are supported.";

function EditDesignPage() {
	const { designId } = Route.useParams();
	const { activeWorkspace } = useSession();
	const { data: design } = useSuspenseQuery(designDetailQueryOptions(activeWorkspace.id, designId));

	// keyed so opening another design starts a fresh editor and name
	return <DesignEditorPage key={design.id} design={design} workspaceId={activeWorkspace.id} />;
}

function DesignEditorPage({ design, workspaceId }: { design: Design; workspaceId: string }) {
	const { created } = Route.useSearch();
	const navigate = Route.useNavigate();
	const updateDesign = useUpdateDesign(workspaceId, design.id);
	const [name, setName] = useState(design.name);
	const [initialDocument] = useState(() => fromDesignDocument(design.document));

	function handleSave(document: EditorDocument) {
		updateDesign.mutate(
			{ name: name.trim(), document: toDesignDocument(document) },
			{
				onSuccess: () => {
					toast.success("Design template saved");
					if (hasSessionUploads(document.elements)) toast.warning(UPLOADS_NOT_KEPT);
				},
				onError: (error) => {
					toast.error(isApiError(error) ? error.message : "Couldn't save the design. Please try again.");
				},
			},
		);
	}

	return (
		<>
			<DesignEditor
				initialDocument={initialDocument}
				renderHeader={(document) => (
					<DesignEditorHeader
						title="Edit Design Template"
						name={name}
						onNameChange={setName}
						saveLabel="Save Changes"
						savingLabel="Saving…"
						isSaving={updateDesign.isPending}
						onSave={() => handleSave(document)}
					/>
				)}
			/>
			<NextStepDialog
				open={created === true && !hasCertificateTemplates}
				onOpenChange={(open) => {
					if (!open) void navigate({ search: {}, replace: true });
				}}
			/>
		</>
	);
}

function EditDesignPending() {
	return (
		<div className="flex flex-1 flex-col" aria-busy>
			<div className="flex h-14 items-center gap-2 border-b px-4">
				<Skeleton className="h-8 w-48" />
				<Skeleton className="ml-auto h-8 w-72" />
				<Skeleton className="h-8 w-32" />
			</div>
			<div className="flex min-h-0 flex-1">
				<Skeleton className="m-4 w-80 rounded-xl" />
				<Skeleton className="m-4 flex-1 rounded-xl" />
			</div>
		</div>
	);
}

function DesignNotFound() {
	return (
		<div className="flex flex-1 flex-col items-center justify-center gap-4 p-6 text-center">
			<SearchXIcon className="size-10 text-muted-foreground" aria-hidden />
			<div className="flex max-w-sm flex-col gap-1">
				<h1 className="text-lg font-medium">Design not found</h1>
				<p className="text-sm text-muted-foreground">
					It may have been deleted, or it belongs to another workspace.
				</p>
			</div>
			<Button variant="outline" render={<Link to="/designs" />}>
				<ArrowLeftIcon /> Back to Design Templates
			</Button>
		</div>
	);
}
