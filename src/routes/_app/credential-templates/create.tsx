import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeftIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { SidebarTrigger } from "@/components/ui/sidebar";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { TemplateForm } from "@/features/credential-templates/components/template-form";
import { TemplateIntroDialog } from "@/features/credential-templates/components/template-intro-dialog";

export const Route = createFileRoute("/_app/credential-templates/create")({
	component: CreateTemplatePage,
});

function CreateTemplatePage() {
	return (
		<>
			<header className="flex h-14 shrink-0 items-center gap-2 border-b px-4">
				<SidebarTrigger />
				<Separator orientation="vertical" className="h-4" />
				<Button variant="ghost" size="sm" render={<Link to="/dashboard" />}>
					<ArrowLeftIcon /> Back
				</Button>
				<Separator orientation="vertical" className="h-4" />
				<span className="font-medium">New Credential Template</span>
			</header>
			<Tabs defaultValue="info" className="min-h-0 flex-1 gap-0">
				<TabsList variant="line" className="w-full shrink-0 justify-start gap-6 border-b px-6">
					<TabsTrigger value="info" className="flex-none">Info & Appearance</TabsTrigger>
					<TabsTrigger value="advanced" className="flex-none">Advanced Settings</TabsTrigger>
					<TabsTrigger value="email" className="flex-none">Email Settings</TabsTrigger>
				</TabsList>
				{/* keepMounted so form state survives tab switches */}
				<TabsContent value="info" keepMounted className="flex min-h-0 flex-1 flex-col data-hidden:hidden">
					<TemplateForm />
				</TabsContent>
				{/* ponytail: settings tabs have no spec yet */}
				<TabsContent value="advanced" className="p-6 text-sm text-muted-foreground">Advanced settings coming soon.</TabsContent>
				<TabsContent value="email" className="p-6 text-sm text-muted-foreground">Email settings coming soon.</TabsContent>
			</Tabs>
			<TemplateIntroDialog />
		</>
	);
}
