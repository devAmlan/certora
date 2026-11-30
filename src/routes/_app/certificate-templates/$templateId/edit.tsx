import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { ArrowLeftIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { SidebarTrigger } from "@/components/ui/sidebar";
import { TemplateFormTabs } from "@/features/certificate-templates/components/template-form-tabs";
import { findCertificateTemplate } from "@/lib/certificate-templates";

export const Route = createFileRoute("/_app/certificate-templates/$templateId/edit")({
	loader: ({ params }) => {
		const template = findCertificateTemplate(params.templateId);
		if (!template) throw notFound();
		return template;
	},
	component: EditTemplatePage,
	notFoundComponent: TemplateNotFound,
});

function EditTemplatePage() {
	const template = Route.useLoaderData();

	return (
		<>
			<header className="flex h-14 shrink-0 items-center gap-2 border-b px-4">
				<SidebarTrigger />
				<Separator orientation="vertical" className="h-4" />
				<Button variant="ghost" size="sm" nativeButton={false} render={<Link to="/certificate-templates" />}>
					<ArrowLeftIcon /> Back
				</Button>
				<Separator orientation="vertical" className="h-4" />
				<span className="truncate font-medium">Edit {template.name}</span>
			</header>
			{/* keyed so switching templates resets the form */}
			<TemplateFormTabs key={template.id} template={template} />
		</>
	);
}

function TemplateNotFound() {
	return (
		<div className="flex flex-1 flex-col items-center justify-center gap-4 p-6 text-center">
			<p className="text-muted-foreground">This certificate template doesn't exist.</p>
			<Button variant="outline" nativeButton={false} render={<Link to="/certificate-templates" />}>
				Back to Certificate Templates
			</Button>
		</div>
	);
}
