import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { TemplateForm } from "@/features/certificate-templates/components/template-form";
import type { CertificateTemplate } from "@/features/certificate-templates/schemas";

type TemplateFormTabsProps = {
	/** edit mode; omit to create a new template */
	template?: CertificateTemplate;
};

export function TemplateFormTabs({ template }: TemplateFormTabsProps) {
	return (
		<Tabs defaultValue="info" className="min-h-0 flex-1 gap-0">
			<TabsList variant="line" className="w-full shrink-0 justify-start gap-6 border-b px-6">
				<TabsTrigger value="info" className="flex-none">Info & Appearance</TabsTrigger>
				<TabsTrigger value="advanced" className="flex-none">Advanced Settings</TabsTrigger>
				{/* v2 (email): <TabsTrigger value="email" className="flex-none">Email Settings</TabsTrigger> */}
			</TabsList>
			{/* keepMounted so form state survives tab switches */}
			<TabsContent value="info" keepMounted className="flex min-h-0 flex-1 flex-col data-hidden:hidden">
				<TemplateForm template={template} />
			</TabsContent>
			{/* ponytail: settings tabs have no spec yet */}
			<TabsContent value="advanced" className="p-6 text-sm text-muted-foreground">Advanced settings coming soon.</TabsContent>
			{/* v2 (email): <TabsContent value="email" className="p-6 text-sm text-muted-foreground">Email settings coming soon.</TabsContent> */}
		</Tabs>
	);
}
