import { createFileRoute, Link } from "@tanstack/react-router";
import { SparklesIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { SidebarTrigger } from "@/components/ui/sidebar";
import { CredentialTemplateList } from "@/features/credential-templates/components/credential-template-list";

export const Route = createFileRoute("/_app/credential-templates/")({ component: CredentialTemplatesPage });

function CredentialTemplatesPage() {
	return (
		<>
			<header className="flex h-14 shrink-0 items-center gap-2 border-b px-4">
				<SidebarTrigger />
				<Separator orientation="vertical" className="h-4" />
				<span className="font-medium">Credential Templates</span>
				<Button variant="outline" className="ml-auto text-purple-600">
					<SparklesIcon /> Generate with AI
				</Button>
				<Button render={<Link to="/credential-templates/create" />}>Create Credential Template</Button>
			</header>
			<CredentialTemplateList />
		</>
	);
}
