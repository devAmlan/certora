import { createFileRoute, Link } from "@tanstack/react-router";
import { SparklesIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { SidebarTrigger } from "@/components/ui/sidebar";
import {
	templateListQueryOptions,
	templateOptionsQueryOptions,
} from "@/features/certificate-templates/api/template-queries";
import { CertificateTemplateList } from "@/features/certificate-templates/components/certificate-template-list";
import { resolveTemplateListSearch, toTemplateListParams } from "@/features/certificate-templates/list-search";
import { templateListSearchSchema } from "@/features/certificate-templates/schemas";
import { getActiveWorkspace, sessionQueryOptions } from "@/lib/session";

export const Route = createFileRoute("/_app/certificate-templates/")({
	validateSearch: templateListSearchSchema,
	loaderDeps: ({ search }) => search,
	loader: async ({ context: { queryClient }, deps }) => {
		const session = await queryClient.ensureQueryData(sessionQueryOptions);
		const workspace = session ? getActiveWorkspace(session) : undefined;
		if (!workspace) return;
		// prefetch only: a failed request shows the list's inline error instead of the route error screen
		await Promise.all([
			queryClient.prefetchQuery(
				templateListQueryOptions(workspace.id, toTemplateListParams(resolveTemplateListSearch(deps), new Date())),
			),
			queryClient.prefetchQuery(templateOptionsQueryOptions),
		]);
	},
	component: CertificateTemplatesPage,
});

function CertificateTemplatesPage() {
	const search = Route.useSearch();
	const navigate = Route.useNavigate();

	return (
		<>
			<header className="flex h-14 shrink-0 items-center gap-2 border-b px-4">
				<SidebarTrigger />
				<Separator orientation="vertical" className="h-4" />
				<span className="font-medium">Certificate Templates</span>
				<Button variant="outline" className="ml-auto text-purple-600">
					<SparklesIcon /> Generate with AI
				</Button>
				<Button render={<Link to="/certificate-templates/create" />}>Create Certificate Template</Button>
			</header>
			<CertificateTemplateList search={search} onSearchChange={(next) => navigate({ search: next })} />
		</>
	);
}
