import { useQuery } from "@tanstack/react-query";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import confetti from "canvas-confetti";
import { ArrowLeftIcon, PlusIcon, SearchXIcon } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { galleryTemplateQueryOptions } from "@/features/design-editor/api/gallery-queries";
import { DesignEditor } from "@/features/design-editor/components/design-editor";
import { DesignEditorHeader } from "@/features/design-editor/components/design-editor-header";
import {
	BLANK_EDITOR_DOCUMENT,
	type EditorDocument,
	fromDesignDocument,
	hasSessionUploads,
	toDesignDocument,
} from "@/features/design-editor/design-document";
import { useCreateDesign } from "@/features/designs/api/design-mutations";
import { useSession } from "@/hooks/use-session";
import { isApiError } from "@/lib/api-client";

export const Route = createFileRoute("/_app/designs/create")({
	/** `galleryTemplateId`: start from that gallery template; otherwise from a blank page */
	validateSearch: z.object({ galleryTemplateId: z.string().optional().catch(undefined) }),
	loaderDeps: ({ search }) => ({ galleryTemplateId: search.galleryTemplateId }),
	loader: async ({ context: { queryClient }, deps }) => {
		if (!deps.galleryTemplateId) return;
		// prefetch only: a missing template shows an inline message instead of the route error screen
		await queryClient.prefetchQuery(galleryTemplateQueryOptions(deps.galleryTemplateId));
	},
	component: CreateDesignPage,
});

const DEFAULT_NAME = "My design #1";
const UPLOADS_NOT_KEPT =
	"Images you uploaded are only kept in this browser session until image uploads are supported.";

function celebrate() {
	toast.success("Design template created");
	confetti({ particleCount: 120, spread: 80, startVelocity: 45, origin: { x: 0.5, y: 1 } });
}

function CreateDesignPage() {
	const { galleryTemplateId } = Route.useSearch();
	const template = useQuery({
		...galleryTemplateQueryOptions(galleryTemplateId ?? ""),
		enabled: galleryTemplateId !== undefined,
	});

	if (!galleryTemplateId) {
		return <NewDesign key="blank" initialDocument={BLANK_EDITOR_DOCUMENT} initialName={DEFAULT_NAME} />;
	}
	if (template.isPending) return <CreateDesignPending />;
	if (template.isError) {
		return isApiError(template.error, 404) || isApiError(template.error, 400) ? (
			<TemplateNotFound />
		) : (
			<TemplateLoadError onRetry={() => void template.refetch()} />
		);
	}
	return (
		// keyed so switching template starts a fresh editor
		<NewDesign
			key={template.data.id}
			initialDocument={fromDesignDocument(template.data.document)}
			initialName={template.data.name}
		/>
	);
}

type NewDesignProps = { initialDocument: EditorDocument; initialName: string };

function NewDesign({ initialDocument, initialName }: NewDesignProps) {
	const { activeWorkspace } = useSession();
	const navigate = useNavigate();
	const createDesign = useCreateDesign(activeWorkspace.id);
	const [name, setName] = useState(initialName);
	// read once: the editor owns the document from here on
	const [startingDocument] = useState(initialDocument);

	function handleCreate(document: EditorDocument) {
		createDesign.mutate(
			{ name: name.trim(), kind: "certificate", document: toDesignDocument(document) },
			{
				onSuccess: (design) => {
					celebrate();
					if (hasSessionUploads(document.elements)) toast.warning(UPLOADS_NOT_KEPT);
					void navigate({
						to: "/designs/$designId",
						params: { designId: design.id },
						search: { created: true },
						replace: true,
					});
				},
				onError: (error) => {
					toast.error(
						isApiError(error) ? error.message : "Couldn't create the design. Please try again.",
					);
				},
			},
		);
	}

	return (
		<DesignEditor
			initialDocument={startingDocument}
			renderHeader={(document) => (
				<DesignEditorHeader
					title="New Design Template"
					name={name}
					onNameChange={setName}
					saveLabel="Create Design Template"
					savingLabel="Creating…"
					isSaving={createDesign.isPending}
					onSave={() => handleCreate(document)}
				/>
			)}
		/>
	);
}

function CreateDesignPending() {
	return (
		<div className="flex flex-1 flex-col" aria-busy>
			<div className="flex h-14 items-center gap-2 border-b px-4">
				<Skeleton className="h-8 w-48" />
				<Skeleton className="ml-auto h-8 w-72" />
				<Skeleton className="h-8 w-40" />
			</div>
			<div className="flex min-h-0 flex-1">
				<Skeleton className="m-4 w-80 rounded-xl" />
				<Skeleton className="m-4 flex-1 rounded-xl" />
			</div>
		</div>
	);
}

function TemplateNotFound() {
	return (
		<div className="flex flex-1 flex-col items-center justify-center gap-4 p-6 text-center">
			<SearchXIcon className="size-10 text-muted-foreground" aria-hidden />
			<div className="flex max-w-sm flex-col gap-1">
				<h1 className="text-lg font-medium">Template not found</h1>
				<p className="text-sm text-muted-foreground">
					This gallery template is no longer available. Start from a blank page instead.
				</p>
			</div>
			<div className="flex gap-2">
				<Button variant="outline" render={<Link to="/designs" />}>
					<ArrowLeftIcon /> Back to Design Templates
				</Button>
				<Button render={<Link to="/designs/create" />}>
					<PlusIcon /> Start blank
				</Button>
			</div>
		</div>
	);
}

function TemplateLoadError({ onRetry }: { onRetry: () => void }) {
	return (
		<div role="alert" className="flex flex-1 flex-col items-center justify-center gap-4 p-6 text-center">
			<h1 className="text-lg font-medium">Couldn't load the template</h1>
			<p className="max-w-sm text-sm text-muted-foreground">
				Check your connection and try again, or start from a blank page.
			</p>
			<div className="flex gap-2">
				<Button variant="outline" onClick={onRetry}>
					Try again
				</Button>
				<Button render={<Link to="/designs/create" />}>Start blank</Button>
			</div>
		</div>
	);
}
